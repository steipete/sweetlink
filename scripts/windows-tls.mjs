// Use a fresh CA and trust it only for the health check.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { get } from "node:https";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";

assert.equal(process.platform, "win32");
assert.equal(process.env.GITHUB_ACTIONS, "true");
const home = mkdtempSync(join(tmpdir(), "sweetlink-"));
const system = join(process.env.SystemRoot, "System32");
const bin = resolve(process.argv[2]);
const daemon = resolve("dist/daemon/src/index.js");
const port = 49455;
const env = {
  SystemRoot: process.env.SystemRoot,
  TEMP: home,
  TMP: home,
  USERPROFILE: home,
  CAROOT: join(home, "ca"),
  // mkcert 1.4.4 skips stores absent from this list, avoiding a Windows trust prompt.
  TRUST_STORES: "none",
  SWEETLINK_PORT: String(port),
  PATH: system,
};
const options = { cwd: home, env, timeout: 30000, encoding: "utf8" };

async function checkDaemon() {
  const child = spawn(process.execPath, [daemon], {
    ...options,
    stdio: ["ignore", "pipe", "inherit"],
  });
  const stopped = once(child, "exit");
  try {
    for await (const line of createInterface({ input: child.stdout })) {
      if (!line.includes("SweetLink daemon listening")) continue;
      const request = get({
        hostname: "127.0.0.1",
        port,
        path: "/healthz",
        ca: readFileSync(join(env.CAROOT, "rootCA.pem")),
        agent: false,
        signal: AbortSignal.timeout(5000),
      });
      const [response] = await once(request, "response");
      response.resume();
      assert.equal(response.statusCode, 200);
      return;
    }
    assert.fail("Daemon exited before listening");
  } finally {
    child.kill();
    await stopped;
  }
}

try {
  writeFileSync(join(home, "mkcert.exe"), "invalid project-local executable");
  const missing = spawnSync(process.execPath, [daemon], options);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /mkcert was not found on PATH/);
  console.log("Missing mkcert correctly reported on PATH");

  env.PATH = bin + ";" + system;
  assert.equal(spawnSync("which", ["mkcert"], options).error?.code, "ENOENT");
  assert.equal(spawnSync(join(bin, "mkcert.exe"), ["-version"], options).status, 0);
  await checkDaemon();
  console.log("Fresh sweetlinkd with mkcert.exe and no which served HTTPS /healthz");

  const timestamps = () =>
    ["localhost-cert.pem", "localhost-key.pem"].map(
      (file) => statSync(join(home, ".sweetlink", "certs", file)).mtimeMs,
    );
  const created = timestamps();
  env.PATH = system;
  await checkDaemon();
  assert.deepEqual(timestamps(), created);
  console.log("Restart without mkcert reused the existing certificate and key");
} finally {
  rmSync(home, { recursive: true, force: true });
}

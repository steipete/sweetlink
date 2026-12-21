import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, expect, it } from "vitest";

const home = mkdtempSync(join(tmpdir(), "sweetlink-cli-"));
afterAll(() => rmSync(home, { recursive: true, force: true }));

function run(...args: string[]) {
  return spawnSync(process.execPath, ["--import", "tsx", "src/index.ts", ...args], {
    encoding: "utf8",
    timeout: 8000,
    env: {
      HOME: home,
      USERPROFILE: home,
      SystemRoot: process.env.SystemRoot,
      SWEETLINK_APP_URL: "http://127.0.0.1:1",
      SWEETLINK_LOCAL_ADMIN_API_KEY: "synthetic-test-marker",
      SWEETLINK_CHROME_PATH: join(home, "no-browser"),
    },
  });
}

it("keeps configured admin keys out of help", () => {
  const result = run("--help");
  expect(result.status).toBe(0);
  expect(result.stdout).toContain("--admin-key");
  expect(result.stdout).not.toContain("synthetic-test-marker");
});

it.each([
  ["--port", "7", "http://127.0.0.1:7"],
  ["--url", "http://127.0.0.1:9", "http://127.0.0.1:9"],
])("uses explicit %s ahead of the default app URL", (flag, value, origin) => {
  // Fetch rejects these reserved ports before connecting.
  const result = run(flag, value, "open", "--timeout", "0");
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(`${origin} did not respond`);
});

it("forwards arguments to the packaged daemon without relying on a global executable", () => {
  const result = run("daemon", "--", "--help");
  expect(result.status).toBe(0);
  expect(result.stdout).toContain("Usage: sweetlinkd");
});

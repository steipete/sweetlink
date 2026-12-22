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
      SWEETLINK_DAEMON_URL: "https://127.0.0.1:1",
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

it.each([
  ["selectors", "demo", "--scope", ""],
  ["screenshot", "demo", "--selector=  "],
  ["smoke", "--routes", ", "],
  ["smoke", "--routes", "--resmue"],
  ["click", "demo", "--selector", "--no-scroll"],
  ["run-js", "demo", "--file", " "],
  ["console", " ", "--json"],
  ["devtools", "listen", "--session", ""],
  ["--daemon-url=", "sessions"],
  ["sessions", "--daemon-url", "--json"],
  ["--port", "80oops", "sessions"],
])("rejects incomplete scopes before dispatching %s", (...args: string[]) => {
  const result = run(...args);
  expect(result.status).toBe(1);
  expect(result.stderr).toMatch(/blank|requires a value|empty|valid port/);
});

it("reports the same package version through the daemon entry point", () => {
  const result = run("daemon", "--", "--version");
  expect(result.status).toBe(0);
  expect(result.stdout).toBe(run("--version").stdout);
});

it("does not echo a following inline key when a global value is missing", () => {
  const result = run("sessions", "--daemon-url", "--admin-key=synthetic-inline-marker");
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("--daemon-url requires a value");
  expect(result.stderr).not.toContain("synthetic-inline-marker");
});

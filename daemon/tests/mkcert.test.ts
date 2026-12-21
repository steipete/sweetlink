import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

it.skipIf(process.platform === "win32")(
  "starts mkcert without which and distinguishes install errors",
  () => {
    const home = mkdtempSync(join(tmpdir(), "sweetlink-mkcert-"));
    const run = () =>
      spawnSync(process.execPath, ["--import", "tsx", "daemon/src/index.ts"], {
        env: { HOME: home, PATH: home, SWEETLINK_PORT: "49455" },
        encoding: "utf8",
        timeout: 5000,
      });

    try {
      const missing = run();
      expect(missing.status).toBe(1);
      expect(missing.stderr).toContain("mkcert was not found on PATH");

      writeFileSync(join(home, "mkcert"), '#!/bin/sh\n[ "$1" = "-install" ] && exit 7\nexit 0\n', {
        mode: 0o700,
      });
      const failed = run();
      expect(failed.status).toBe(1);
      expect(failed.stderr).toContain("Failed to run mkcert -install");
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  },
);

import { readFileSync } from "node:fs";
import { findPackageJSON } from "node:module";
import { dirname } from "node:path";
// Resolve from the CLI module so the workspace daemon reports the public package version too.
const manifest = findPackageJSON("./", import.meta.url);
if (!manifest)
    throw new Error("Cannot locate the SweetLink package manifest.");
export const repoRoot = dirname(manifest);
export const packageVersion = JSON.parse(readFileSync(manifest, "utf8"))
    .version;
//# sourceMappingURL=package-info.js.map
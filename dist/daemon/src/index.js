#!/usr/bin/env node
import { formatDaemonHelp, isDaemonHelpRequest } from "./cli.js";
import { packageVersion } from "../../src/package-info.js";
if (isDaemonHelpRequest(process.argv.slice(2))) {
    console.log(formatDaemonHelp());
}
else if (process.argv.slice(2).some((arg) => arg === "--version" || arg === "-v")) {
    console.log(packageVersion);
}
else {
    const { runDaemon } = await import("./server.js");
    await runDaemon();
}
//# sourceMappingURL=index.js.map
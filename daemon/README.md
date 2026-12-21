# SweetLink Daemon (Internal)

This workspace holds the daemon implementation that ships with the published `sweetlink` package. It is bundled into the CLI tarball and is not published separately.

From the repository root, run `pnpm sweetlink:daemon` or `pnpm sweetlink daemon`. After installation, `sweetlink daemon` uses the daemon shipped with that CLI. The standalone `sweetlinkd` command remains available.

When a browser reconnects with the same session ID, the new socket takes over and interrupted commands fail promptly. Re-registering on the same socket preserves pending commands. Expired sessions reject pending commands before disconnecting; messages from replaced or unregistered sockets are ignored.

The private `sweetlink-daemon` bin delegates to the root build at `dist/daemon/src/index.js`. Run `pnpm build` from the repository root after changing the daemon. The daemon workspace TypeScript project checks source files without emitting a second build.

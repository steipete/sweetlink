# SweetLink

<p align="center">
  <img src="https://raw.githubusercontent.com/steipete/sweetlink/main/docs/assets/sweetlink-header.png" alt="SweetLink header banner" width="1100">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/sweetlink"><img src="https://img.shields.io/npm/v/sweetlink?style=for-the-badge&logo=npm&logoColor=white" alt="npm version"></a>
  <a href="https://github.com/steipete/sweetlink/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/steipete/sweetlink/ci.yml?branch=main&style=for-the-badge&label=tests" alt="CI Status"></a>
  <a href="https://github.com/steipete/sweetlink"><img src="https://img.shields.io/badge/platforms-macOS%20%7C%20Linux%20%7C%20Windows-blue?style=for-the-badge" alt="Platforms"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" alt="MIT License"></a>
</p>

SweetLink lets you inspect and drive a tab in an app that integrates the [browser runtime](https://github.com/steipete/sweetlink/blob/main/browser.md). The app registers with a local HTTPS daemon. The CLI can then list sessions, read console events, run scripts and capture screenshots. Controlled Chrome adds DevTools telemetry and route smoke tests.

## Run the demo from source

Use Node.js 24 or newer and the pnpm version pinned in `package.json` via Corepack. Install [mkcert](https://github.com/steipete/sweetlink/blob/main/docs/mkcert.md) first. The daemon runs `mkcert -install` on first startup and creates a certificate for localhost.

```sh
pnpm install --frozen-lockfile
pnpm sweetlink --help
pnpm sweetlink:daemon
```

Leave the daemon running. In a second terminal, start the example from the repository root.

```sh
pnpm --filter @sweetlink/example-basic-web dev
```

Open http://localhost:4000 and click **Re-run handshake**. If the status check fails, follow the [TLS guide](https://github.com/steipete/sweetlink/blob/main/docs/mkcert.md). In a third terminal, run `pnpm sweetlink sessions` and use the displayed session ID or codename in place of `SESSION`.

```sh
pnpm sweetlink console SESSION --limit 20
pnpm sweetlink click SESSION --selector "#flag-archive"
pnpm sweetlink run-js SESSION --code "demo.updateKpi(87)"
pnpm sweetlink screenshot SESSION --selector "#screenshot-card" --output card.jpg
```

The click command toggles the Archive sync checkbox once. Use `--no-bubbles` to keep the click from bubbling to parent elements or `--no-scroll` to leave the scroll position alone.

The [example guide](https://github.com/steipete/sweetlink/blob/main/examples/basic-web/README.md) covers the demo controls and production build. Keep the example local. Its handshake route is for development.

## Use the installed package

Install `sweetlink` in the consuming project. From that project, `pnpm exec sweetlink --help` runs the installed CLI. Start the bundled daemon with `pnpm exec sweetlink daemon` or `pnpm exec sweetlinkd`. Only one daemon is needed per workstation.

To add SweetLink to your own app, implement an [authenticated handshake](https://github.com/steipete/sweetlink/blob/main/docs/backend.md), then [start the browser client](https://github.com/steipete/sweetlink/blob/main/browser.md). The daemon listens on loopback at `https://localhost:4455` by default. The CLI, daemon and handshake endpoint must use the same signing secret.

## Configure an app

Put a `sweetlink.json` or `sweetlink.config.json` file in the project or a parent directory. The first matching file wins. Explicit CLI options override the file, then environment variables and built-in defaults apply.

```json
{
  "appLabel": "Local dashboard",
  "appUrl": "http://localhost:4100",
  "daemonUrl": "https://localhost:4455",
  "healthChecks": { "paths": ["/api/health"] },
  "smokeRoutes": { "presets": { "quick": ["dashboard", "settings"] } }
}
```

Run the following commands from a project with SweetLink installed and the matching routes available.

```sh
pnpm exec sweetlink open --controlled --path /dashboard --timeout 45
pnpm exec sweetlink sessions
pnpm exec sweetlink smoke --routes quick
pnpm exec sweetlink devtools console --tail 50
```

Set `SWEETLINK_CHROME_PATH` if Chrome is outside its default macOS location. Use `--no-cookie-sync` to leave your regular profile out of a controlled launch. The default session wait for `open` is 30 seconds, and `smoke` allows 45 seconds per route. When registration fails, check the console and page diagnostics. On supported Next.js dev servers the CLI also requests errors from `/_next/mcp`.

See [configuration](https://github.com/steipete/sweetlink/blob/main/docs/config.md) for port overrides, server commands, smoke presets, redirects and optional OAuth scripts. See [testing](https://github.com/steipete/sweetlink/blob/main/docs/testing.md) for build and verification commands.

## License

[MIT](LICENSE)

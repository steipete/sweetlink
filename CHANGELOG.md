# Changelog

## Unreleased

- Maintenance: update Sweet Cookie to 0.6.0. SweetLink continues to use the same library API.

## 0.3.0 — 2026-12-22

**Highlights:** Keep inline admin keys out of option errors, reject blank browser targets, and check the daemon version with `sweetlinkd --version`.

- Fix a credential leak in versions 0.1.0 through 0.2.9. Omitting the value after `--port` could print a following `--admin-key=…` to stderr. Rotate the key if that error appeared in shared logs.
- Reject blank session IDs, selectors and option values, empty smoke route lists and invalid app ports before dispatch. Add `sweetlinkd --version` without starting a daemon.
- Update Sweet Cookie, Vite, Oxlint and Oxfmt.

## 0.2.9 — 2026-12-21

**Highlights:** Fix double clicks that left checkboxes unchanged, keep admin keys out of CLI help, and launch the bundled daemon without a global install.

- Dispatch one click per `sweetlink click` so checkboxes toggle once and `--no-bubbles` keeps the event from bubbling.
- Honor `--port` and the global `--url` alias ahead of configured defaults, and keep admin keys out of CLI help.
- Launch the bundled daemon without a global `sweetlinkd` and restore the documented `pnpm sweetlink` and `pnpm sweetlink:daemon` commands in source checkouts. The private `sweetlink-daemon` command now runs the same build.
- Keep the active browser session connected when a replaced socket closes late, and resolve browser types without private workspace aliases.
- Start the daemon on Windows and other systems without `which` when mkcert is on PATH. Thanks @SebTardif (#34).
- Refresh browser automation, cookie handling, HTTP, WebSocket, and development dependencies while preserving Node 24 and the one-day dependency cooldown.

## 0.2.8 — 2026-11-15

**Highlights:** Keep screenshot styles intact and fix browser registration, signing-key paths, and packaged DevTools listeners.

- Prevent recursive CSS property reads during screenshot preparation, keeping page styles usable afterward.
- Close rejected initial browser registrations, honor the configured signing-key file throughout the daemon/CLI, and launch compiled DevTools listeners without the development-only tsx loader. Thanks @SebTardif (#31, #33, #35).
- Refresh compatible browser automation, HTTP, WebSocket, and development dependencies while preserving Node 24 and the one-day dependency cooldown.

## 0.2.7 — 2026-11-05

**Highlights:** Patch Undici runtime security vulnerabilities and refresh browser automation dependencies.

- Patch Undici and Vitest security vulnerabilities and refresh compatible browser, WebSocket, and development dependencies across the workspace. Thanks @dependabot. (#30)

## 0.2.6 — 2026-10-23

**Highlights:** Keep replacement browser sessions connected and reject interrupted commands promptly.

- Keep replacement browser sessions registered when old sockets close, reject interrupted commands promptly, and preserve commands during repeated registration on the same socket. Ignore session messages from unregistered or replaced sockets. Thanks @SebTardif.

## 0.2.5 — 2026-10-16

**Highlights:** Fix malicious source-map denial of service and remove a vulnerable unused dependency, alongside routine dependency updates.

- Update source-map-js to 1.2.2 to fix malicious source-map denial of service, and refresh browser automation, HTTP, validation, and development dependencies within their current release lines. Remove unused Ultracite tooling to eliminate its vulnerable braces dependency. Thanks @dependabot[bot] for #23.

## 0.2.4 — 2026-10-01

**Highlights:** Updated browser and HTTP dependencies, including undici security fixes, plus reliable workspace builds.

- Refresh browser automation, cookie handling, HTTP/WebSocket dependencies, and development tooling; update undici to 8.11.2, incorporating the security fixes proposed in #19. Thanks @dependabot[bot].
- Register the daemon, shared package, and demo as pnpm workspace members so a root install supports their documented build commands; add CI coverage for typechecking, package/demo builds, and built entrypoints.
- Refresh WebSocket type definitions and Ultracite within their current release lines.

## 0.2.3 — 2026-09-13

- Update undici to 8.10.1 and refresh Node.js types, formatting/lint tooling, and pnpm within their current release lines.
- Refresh runtime and development dependencies, pnpm, and GitHub Actions; include daemon tests in the root suite and make local package gates independent of CI-only environment setup.

## 0.2.2 — 2026-08-10

**Highlight:** `sweetlinkd --help` no longer starts the daemon, and this
release clears seven security advisories — the vulnerable undici 7.28.0 leaves
the dependency graph entirely.

### Fixes

- **Standalone daemon help fixed**: `sweetlinkd --help` now prints usage and exits instead of starting the daemon.
- **Example handshake fixed**: the basic web example now converts HTTP daemon origins to browser-compatible WebSocket URLs and permits the configured socket origin plus SweetLink command modules through its content security policy.

### Security and maintenance

- Refresh the dependency graph, clearing seven advisories: vulnerable `undici` 7.28.0 is removed entirely, and playwright-core, puppeteer-core, jsdom 30, ws, and the oxc toolchain move to current releases.

## 0.2.1 — 2026-06-11

- **Click defaults restored**: `sweetlink click` now scrolls targets into view and dispatches bubbling clicks by default again, with explicit `--no-scroll` and `--no-bubbles` opt-outs. Thanks @devYRPauli.
- **Cookie collection modernized**: Chrome cookie sync now uses `@steipete/sweet-cookie`, preserves the `~/.oracle` inline fallback, and drops the old native SQLite/keytar dependency path.
- **Smoke route corrected**: the built-in `main` preset now targets `/timeline` and no longer treats the removed `/timeline/home` route as equivalent.
- **Node 24 baseline**: package metadata, CI, TypeScript builds, linting, and runtime dependencies now target Node.js 24 or newer.
- **Runtime maintenance**: updated Commander, Puppeteer Core, Playwright Core, WebSocket, Vite, and supporting dependencies.

## 0.2.0 — 2025-12-26

- **Browser runtime tests moved in**: migrated Sweetistics runtime/browser test coverage into SweetLink’s own suite.
- **JSDOM-backed runtime specs**: added `jsdom` dev dependency to support browser runtime tests.
- **DevTools cleanup**: removed an unused DevTools CDP import to keep lint noise down.
- **OAuth deep linking**: `sweetlink open` now auto-kicks OAuth and re-navigates to deep paths when a sign-in flow is required.
- **Cookie sync stability**: Chrome cookie harvesting runs sequentially to avoid dropped reads; added regression coverage.
- **Daemon entrypoints**: added the `sweetlinkd` bin plus `sweetlink daemon` subcommand for daemon starts.
- **Reuse fallback**: when a reused DevTools session fails to reach the deep link, `sweetlink open` now launches a fresh controlled window and retries.
- **Daemon shared resolution**: `sweetlinkd` now loads shared helpers via bundled paths so local installs and links run cleanly.
- **Dev bootstrap**: optional `devBootstrap.path` can mint a local admin API key + dev login URL for Sweetistics.

## 0.1.0 — 2025-11-22 (Initial release)

### Highlights
- **Agent-ready CLI + daemon** to drive a controlled Chrome window, reuse an authenticated tab, stream DevTools telemetry, and reconnect after hot reloads.
- **Session & smoke automation**: `open`, `sessions`, and `smoke --routes` commands with configurable route presets, readiness-based timeouts, and console/network buffering.
- **Diagnostics-first runs**: Next.js MCP (`/_next/mcp`) error summaries with source-mapped stacks, overlay/Puppeteer fallbacks, cookie priming, and TLS health checks so failures surface immediately.
- **Screenshots & selectors**: JPEG capture via Puppeteer/HTML renderer plus selector discovery helpers for downstream automation.
- **OAuth & TLS helpers**: pluggable OAuth automation script hook (Twitter example) and `sweetlink trust-ca` to install the mkcert CA for daemon HTTPS.
- **Browser runtime export**: `sweetlink/runtime/browser` for in-app clients (status callbacks, reconnect, storage adapters), demonstrated by the bundled demo app with live session indicator.
- **Config & docs**: project-walking `sweetlink.json` with env overrides, neutral example config, MIT license, and refreshed README/browser guide.

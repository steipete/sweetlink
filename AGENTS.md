# Repository Guidelines

## Shared Agent Instructions
- READ `~/Projects/agent-scripts/AGENTS.MD` BEFORE ANYTHING (skip if missing).

## Project Structure & Modules
- `src/` – CLI entry, commands, runtime helpers, DevTools wiring, shared types.
- `daemon/` – Chrome daemon service; same lint/test rules as root.
- `shared/` – Cross-package utilities and token helpers.
- `tests/` – Vitest suites + fixtures; add coverage here, not ad-hoc scripts.
- `docs/` – Reference docs (`config.md`, `backend.md`, `testing.md`); update when behavior shifts.

## Build, Test, and Development Commands
- `pnpm install` – Dependencies (Node 24+, Corepack pnpm).
- `pnpm dev` – CLI via `tsx` for local debugging.
- `pnpm build` – `tsc --project tsconfig.build.json` to emit `dist/`.
- `pnpm test` – Vitest suites in `tests/`.
- `pnpm lint` – Oxfmt and Oxlint over `src`, `shared/src`, `daemon/src`, `tests`.
Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and the builds in `docs/testing.md` before sending changes.

## Coding Style & Naming Conventions
- ESM + TypeScript; strict typing, avoid `any`. Prefer helpers in `shared/` and `runtime/`.
- Refactor in place; don’t add `*V2` paths.
- Oxfmt defaults (2-space indent, double quotes). Use `pnpm lint:fix` for format and lint fixes.
- `src/commands/` uses Commander; mirror existing option names and help text.

## Testing Guidelines
- Add/extend Vitest in `tests/**` (or `daemon/tests`). Name files `*.test.ts`.
- Cover changed behavior with focused tests, especially for cookies, the DevTools registry and screenshots.
- Prefer deterministic fixtures in `tests/fixtures` over network dependencies.

## Commit & Pull Request Guidelines
- Use Conventional Commit patterns from history (`fix: …`, `chore: …`, `Add …`).
- One logical change per commit; add a short rationale when behavior changes.
- PRs: describe impact, link issues, list commands run (lint/test/build); attach screenshots only when UI output changes.
- Update README or relevant `docs/*.md` when commands, config keys, or daemon behavior change.

## Security & Configuration Tips
- Do not commit secrets; use env vars (`SWEETLINK_*`) and local files like `~/.sweetlink/secret.key`.
- Use the example in `README.md` and document config keys in `docs/config.md`.
- Trust the mkcert CA once per machine (`pnpm sweetlink trust-ca`) before hitting `https://localhost:4455`.

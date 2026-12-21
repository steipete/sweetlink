# Testing SweetLink

Run from the repository root with Node 24 and the pinned pnpm version.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --dir shared build
pnpm --dir examples/basic-web build
pnpm exec tsc --ignoreConfig --noEmit --strict --module nodenext --target es2023 tests/browser-consumer.mts
node dist/src/index.js --help
node dist/daemon/src/index.js --help
node dist/src/index.js daemon -- --help
npm pack --dry-run
```

The root Vitest suite includes `daemon/tests`. Use `pnpm --dir daemon test` to run just those tests. The root build emits the CLI, daemon, browser runtime and shared declarations. The strict consumer check catches imports that only resolve inside the workspace.

On Windows, CI also starts the built daemon with a fresh home directory and a checksum-verified mkcert executable. It checks the missing-executable diagnostic, HTTPS readiness without `which` and a restart without mkcert. Only the test client trusts the temporary certificate authority.

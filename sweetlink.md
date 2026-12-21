# Maintaining the standalone checkout

SweetLink builds and tests directly from this repository. See [local checks](docs/testing.md) for the Node 24 workspace gate and [release instructions](RELEASE.md) for packaging.

The `standalone:post-sync` script is only for importing sources from a Sweetistics checkout. It can replace `tsconfig.base.json` with the upstream file and regenerate module aliases in `tsconfig.json`. The default upstream location is `../sweetistics/tsconfig.base.json`. Set `SWEETLINK_UPSTREAM_TSCONFIG` to use another path.

When importing upstream changes, review the source diff in an isolated checkout. Keep the standalone CI and release workflows, package metadata and lockfile. Check for duplicated shared modules, generated files in source directories and private aliases in emitted declarations. Run the workspace gate before committing.

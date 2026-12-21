# Basic web example

Use the repository root for the commands below. Install the workspace dependencies, then start the [local daemon](../../docs/mkcert.md) with `pnpm sweetlink:daemon`. In another terminal, run

```sh
pnpm --filter @sweetlink/example-basic-web dev
```

Open http://localhost:4000 and click **Re-run handshake**. The app checks daemon TLS, requests a session from `POST /api/sweetlink/handshake`, then connects through the browser runtime. Run `pnpm sweetlink sessions` and replace `SESSION` with the current ID or codename.

```sh
pnpm sweetlink run-js SESSION --code "demo.updateKpi(87)"
pnpm sweetlink run-js SESSION --code "demo.toggleBadge()"
pnpm sweetlink run-js SESSION --code "demo.pulseCard()"
pnpm sweetlink run-js SESSION --code "demo.randomizeChart()"
pnpm sweetlink screenshot SESSION --selector "#screenshot-card"
pnpm sweetlink console SESSION
```

To check the compiled demo locally, stop Vite first and run

```sh
pnpm --filter @sweetlink/example-basic-web build
pnpm --filter @sweetlink/example-basic-web start
```

This starts a Node HTTP server serving the built client. Keep this example on a trusted local machine. Protect the [handshake endpoint](../../docs/backend.md) with operator authorization before adapting it to a hosted app.

# SweetLink browser runtime

Install `sweetlink` in your application and import the client from `sweetlink/runtime/browser`. The package includes its shared declarations. Use the browser entrypoint in client code to avoid loading the Node CLI.

## Start a session

The following example expects an [authenticated backend](docs/backend.md) that returns an expiry in **seconds** since the Unix epoch, as the [demo](examples/basic-web/server/handshake.ts) does.

```ts
import {
  createSessionStorageAdapter,
  createSweetLinkClient,
  type SweetLinkHandshakeResponse,
} from "sweetlink/runtime/browser";

async function handshake(): Promise<SweetLinkHandshakeResponse> {
  const response = await fetch("/api/sweetlink/handshake", { method: "POST" });
  if (!response.ok) throw new Error(`Handshake failed (${response.status})`);
  return response.json();
}

const storage = createSessionStorageAdapter();
const client = createSweetLinkClient({
  storage,
  status: { onStatusSnapshot: ({ status, codename }) => console.info(status, codename) },
  autoReconnectHandshake: handshake,
});

export async function enableSweetLink() {
  const session = await handshake();
  await client.startSession({
    ...session,
    expiresAtMs: session.expiresAt == null ? null : session.expiresAt * 1000,
  });
}
```

Call `enableSweetLink()` from an authorized operator action. Keep one client per page. A new session replaces the previous connection, and late events from the old socket do not disconnect its replacement. Call `client.teardown("manual", { scheduleReconnect: false })` to disconnect without scheduling a retry. Clear the adapter as well when the operator signs out.

## Storage and status

The default adapter uses session storage. `isStoredSessionFresh` checks whether a stored session is more than five seconds from expiry. A custom adapter implements `load`, `save` and `clear`, with optional `updateCodename` and `isFresh` methods.

The status snapshot contains `status`, `reason` and `codename`. A page can observe the default `sweetlink:status` event or supply a status adapter. See [integration](docs/integration.md) for the CLI activation signals and [the demo client](examples/basic-web/src/main.ts) for resuming a stored session.

The `sweetLinkBrowserTestHelpers` export exposes `createHookRunner`, `stripDataUrlPrefix` and `commandSelectorSummary` for integration tests.

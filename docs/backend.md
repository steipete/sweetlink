# Backend integration

Expose a POST handshake route only to operators authorized to control the tab. A connected client can run JavaScript and take screenshots. Check the user's permissions before minting a token, and keep signing keys and admin credentials on the server.

## Handshake response

The [demo handshake](../examples/basic-web/server/handshake.ts) is a self-contained Node implementation. Its signing helpers are private to the repository. An installed application can adapt that file without importing a private workspace package. The demo itself has no operator authentication and should stay local.

| Field | Meaning |
| --- | --- |
| `sessionId` | Unique ID for this browser session |
| `sessionToken` | Short-lived token with session scope and the same ID |
| `socketUrl` | Browser-reachable WebSocket URL, normally `wss://localhost:4455/bridge` |
| `expiresAt` | Expiration time in epoch seconds in the demo. Convert to milliseconds for `startSession` |

The [browser runtime](../browser.md) registers the session and sends heartbeats. The daemon closes a connection if its initial registration is malformed or the session ID and token disagree. A valid replacement socket takes over the session. Interrupted commands fail promptly.

## Shared signing secret

Run the daemon first in local development. It creates `~/.sweetlink/secret.key` if necessary. Use the same secret for the daemon, CLI and handshake route. The default file is shared across projects for the same user.

- `SWEETLINK_SECRET` takes precedence when it contains at least 32 characters.
- `SWEETLINK_SECRET_PATH` selects a different signing file. An explicit `secretPath` passed to the repository's resolver overrides the file location.
- Restart the daemon after replacing the file. Existing tokens signed with the previous key will be rejected.

The CLI can request a token from the application's `/api/admin/sweetlink/cli-token` endpoint with an admin key. Without an API token it uses the local signing secret. See [configuration](config.md) for overrides.

## Reachability

The daemon listens on `127.0.0.1`. The example's `GET /api/sweetlink/status` checks HTTPS from the example server and returns `daemonUrl`, `reachable`, `tlsTrusted` and a diagnostic message. Browser profiles can have different trust settings. See [local TLS](mkcert.md).

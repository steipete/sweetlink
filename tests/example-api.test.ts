import { once } from "node:events";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { handleHandshake, handleStatus } from "../examples/basic-web/server/api.js";

afterEach(() => {
  vi.unstubAllEnvs();
});

it("serves the demo handshake and reports an unreachable daemon without exposing its secret", async () => {
  const secret = randomUUID();
  vi.stubEnv("SWEETLINK_SECRET", secret);
  const server = createServer((req, res) => {
    if (req.method === "POST") void handleHandshake(res);
    else void handleStatus(res);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Expected a loopback listener");
    const origin = `http://127.0.0.1:${address.port}`;
    // An HTTP listener cannot complete a TLS handshake.
    const daemonUrl = origin.replace("http:", "https:");
    vi.stubEnv("SWEETLINK_DAEMON_URL", daemonUrl);
    const handshake = await fetch(origin, { method: "POST" });
    const payload = await handshake.json();
    expect(payload).toMatchObject({
      socketUrl: `wss://127.0.0.1:${address.port}/bridge`,
      sessionId: expect.any(String),
      sessionToken: expect.any(String),
      secretSource: "env",
    });
    expect(JSON.stringify(payload)).not.toContain(secret);
    const response = await fetch(origin);
    expect(await response.json()).toMatchObject({ daemonUrl, reachable: false, tlsTrusted: false });
  } finally {
    server.close();
    await once(server, "close");
  }
});

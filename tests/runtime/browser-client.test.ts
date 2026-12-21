import { captureConsole } from "../../src/runtime/browser/utils/console.js";
import { afterEach, expect, it, vi } from "vitest";
import { createSweetLinkClient, type SweetLinkClient } from "../../src/runtime/browser/index.js";

class TestSocket extends EventTarget {
  static readonly OPEN = 1;
  readyState = TestSocket.OPEN;
  send = vi.fn();
  close = vi.fn(() => {
    this.readyState = 2;
  });

  constructor() {
    super();
    queueMicrotask(() => this.dispatchEvent(new Event("open")));
  }
}

async function connect(client: SweetLinkClient, sessionId: string) {
  await client.startSession({
    sessionId,
    sessionToken: "fixture",
    socketUrl: "wss://example.invalid/bridge",
  });
  const socket = client.getCurrentSession()?.socket;
  if (!socket) throw new Error("Expected an open session");
  return socket;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it("keeps a replacement session connected when the previous socket closes late", async () => {
  vi.stubGlobal("WebSocket", TestSocket);
  vi.stubGlobal("console", { log: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() });
  const client = createSweetLinkClient();
  const previous = await connect(client, "old");
  const current = await connect(client, "new");
  const staleCommand = { kind: "command", sessionId: "old", command: { type: "ping", id: "late" } };
  previous.dispatchEvent(new MessageEvent("message", { data: JSON.stringify(staleCommand) }));
  previous.dispatchEvent(new Event("close"));
  await Promise.resolve();
  expect(client.getCurrentSession()?.sessionId).toBe("new");
  expect(current.send).toHaveBeenCalledTimes(1); // Only the new registration.
  expect(current.close).not.toHaveBeenCalled();
  current.dispatchEvent(new Event("close"));
  expect(client.getCurrentSession()).toBeNull();
});

it("rejects startup when the socket closes before opening", async () => {
  class ClosedSocket extends EventTarget {
    constructor() {
      super();
      queueMicrotask(() => this.dispatchEvent(new Event("close")));
    }
  }
  vi.stubGlobal("WebSocket", ClosedSocket);
  const client = createSweetLinkClient({
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
  });
  await expect(connect(client, "early")).rejects.toThrow("closed before opening");
  expect(client.getCurrentSession()).toBeNull();
});

it("buffers console events and still forwards the original arguments", async () => {
  const log = vi.fn();
  vi.stubGlobal("WebSocket", TestSocket);
  vi.stubGlobal("console", { log, info: vi.fn(), warn: vi.fn(), error: vi.fn() });
  const client = createSweetLinkClient();
  await connect(client, "capture");
  console.log("value", 123n);
  expect(log).toHaveBeenCalledWith("value", 123n);
  expect(client.getCurrentSession()?.consoleBuffer.at(-1)).toMatchObject({
    level: "log",
    args: ["value", "123"],
  });
  client.teardown();
});

it("restores only the intercepted console methods after script capture", () => {
  const log = vi.fn();
  const warn = vi.fn();
  vi.stubGlobal("console", { log, warn });
  const capture = vi.fn();
  const restore = captureConsole(["log"], capture);
  console.log("captured");
  console.warn("not captured");
  restore();
  console.log("restored");
  expect(capture).toHaveBeenCalledExactlyOnceWith("log", ["captured"]);
  expect(log.mock.calls).toEqual([["captured"], ["restored"]]);
  expect(warn).toHaveBeenCalledExactlyOnceWith("not captured");
  expect(console.log).toBe(log);
});

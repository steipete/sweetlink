import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const resolveConfigMock = vi.fn();
const resolveSessionIdMock = vi.fn();
const buildClickScriptMock = vi.fn();
const executeRunScriptMock = vi.fn();
const fetchConsoleEventsMock = vi.fn();
const renderCommandResultMock = vi.fn();
const analyzeConsoleWithCodexMock = vi.fn();
const delayMock = vi.fn().mockResolvedValue(undefined);

vi.mock("../../src/core/config", () => ({
  resolveConfig: resolveConfigMock,
}));

vi.mock(import("../../src/runtime/session"), async (importOriginal) => ({
  ...(await importOriginal()),
  buildClickScript: buildClickScriptMock,
  executeRunScriptCommand: executeRunScriptMock,
  fetchConsoleEvents: fetchConsoleEventsMock,
  resolveSessionIdFromHint: resolveSessionIdMock,
}));

vi.mock("../../src/runtime/scripts", () => ({
  renderCommandResult: renderCommandResultMock,
}));

vi.mock("../../src/codex", () => ({
  analyzeConsoleWithCodex: analyzeConsoleWithCodexMock,
}));

vi.mock("../../src/util/time", () => ({
  delay: delayMock,
}));

const { registerClickCommand } = await import("../../src/commands/click");

const mockConfig = {
  appLabel: "Test App",
  adminApiKey: null,
  appBaseUrl: "https://example.dev",
  daemonBaseUrl: "https://daemon.dev",
  oauthScriptPath: null,
  servers: {},
};

describe("registerClickCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveConfigMock.mockReturnValue(mockConfig);
    resolveSessionIdMock.mockResolvedValue("session-1");
    buildClickScriptMock.mockReturnValue('console.log("click")');
    executeRunScriptMock.mockResolvedValue({ ok: true });
    fetchConsoleEventsMock.mockResolvedValue([]);
    analyzeConsoleWithCodexMock.mockResolvedValue(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function runClick(...args: string[]) {
    const program = new Command().exitOverride();
    registerClickCommand(program);
    await program.parseAsync(["click", "hint", "--selector", "#login", ...args], { from: "user" });
  }

  it.each([
    ["--no-scroll", false, true],
    ["--no-bubbles", true, false],
  ] as const)("honors %s independently", async (flag, scrollIntoView, bubbles) => {
    await runClick(flag);
    expect(buildClickScriptMock).toHaveBeenCalledWith({
      selector: "#login",
      scrollIntoView,
      bubbles,
    });
  });

  it("executes the click workflow and reports console events", async () => {
    fetchConsoleEventsMock
      .mockResolvedValueOnce([{ id: "a" }])
      .mockResolvedValueOnce([
        { id: "a" },
        { id: "b", level: "error", args: ["boom"], timestamp: 0 },
      ]);
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    await runClick("--timeout", "2000");

    expect(resolveSessionIdMock).toHaveBeenCalledWith("hint", mockConfig);
    expect(buildClickScriptMock).toHaveBeenCalledWith({
      selector: "#login",
      scrollIntoView: true,
      bubbles: true,
    });
    expect(executeRunScriptMock).toHaveBeenCalledWith(
      mockConfig,
      expect.objectContaining({ sessionId: "session-1", timeoutMs: 2000 }),
    );
    expect(renderCommandResultMock).toHaveBeenCalledWith({ ok: true });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("Console after click"));
  });

  it("sends console output to Codex when a prompt is provided", async () => {
    fetchConsoleEventsMock
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: "evt", level: "info", args: ["ok"], timestamp: 0 }]);
    analyzeConsoleWithCodexMock.mockResolvedValue(true);

    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    await runClick("--prompt", "Explain errors");

    expect(analyzeConsoleWithCodexMock).toHaveBeenCalledWith(
      "#login",
      "Explain errors",
      expect.any(Array),
      {
        silent: true,
        appLabel: "Test App",
      },
    );
    expect(logSpy).not.toHaveBeenCalledWith(expect.stringContaining("Console after click"));
  });
});

import type {
  SweetLinkCommand,
  SweetLinkCommandResult,
  SweetLinkCommandResultError,
  SweetLinkCommandResultSuccess,
  SweetLinkConsoleEvent,
  SweetLinkScreenshotCommand,
  SweetLinkSelectorDiscoveryCommand,
} from "../../../../shared/src/index.js";
import { loadDefaultExportFromUrl } from "../module-loader.js";
import { discoverSelectorCandidates } from "../selector-discovery.js";
import type { SweetLinkScreenshotHooks } from "../types.js";
import { captureConsole, createConsoleEvent } from "../utils/console.js";
import { getBrowserWindow } from "../utils/environment.js";
import { toError } from "../utils/errors.js";
import { sanitizeResult } from "../utils/sanitize.js";

export interface CommandExecutor {
  execute(command: SweetLinkCommand): Promise<SweetLinkCommandResult>;
}

export interface CommandExecutorContext {
  readonly screenshotHooks: SweetLinkScreenshotHooks;
}

export function createCommandExecutor(context: CommandExecutorContext): CommandExecutor {
  return {
    execute: (command) => executeCommand(command, context),
  };
}

function executeCommand(
  command: SweetLinkCommand,
  context: CommandExecutorContext,
): Promise<SweetLinkCommandResult> {
  const started = performance.now();
  try {
    switch (command.type) {
      case "runScript": {
        return runScriptCommand(command, started);
      }
      case "getDom": {
        return runGetDomCommand(command, started);
      }
      case "navigate": {
        return runNavigateCommand(command, started);
      }
      case "ping": {
        return runPingCommand(command, started);
      }
      case "screenshot": {
        return runScreenshotCommand(command, started, context);
      }
      case "discoverSelectors": {
        return runSelectorDiscoveryCommand(command, started);
      }
      default: {
        throw new Error(`Unsupported command type ${(command as { type?: unknown }).type}`);
      }
    }
  } catch (error: unknown) {
    const error_ = toError(error);
    const durationMs = performance.now() - started;
    const result: SweetLinkCommandResultError = {
      ok: false,
      commandId: command.id,
      durationMs,
      error: error_.message,
      stack: error_.stack,
    };
    return Promise.resolve(result);
  }
}

async function runScriptCommand(
  command: Extract<SweetLinkCommand, { type: "runScript" }>,
  started: number,
): Promise<SweetLinkCommandResult> {
  const events: SweetLinkConsoleEvent[] = [];
  const restore = command.captureConsole
    ? captureConsole(["log", "info", "warn", "error", "debug"], (level, args) => {
        events.push(createConsoleEvent(level, args));
      })
    : undefined;
  try {
    const moduleSource = `
      'use strict';
      export default async function run(window, document, console) {
        ${command.code}
      }
    `;
    const blob = new Blob([moduleSource], { type: "text/javascript" });
    const moduleUrl = URL.createObjectURL(blob);
    let runner: unknown;
    try {
      runner = await loadDefaultExportFromUrl<unknown>(moduleUrl);
    } finally {
      URL.revokeObjectURL(moduleUrl);
    }

    if (typeof runner !== "function") {
      throw new TypeError("Injected script did not export a runnable function");
    }

    const execute = runner as (
      wnd: Window,
      document_: Document,
      console: Console,
    ) => Promise<unknown>;
    const resultValue = await execute(getBrowserWindow() ?? window, document, console);
    const durationMs = performance.now() - started;
    const response: SweetLinkCommandResultSuccess = {
      ok: true,
      commandId: command.id,
      durationMs,
      data: sanitizeResult(resultValue),
      console: events.length > 0 ? events : undefined,
    };
    return response;
  } catch (error: unknown) {
    const error_ = toError(error);
    const durationMs = performance.now() - started;
    const response: SweetLinkCommandResultError = {
      ok: false,
      commandId: command.id,
      durationMs,
      error: error_.message,
      stack: error_.stack,
      console: events.length > 0 ? events : undefined,
    };
    return response;
  } finally {
    restore?.();
  }
}

function runGetDomCommand(
  command: Extract<SweetLinkCommand, { type: "getDom" }>,
  started: number,
): Promise<SweetLinkCommandResult> {
  let data: unknown;
  if (command.selector) {
    const element = document.querySelector(command.selector);
    data = element ? element.outerHTML : null;
  } else {
    data = document.documentElement.outerHTML;
  }
  const durationMs = performance.now() - started;
  return Promise.resolve({
    ok: true,
    commandId: command.id,
    durationMs,
    data,
  } satisfies SweetLinkCommandResultSuccess);
}

function runNavigateCommand(
  command: Extract<SweetLinkCommand, { type: "navigate" }>,
  started: number,
): Promise<SweetLinkCommandResult> {
  (getBrowserWindow() ?? window).location.assign(command.url);
  const durationMs = performance.now() - started;
  return Promise.resolve({
    ok: true,
    commandId: command.id,
    durationMs,
    data: { redirectedTo: command.url },
  } satisfies SweetLinkCommandResultSuccess);
}

function runPingCommand(
  command: Extract<SweetLinkCommand, { type: "ping" }>,
  started: number,
): Promise<SweetLinkCommandResult> {
  const durationMs = performance.now() - started;
  return Promise.resolve({
    ok: true,
    commandId: command.id,
    durationMs,
    data: { now: Date.now() },
  } satisfies SweetLinkCommandResultSuccess);
}

function runSelectorDiscoveryCommand(
  command: SweetLinkSelectorDiscoveryCommand,
  started: number,
): Promise<SweetLinkCommandResult> {
  const limit =
    Number.isFinite(command.limit) && command.limit ? Math.max(1, Math.floor(command.limit)) : 20;
  const includeHidden = command.includeHidden === true;
  const candidates = discoverSelectorCandidates({
    scopeSelector: command.scopeSelector ?? null,
    limit,
    includeHidden,
  });
  const durationMs = performance.now() - started;
  const payload = {
    candidates,
  };
  return Promise.resolve({
    ok: true,
    commandId: command.id,
    durationMs,
    data: payload,
  } satisfies SweetLinkCommandResultSuccess);
}

async function runScreenshotCommand(
  command: SweetLinkScreenshotCommand,
  started: number,
  context: CommandExecutorContext,
): Promise<SweetLinkCommandResult> {
  let targetInfo = context.screenshotHooks.resolveTarget(command);
  try {
    await context.screenshotHooks.applyPreHooks(command, targetInfo);
    if (command.mode === "element") {
      targetInfo = context.screenshotHooks.resolveTarget(command);
    }
    const data = await context.screenshotHooks.captureScreenshot(command, targetInfo);
    const durationMs = performance.now() - started;
    return {
      ok: true,
      commandId: command.id,
      durationMs,
      data,
    } satisfies SweetLinkCommandResultSuccess;
  } catch (error: unknown) {
    const error_ = toError(error);
    const durationMs = performance.now() - started;
    return {
      ok: false,
      commandId: command.id,
      durationMs,
      error: error_.message,
      stack: error_.stack,
    } satisfies SweetLinkCommandResultError;
  }
}

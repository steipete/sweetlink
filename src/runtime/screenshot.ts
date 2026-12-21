import { writeFile } from "node:fs/promises";
import type {
  SweetLinkCommandResult,
  SweetLinkCommandResultError,
  SweetLinkScreenshotRenderer,
} from "../../shared/src/index.js";
import { runCodexImagePrompt } from "../codex.js";
import { fetchJson } from "../http.js";
import type { CliConfig } from "../types.js";
import { describeAppForPrompt } from "../util/app-label.js";
import { extractEventMessage, isErrnoException } from "../util/errors.js";
import { TRAILING_SLASH_PATTERN } from "../util/regex.js";

export interface DevToolsCaptureOptions {
  readonly devtoolsUrl: string;
  readonly sessionUrl: string;
  readonly selector?: string;
  readonly quality: number;
  readonly outputPath: string;
}

export interface SweetLinkScreenshotResultPayload {
  readonly mimeType: "image/jpeg";
  readonly base64: string;
  readonly width: number;
  readonly height: number;
  readonly renderer: SweetLinkScreenshotRenderer;
}

export type ScreenshotFallbackContext = {
  readonly config: CliConfig;
  readonly token: string;
  readonly sessionId: string;
  readonly payload: {
    readonly type: "screenshot";
    readonly id: string;
    readonly mode: "full" | "element";
    readonly selector?: string;
    readonly quality: number;
    readonly timeoutMs: number;
    readonly renderer?: SweetLinkScreenshotRenderer;
    readonly hooks?: unknown;
  };
  readonly outputPath: string;
  readonly prompt: string | undefined;
  readonly suppressOutput: boolean;
};

export type HtmlToImageFallbackOutcome =
  | { readonly handled: true }
  | { readonly handled: false; readonly fallbackResult: SweetLinkCommandResultError };

export type DevToolsRecoveryContext = {
  readonly sessionUrl?: string;
  readonly devtoolsUrl: string;
  readonly selector?: string;
  readonly quality: number;
  readonly outputPath: string;
  readonly prompt: string | undefined;
  readonly suppressOutput: boolean;
  readonly logInfo: (...args: unknown[]) => void;
  readonly failureReason?: string | null;
  readonly appLabel?: string;
};

export async function maybeDescribeScreenshot(
  prompt: string | undefined,
  imagePath: string,
  options: { silent?: boolean; appLabel?: string } = {},
): Promise<void> {
  const question = prompt?.trim();
  if (!question) {
    return;
  }
  const appDescription = describeAppForPrompt(options.appLabel);
  const combinedPrompt = `You are analyzing a screenshot from ${appDescription} (treat it like a typical product dashboard). Inspect the image carefully before answering.\nQuestion: ${question}`;
  if (!options.silent) {
    console.log(`Asking Codex about screenshot: ${question}`);
  }
  try {
    const exitCode = await runCodexImagePrompt(imagePath, combinedPrompt);
    if (exitCode !== 0) {
      console.warn(`Codex exited with status ${exitCode}.`);
    }
  } catch (error) {
    const message = extractEventMessage(error);
    const missing = isErrnoException(error) && error.code === "ENOENT";
    const prefix = missing ? "Codex CLI not found" : `Codex CLI failed: ${message}`;
    console.warn(missing ? `${prefix}; install it or add it to $PATH to use --prompt.` : prefix);
  }
}

export async function tryHtmlToImageFallback(
  context: ScreenshotFallbackContext & {
    readonly rendererOverride: SweetLinkScreenshotRenderer;
    readonly failureReason?: string | null;
  },
): Promise<HtmlToImageFallbackOutcome> {
  const {
    rendererOverride,
    failureReason,
    config,
    token,
    sessionId,
    payload,
    outputPath,
    prompt,
    suppressOutput,
  } = context;

  console.warn(
    `Requested renderer "${rendererOverride}" failed: ${failureReason ?? "Unknown error"}`,
  );
  console.warn("Falling back to html-to-image renderer…");

  const fallbackResponse = await fetchJson<{ result: SweetLinkCommandResult }>(
    `${config.daemonBaseUrl}/sessions/${encodeURIComponent(sessionId)}/command`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...payload, renderer: "html-to-image" as const }),
    },
  );
  const fallbackResult = fallbackResponse.result;
  if (!fallbackResult.ok) {
    console.error("Fallback html-to-image renderer also failed.");
    return { handled: false, fallbackResult };
  }

  await persistScreenshotResult(outputPath, fallbackResult, { silent: suppressOutput });
  await maybeDescribeScreenshot(prompt, outputPath, {
    silent: suppressOutput,
    appLabel: config.appLabel,
  });
  return { handled: true };
}

export async function attemptDevToolsCapture(
  options: DevToolsCaptureOptions,
): Promise<{ width: number; height: number; sizeKb: number; renderer: "puppeteer" } | null> {
  const { devtoolsUrl, sessionUrl, selector, quality, outputPath } = options;
  const normalizedUrl = devtoolsUrl.replace(TRAILING_SLASH_PATTERN, "");

  try {
    const versionResponse = await fetch(`${normalizedUrl}/json/version`, { method: "GET" });
    if (!versionResponse.ok) {
      return null;
    }
  } catch {
    return null;
  }

  let puppeteer: typeof import("puppeteer-core").default;
  try {
    ({ default: puppeteer } = await import("puppeteer-core"));
  } catch (error) {
    console.warn("Puppeteer is unavailable:", error);
    return null;
  }

  const browser = await puppeteer.connect({
    browserURL: normalizedUrl,
    defaultViewport: null,
    protocolTimeout: 5000,
  });
  try {
    const pages = await browser.pages();
    const sessionUrlObj = new URL(sessionUrl);
    const target =
      pages.find((page) => page.url() === sessionUrl) ||
      pages.find((page) => page.url()?.startsWith(sessionUrlObj.origin));

    if (!target) {
      return null;
    }

    await target.bringToFront();
    const jpegQuality = Math.min(100, Math.max(1, Math.round(quality * 100)));
    let buffer: Uint8Array;
    let width = 0;
    let height = 0;

    if (selector) {
      await target.waitForSelector(selector, { timeout: 10_000 });
      const element = await target.$(selector);
      if (!element) {
        throw new Error(`Selector ${selector} not found in target page`);
      }
      const box = await element.boundingBox();
      buffer = await element.screenshot({
        type: "jpeg",
        quality: jpegQuality,
      });
      await writeFile(outputPath, buffer, { mode: 0o600 });
      width = box ? Math.round(box.width) : 0;
      height = box ? Math.round(box.height) : 0;
    } else {
      buffer = await target.screenshot({
        type: "jpeg",
        quality: jpegQuality,
        fullPage: true,
      });
      await writeFile(outputPath, buffer, { mode: 0o600 });
      const dims = await target.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      }));
      width = Math.round(dims.width);
      height = Math.round(dims.height);
    }
    return {
      width,
      height,
      sizeKb: buffer.length / 1024,
      renderer: "puppeteer",
    };
  } catch (error) {
    console.warn("DevTools capture failed:", error instanceof Error ? error.message : error);
    return null;
  } finally {
    await browser.disconnect();
  }
}

export async function tryDevToolsRecovery(context: DevToolsRecoveryContext): Promise<boolean> {
  const {
    sessionUrl,
    devtoolsUrl,
    selector,
    quality,
    outputPath,
    prompt,
    suppressOutput,
    logInfo,
    failureReason,
  } = context;
  if (!sessionUrl) {
    return false;
  }

  const devtoolsFallback = await attemptDevToolsCapture({
    devtoolsUrl,
    outputPath,
    sessionUrl,
    selector,
    quality,
  });
  if (!devtoolsFallback) {
    console.warn("Puppeteer fallback did not succeed; showing original renderer error.");
    return false;
  }

  const reason = failureReason ?? "unknown error";
  logInfo(
    `Renderer failure (${reason}) recovered via Puppeteer fallback (${devtoolsFallback.width}x${devtoolsFallback.height}, ${devtoolsFallback.sizeKb.toFixed(1)} KB).`,
  );

  if (!suppressOutput) {
    console.log(
      `Saved screenshot to ${outputPath} (${devtoolsFallback.width}x${devtoolsFallback.height}, ${devtoolsFallback.sizeKb.toFixed(1)} KB, method: ${devtoolsFallback.renderer}).`,
    );
  }

  await maybeDescribeScreenshot(prompt, outputPath, {
    silent: suppressOutput,
    appLabel: context.appLabel,
  });
  return true;
}

export async function persistScreenshotResult(
  outputPath: string,
  result: SweetLinkCommandResult,
  options: { silent?: boolean } = {},
): Promise<SweetLinkScreenshotResultPayload> {
  if (!result.ok) {
    throw new Error(result.error ?? "Screenshot command failed");
  }
  const data = result.data as SweetLinkScreenshotResultPayload | undefined;
  if (!data || typeof data.base64 !== "string") {
    throw new Error("Screenshot succeeded but no image payload was returned.");
  }

  const buffer = Buffer.from(data.base64, "base64");
  await writeFile(outputPath, buffer, { mode: 0o600 });
  const sizeInKb = buffer.length / 1024;
  if (!options.silent) {
    console.log(
      `Saved screenshot to ${outputPath} (${data.width}x${data.height}, ${sizeInKb.toFixed(1)} KB, method: ${data.renderer}).`,
    );
  }
  return data;
}

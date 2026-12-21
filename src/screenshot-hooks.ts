import type { SweetLinkScreenshotHook } from "../shared/src/index.js";

export interface BuildScreenshotHooksOptions {
  readonly selector: string | null;
  readonly scrollIntoView: boolean;
  readonly scrollSelector?: string;
  readonly waitSelector?: string;
  readonly waitVisible?: boolean;
  readonly waitTimeout?: number;
  readonly delayMs?: number;
  readonly beforeScript?: string;
}

export function buildScreenshotHooks(
  options: BuildScreenshotHooksOptions,
): SweetLinkScreenshotHook[] {
  const hooks: SweetLinkScreenshotHook[] = [];
  const selector = options.selector ?? undefined;

  if (selector || options.scrollIntoView || options.scrollSelector) {
    hooks.push({
      type: "scrollIntoView",
      selector: options.scrollSelector ?? selector,
      block: "center",
    });
  }

  const waitSelector = options.waitSelector ?? selector ?? "";
  if (selector || waitSelector) {
    hooks.push({
      type: "waitForSelector",
      selector: waitSelector,
      visibility: options.waitVisible === false ? "any" : "visible",
      timeoutMs: options.waitTimeout ?? 12_000,
    });
  }

  if (selector) {
    hooks.push({ type: "waitForIdle", frameCount: 2, timeoutMs: 4000 });
  }

  if (options.delayMs && Number.isFinite(options.delayMs) && options.delayMs > 0) {
    hooks.push({
      type: "wait",
      ms: Math.floor(options.delayMs),
    });
  } else if (!selector) {
    hooks.push({ type: "waitForIdle", frameCount: 1, timeoutMs: 2000 });
  }

  if (options.beforeScript) {
    hooks.push({ type: "script", code: options.beforeScript });
  }

  return hooks;
}

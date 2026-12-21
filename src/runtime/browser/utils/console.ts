import type { SweetLinkConsoleEvent, SweetLinkConsoleLevel } from "../../../../shared/src/index.js";
import { sanitizeResult } from "./sanitize.js";

export function captureConsole(
  levels: readonly SweetLinkConsoleLevel[],
  capture: (level: SweetLinkConsoleLevel, args: unknown[]) => void,
): () => void {
  const originals = new Map<SweetLinkConsoleLevel, Console[SweetLinkConsoleLevel]>();
  for (const level of levels) {
    const original = console[level];
    if (typeof original !== "function") continue;
    originals.set(level, original);
    console[level] = (...args: unknown[]) => {
      capture(level, args);
      original.apply(console, args);
    };
  }
  return () => {
    for (const [level, original] of originals) console[level] = original;
  };
}

export function createConsoleEvent(
  level: SweetLinkConsoleLevel,
  args: unknown[],
): SweetLinkConsoleEvent {
  const timestamp = Date.now();
  return {
    id: `${level}-${timestamp}-${Math.random().toString(16).slice(2)}`,
    timestamp,
    level,
    args: args.map(sanitizeResult),
  };
}

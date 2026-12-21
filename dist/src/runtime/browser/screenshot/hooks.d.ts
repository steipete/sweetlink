import type { SweetLinkScreenshotCommand } from "../../../../shared/src/index.js";
import type { ScreenshotTargetInfo } from "../types.js";
type HookRunner = (clientWindow: Window, document_: Document, target: HTMLElement) => Promise<void> | void;
export declare const createHookRunner: (source: string) => HookRunner;
export declare function applyScreenshotPreHooks(command: SweetLinkScreenshotCommand, initialTarget: ScreenshotTargetInfo): Promise<void>;
export {};
//# sourceMappingURL=hooks.d.ts.map
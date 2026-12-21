import type { SweetLinkConsoleEvent, SweetLinkConsoleLevel } from "../../../../shared/src/index.js";
export declare function captureConsole(levels: readonly SweetLinkConsoleLevel[], capture: (level: SweetLinkConsoleLevel, args: unknown[]) => void): () => void;
export declare function createConsoleEvent(level: SweetLinkConsoleLevel, args: unknown[]): SweetLinkConsoleEvent;
//# sourceMappingURL=console.d.ts.map
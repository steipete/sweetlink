import type { SweetLinkCommandResult, SweetLinkCommandResultError, SweetLinkScreenshotCommand, SweetLinkScreenshotRenderer, SweetLinkScreenshotResultData } from "../../shared/src/index.js";
import type { CliConfig } from "../types.js";
export interface DevToolsCaptureOptions {
    readonly devtoolsUrl: string;
    readonly sessionUrl: string;
    readonly selector?: string;
    readonly quality: number;
    readonly outputPath: string;
}
export type ScreenshotFallbackContext = {
    readonly config: CliConfig;
    readonly token: string;
    readonly sessionId: string;
    readonly payload: SweetLinkScreenshotCommand;
    readonly rendererOverride: SweetLinkScreenshotRenderer;
    readonly failureReason?: string | null;
    readonly outputPath: string;
    readonly prompt: string | undefined;
    readonly suppressOutput: boolean;
};
export type HtmlToImageFallbackOutcome = {
    readonly handled: true;
} | {
    readonly handled: false;
    readonly fallbackResult: SweetLinkCommandResultError;
};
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
export declare function maybeDescribeScreenshot(prompt: string | undefined, imagePath: string, options?: {
    silent?: boolean;
    appLabel?: string;
}): Promise<void>;
export declare function tryHtmlToImageFallback(context: ScreenshotFallbackContext): Promise<HtmlToImageFallbackOutcome>;
export declare function attemptDevToolsCapture(options: DevToolsCaptureOptions): Promise<{
    width: number;
    height: number;
    sizeKb: number;
    renderer: "puppeteer";
} | null>;
export declare function tryDevToolsRecovery(context: DevToolsRecoveryContext): Promise<boolean>;
export declare function persistScreenshotResult(outputPath: string, result: SweetLinkCommandResult, options?: {
    silent?: boolean;
}): Promise<SweetLinkScreenshotResultData>;
//# sourceMappingURL=screenshot.d.ts.map
import { getBrowserWindow } from "../utils/environment.js";
import { clamp } from "../utils/number.js";
import { applyScreenshotPreHooks } from "./hooks.js";
import { captureWithDomToImage } from "./renderers/dom-to-image.js";
import { captureWithHtml2Canvas } from "./renderers/html2canvas.js";
import { resolveScreenshotTarget } from "./targets.js";
import { loadDomToImage, recordScreenshotError } from "./utils.js";
export function createScreenshotHooks() {
    let preloadPromise = null;
    const preloadLibraries = () => {
        if (preloadPromise) {
            return preloadPromise;
        }
        preloadPromise = (async () => {
            const browserWindow = getBrowserWindow();
            if (!browserWindow) {
                return;
            }
            try {
                const [html2canvas] = await Promise.all([
                    import("html2canvas").then((module) => module.default),
                    loadDomToImage()
                        .then((domToImageModule) => {
                        const debugWindow = browserWindow;
                        debugWindow.__sweetlinkScreenshotLibs ??= {};
                        if (!debugWindow.__sweetlinkScreenshotLibs.domToImage) {
                            debugWindow.__sweetlinkScreenshotLibs.domToImage = () => Promise.resolve(domToImageModule);
                        }
                        return domToImageModule;
                    })
                        .catch((error) => {
                        recordScreenshotError("domToImage", error);
                        return;
                    }),
                ]);
                const debugWindow = browserWindow;
                debugWindow.__sweetlinkScreenshotLibs ??= {};
                if (!debugWindow.__sweetlinkScreenshotLibs.html2canvas) {
                    debugWindow.__sweetlinkScreenshotLibs.html2canvas = () => Promise.resolve(html2canvas);
                }
            }
            catch (error) {
                console.warn("[SweetLink] Failed to preload screenshot libraries", error);
            }
        })();
        return preloadPromise;
    };
    const captureScreenshot = async (command, targetInfo) => {
        const quality = typeof command.quality === "number" ? clamp(command.quality, 0, 1) : 0.92;
        const rendererPreference = command.renderer ?? "auto";
        if (rendererPreference === "html-to-image") {
            return await captureWithDomToImage(targetInfo, quality);
        }
        try {
            return await captureWithHtml2Canvas(targetInfo, quality);
        }
        catch (primaryError) {
            try {
                return await captureWithDomToImage(targetInfo, quality);
            }
            catch (fallbackError) {
                const primary = primaryError instanceof Error ? primaryError : new Error(String(primaryError));
                const message = fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
                primary.message += `; fallback failed: ${message}`;
                if (!primary.stack && fallbackError instanceof Error)
                    primary.stack = fallbackError.stack;
                throw primary;
            }
        }
    };
    return {
        preloadLibraries,
        resolveTarget: resolveScreenshotTarget,
        applyPreHooks: applyScreenshotPreHooks,
        captureScreenshot,
    };
}
//# sourceMappingURL=index.js.map
import { sanitizeResult } from "./sanitize.js";
export function captureConsole(levels, capture) {
    const originals = new Map();
    for (const level of levels) {
        const original = console[level];
        if (typeof original !== "function")
            continue;
        originals.set(level, original);
        console[level] = (...args) => {
            capture(level, args);
            original.apply(console, args);
        };
    }
    return () => {
        for (const [level, original] of originals)
            console[level] = original;
    };
}
export function createConsoleEvent(level, args) {
    const timestamp = Date.now();
    return {
        id: `${level}-${timestamp}-${Math.random().toString(16).slice(2)}`,
        timestamp,
        level,
        args: args.map(sanitizeResult),
    };
}
//# sourceMappingURL=console.js.map
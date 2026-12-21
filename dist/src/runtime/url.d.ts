import { URL } from "node:url";
export declare function configurePathRedirects(map: Record<string, string> | undefined): void;
export declare function normalizeUrlForMatch(input?: string | null): URL | null;
export declare function extractPortFromUrl(value: string): number | null;
export declare function trimTrailingSlash(path: string): string;
export declare function matchesCliLocation(a: string, b: string): boolean;
export declare function urlsRoughlyMatch(a: string, b: string): boolean;
export declare function buildWaitCandidateUrls(targetUrl: string, aliases?: readonly string[]): string[];
//# sourceMappingURL=url.d.ts.map
import type { SweetLinkSelectorCandidate } from "../../../shared/src/index.js";
interface DiscoveryOptions {
    readonly scopeSelector?: string | null;
    readonly limit?: number;
    readonly includeHidden?: boolean;
}
export declare function discoverSelectorCandidates(options: DiscoveryOptions): SweetLinkSelectorCandidate[];
export {};
//# sourceMappingURL=selector-discovery.d.ts.map
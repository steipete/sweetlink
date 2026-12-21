import { type SweetLinkCommand, type SweetLinkCommandResult, type SweetLinkSelectorCandidate, type SweetLinkSelectorDiscoveryResult } from "../../shared/src/index.js";
import type { CliConfig } from "../types.js";
export interface SweetLinkSessionSummary {
    readonly sessionId: string;
    readonly codename?: string;
    readonly url: string;
    readonly title: string;
    readonly topOrigin: string;
    readonly createdAt: number;
    readonly lastSeenAt: number;
    readonly heartbeatMsAgo?: number;
    readonly consoleEventsBuffered?: number;
    readonly consoleErrorsBuffered?: number;
    readonly pendingCommandCount?: number;
    readonly socketState?: "open" | "closing" | "closed" | "connecting" | "unknown";
    readonly userAgent?: string;
    readonly lastConsoleEventAt?: number | null;
}
export interface SweetLinkConsoleDump {
    readonly id: string;
    readonly timestamp: number;
    readonly level: string;
    readonly args: unknown[];
}
export interface RunScriptCommandOptions {
    readonly sessionId: string;
    readonly code: string;
    readonly timeoutMs: number;
    readonly captureConsole?: boolean;
}
export interface BuildClickScriptOptions {
    readonly selector: string;
    readonly scrollIntoView: boolean;
    readonly bubbles: boolean;
}
export declare function fetchSessionSummaries(config: CliConfig, existingToken?: string): Promise<SweetLinkSessionSummary[]>;
export declare function formatSessionHeadline(session: {
    sessionId: string;
    codename?: string;
}): string;
export declare function resolveSessionIdFromHint(sessionHint: string, config: CliConfig): Promise<string>;
export declare function sendSessionCommand(config: CliConfig, token: string, sessionId: string, command: SweetLinkCommand): Promise<SweetLinkCommandResult>;
export declare function executeRunScriptCommand(config: CliConfig, options: RunScriptCommandOptions): Promise<SweetLinkCommandResult>;
export declare function fetchConsoleEvents(config: CliConfig, sessionId: string): Promise<SweetLinkConsoleDump[]>;
export declare function getSessionSummaryById(config: CliConfig, token: string, sessionId: string): Promise<SweetLinkSessionSummary | undefined>;
export declare function resolvePromptOption(options: {
    prompt?: string;
    question?: string;
}): string | undefined;
export declare function buildClickScript({ selector, scrollIntoView, bubbles, }: BuildClickScriptOptions): string;
export declare const isSweetLinkSelectorCandidate: (value: unknown) => value is SweetLinkSelectorCandidate;
export declare const isSweetLinkSelectorDiscoveryResult: (value: unknown) => value is SweetLinkSelectorDiscoveryResult;
//# sourceMappingURL=session.d.ts.map
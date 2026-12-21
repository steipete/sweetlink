import type { SweetLinkStorageAdapter, SweetLinkStoredSession } from "../types.js";
export declare const isStoredSessionFresh: (session: SweetLinkStoredSession, now?: number) => boolean;
export interface SessionStorageAdapterOptions {
    readonly windowRef?: Window | null;
}
export declare function createSessionStorageAdapter(options?: SessionStorageAdapterOptions): SweetLinkStorageAdapter;
//# sourceMappingURL=session-storage.d.ts.map
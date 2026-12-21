export interface SweetLinkCookieMapping {
    hosts: string[];
    origins: string[];
}
interface SweetLinkHealthChecksConfig {
    paths: string[];
}
interface SweetLinkSmokeRoutesConfig {
    defaults?: string[];
    presets?: Record<string, string[]>;
}
type SweetLinkRedirectsConfig = Record<string, string>;
interface SweetLinkServerConfig {
    env: string;
    start?: string[];
    check?: string[];
    cwd?: string;
    timeoutMs?: number;
}
interface SweetLinkDevBootstrapConfig {
    endpoint?: string;
    loginPath?: string;
    redirectParam?: string;
}
export interface SweetLinkFileConfig {
    appLabel?: string;
    appUrl?: string;
    prodUrl?: string;
    daemonUrl?: string;
    adminKey?: string;
    port?: number;
    devBootstrap?: SweetLinkDevBootstrapConfig;
    cookieMappings?: SweetLinkCookieMapping[];
    healthChecks?: SweetLinkHealthChecksConfig;
    smokeRoutes?: SweetLinkSmokeRoutesConfig;
    redirects?: SweetLinkRedirectsConfig;
    servers?: SweetLinkServerConfig[];
    oauthScript?: string;
}
interface LoadedConfig {
    readonly path: string | null;
    readonly config: SweetLinkFileConfig;
}
export declare function resetSweetLinkFileConfigCache(): void;
export declare function loadSweetLinkFileConfig(): LoadedConfig;
export {};
//# sourceMappingURL=config-file.d.ts.map
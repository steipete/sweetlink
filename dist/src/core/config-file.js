import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { compact } from "es-toolkit";
import { TRAILING_SLASH_PATTERN } from "../util/regex.js";
const CONFIG_BASENAMES = ["sweetlink.json", "sweetlink.config.json"];
let cachedConfig = null;
export function resetSweetLinkFileConfigCache() {
    cachedConfig = null;
}
export function loadSweetLinkFileConfig() {
    if (cachedConfig) {
        return cachedConfig;
    }
    const resolvedPath = findConfigPath(process.cwd());
    if (!resolvedPath) {
        cachedConfig = { path: null, config: {} };
        return cachedConfig;
    }
    try {
        const raw = readFileSync(resolvedPath, "utf8");
        const parsed = JSON.parse(raw);
        const baseDirectory = path.dirname(resolvedPath);
        const config = normalizeConfig(parsed, baseDirectory);
        cachedConfig = { path: resolvedPath, config };
        return cachedConfig;
    }
    catch (error) {
        console.warn(`[sweetlink] Failed to read configuration from ${resolvedPath}:`, error instanceof Error ? error.message : error);
        cachedConfig = { path: resolvedPath, config: {} };
        return cachedConfig;
    }
}
function findConfigPath(initialDirectory) {
    let current = initialDirectory;
    while (current) {
        for (const basename of CONFIG_BASENAMES) {
            const candidate = path.join(current, basename);
            if (existsSync(candidate)) {
                return candidate;
            }
        }
        const parent = path.dirname(current);
        if (parent === current) {
            break;
        }
        current = parent;
    }
    return null;
}
function normalizeConfig(raw, baseDirectory) {
    const config = {};
    for (const key of ["appLabel", "appUrl", "prodUrl", "daemonUrl", "adminKey"]) {
        const value = normalizeOptionalString(raw[key]);
        if (value)
            config[key] = value;
    }
    if (typeof raw.port === "number" && Number.isFinite(raw.port) && raw.port > 0) {
        config.port = Math.floor(raw.port);
    }
    const cookieMappings = normalizeCookieMappingsSection(raw.cookieMappings);
    if (cookieMappings.length > 0) {
        config.cookieMappings = cookieMappings;
    }
    const devBootstrap = normalizeDevBootstrapSection(raw.devBootstrap);
    if (devBootstrap) {
        config.devBootstrap = devBootstrap;
    }
    const healthChecks = normalizeHealthChecksSection(raw.healthChecks);
    if (healthChecks) {
        config.healthChecks = healthChecks;
    }
    const smokeRoutes = normalizeSmokeRoutesSection(raw.smokeRoutes);
    if (smokeRoutes) {
        config.smokeRoutes = smokeRoutes;
    }
    const redirects = normalizeRedirectsSection(raw.redirects);
    if (redirects) {
        config.redirects = redirects;
    }
    const servers = normalizeServersSection(raw.servers, baseDirectory);
    if (servers.length > 0) {
        config.servers = servers;
    }
    const script = normalizeOptionalString(raw.oauthScript);
    if (script)
        config.oauthScript = resolveConfigPath(script, baseDirectory);
    return config;
}
function resolveConfigPath(value, baseDirectory) {
    return path.isAbsolute(value) ? value : path.resolve(baseDirectory, value);
}
function normalizeStringArray(value) {
    const items = Array.isArray(value) ? value : [value];
    return compact(items.map(normalizeOptionalString));
}
function normalizeOptionalString(value) {
    if (typeof value !== "string") {
        return null;
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}
function normalizeDevBootstrapSection(value) {
    if (!value || typeof value !== "object") {
        return null;
    }
    if (Array.isArray(value)) {
        return null;
    }
    const record = value;
    const endpoint = normalizeOptionalString(record.endpoint ?? record.path);
    const loginPath = normalizeOptionalString(record.loginPath);
    const redirectParam = normalizeOptionalString(record.redirectParam);
    if (!(endpoint || loginPath)) {
        return null;
    }
    return {
        endpoint: endpoint ?? undefined,
        loginPath: loginPath ?? undefined,
        redirectParam: redirectParam ?? undefined,
    };
}
function normalizeCookieMappingsSection(value) {
    if (!Array.isArray(value)) {
        return [];
    }
    return compact(value.map((entry) => {
        if (!entry || typeof entry !== "object") {
            return null;
        }
        const hostsRaw = normalizeStringArray(entry.hosts ??
            entry.match);
        const originsRaw = normalizeStringArray(entry.origins ??
            entry.include);
        if (hostsRaw.length === 0 || originsRaw.length === 0) {
            return null;
        }
        return {
            hosts: hostsRaw.map((host) => host.toLowerCase()),
            origins: originsRaw,
        };
    }));
}
function normalizeHealthChecksSection(value) {
    if (!value || typeof value !== "object") {
        return null;
    }
    const paths = normalizeStringArray(value.paths ?? value.path);
    return paths.length > 0 ? { paths } : null;
}
function normalizeSmokeRoutesSection(value) {
    if (!value || typeof value !== "object") {
        return null;
    }
    const defaults = normalizeStringArray(value.defaults);
    const rawPresets = value.presets;
    const normalizedPresets = rawPresets && typeof rawPresets === "object"
        ? Object.fromEntries(compact(Object.entries(rawPresets).map(([key, routeList]) => {
            const routes = normalizeStringArray(routeList);
            return routes.length > 0 ? [key, routes] : null;
        })))
        : {};
    const hasDefaults = defaults.length > 0;
    const hasPresets = Object.keys(normalizedPresets).length > 0;
    if (!(hasDefaults || hasPresets)) {
        return null;
    }
    const config = {
        ...(hasDefaults ? { defaults } : {}),
        ...(hasPresets ? { presets: normalizedPresets } : {}),
    };
    return config;
}
function normalizeServersSection(value, baseDirectory) {
    if (!Array.isArray(value)) {
        return [];
    }
    return compact(value.map((entry) => {
        if (!entry || typeof entry !== "object") {
            return null;
        }
        const record = entry;
        const envCandidate = typeof record.env === "string" ? record.env.trim() : "";
        if (!envCandidate) {
            return null;
        }
        const startCommand = normalizeCommandArray(record.start);
        const checkCommand = normalizeCommandArray(record.check);
        const timeoutMs = normalizeTimeout(record.timeoutMs);
        const cwd = resolveConfigPath(normalizeOptionalString(record.cwd) ?? ".", baseDirectory);
        return {
            env: envCandidate,
            ...(startCommand ? { start: startCommand } : {}),
            ...(checkCommand ? { check: checkCommand } : {}),
            cwd,
            ...(typeof timeoutMs === "number" ? { timeoutMs } : {}),
        };
    }));
}
function normalizeCommandArray(value) {
    const command = normalizeStringArray(value);
    if (!command.length)
        return null;
    return typeof value === "string" ? ["sh", "-c", ...command] : command;
}
function normalizeTimeout(value) {
    if (typeof value === "number" && Number.isFinite(value) && value > 0) {
        return Math.floor(value);
    }
    if (typeof value === "string") {
        const parsed = Number.parseInt(value, 10);
        if (Number.isFinite(parsed) && parsed > 0) {
            return parsed;
        }
    }
    return null;
}
function canonicalizeRedirectPath(value) {
    const trimmed = value.trim().replace(TRAILING_SLASH_PATTERN, "");
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}
function normalizeRedirectsSection(value) {
    if (!value || typeof value !== "object") {
        return;
    }
    const redirects = {};
    for (const [source, target] of Object.entries(value)) {
        if (typeof target === "string") {
            redirects[canonicalizeRedirectPath(source)] = canonicalizeRedirectPath(target);
        }
    }
    return Object.keys(redirects).length > 0 ? redirects : undefined;
}
//# sourceMappingURL=config-file.js.map
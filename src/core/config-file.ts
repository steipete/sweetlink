import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { compact } from "es-toolkit";
import { TRAILING_SLASH_PATTERN } from "../util/regex.js";

export interface SweetLinkCookieMapping {
  hosts: string[];
  origins: string[];
}

export interface SweetLinkHealthChecksConfig {
  paths: string[];
}

export interface SweetLinkSmokeRoutesConfig {
  defaults?: string[];
  presets?: Record<string, string[]>;
}

export type SweetLinkRedirectsConfig = Record<string, string>;

export interface SweetLinkServerConfig {
  env: string;
  start?: string[];
  check?: string[];
  cwd?: string;
  timeoutMs?: number;
}

export interface SweetLinkDevBootstrapConfig {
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

const CONFIG_BASENAMES = ["sweetlink.json", "sweetlink.config.json"];

let cachedConfig: LoadedConfig | null = null;

export function resetSweetLinkFileConfigCache(): void {
  cachedConfig = null;
}

export function loadSweetLinkFileConfig(): LoadedConfig {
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
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const baseDirectory = path.dirname(resolvedPath);
    const config = normalizeConfig(parsed, baseDirectory);
    cachedConfig = { path: resolvedPath, config };
    return cachedConfig;
  } catch (error) {
    console.warn(
      `[sweetlink] Failed to read configuration from ${resolvedPath}:`,
      error instanceof Error ? error.message : error,
    );
    cachedConfig = { path: resolvedPath, config: {} };
    return cachedConfig;
  }
}

function findConfigPath(initialDirectory: string): string | null {
  let current: string | null = initialDirectory;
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

function normalizeConfig(raw: Record<string, unknown>, baseDirectory: string): SweetLinkFileConfig {
  const config: SweetLinkFileConfig = {};
  for (const key of ["appLabel", "appUrl", "prodUrl", "daemonUrl", "adminKey"] as const) {
    const value = normalizeOptionalString(raw[key]);
    if (value) config[key] = value;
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
  if (script) config.oauthScript = resolveConfigPath(script, baseDirectory);
  return config;
}

function resolveConfigPath(value: string, baseDirectory: string): string {
  return path.isAbsolute(value) ? value : path.resolve(baseDirectory, value);
}

function normalizeStringArray(value: unknown): string[] {
  const items = Array.isArray(value) ? value : [value];
  return compact(items.map(normalizeOptionalString));
}

function normalizeOptionalString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeDevBootstrapSection(value: unknown): SweetLinkDevBootstrapConfig | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  if (Array.isArray(value)) {
    return null;
  }
  const record = value as Record<string, unknown>;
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

function normalizeCookieMappingsSection(value: unknown): SweetLinkCookieMapping[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return compact(
    value.map((entry) => {
      if (!entry || typeof entry !== "object") {
        return null;
      }
      const hostsRaw = normalizeStringArray(
        (entry as { hosts?: unknown; match?: unknown }).hosts ??
          (entry as { match?: unknown }).match,
      );
      const originsRaw = normalizeStringArray(
        (entry as { origins?: unknown; include?: unknown }).origins ??
          (entry as { include?: unknown }).include,
      );
      if (hostsRaw.length === 0 || originsRaw.length === 0) {
        return null;
      }
      return {
        hosts: hostsRaw.map((host) => host.toLowerCase()),
        origins: originsRaw,
      };
    }),
  );
}

function normalizeHealthChecksSection(value: unknown): SweetLinkHealthChecksConfig | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const paths = normalizeStringArray(
    (value as { paths?: unknown; path?: unknown }).paths ?? (value as { path?: unknown }).path,
  );
  return paths.length > 0 ? { paths } : null;
}

function normalizeSmokeRoutesSection(value: unknown): SweetLinkSmokeRoutesConfig | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const defaults = normalizeStringArray((value as { defaults?: unknown }).defaults);
  const rawPresets = (value as { presets?: unknown }).presets;
  const normalizedPresets =
    rawPresets && typeof rawPresets === "object"
      ? Object.fromEntries(
          compact(
            Object.entries(rawPresets as Record<string, unknown>).map(([key, routeList]) => {
              const routes = normalizeStringArray(routeList);
              return routes.length > 0 ? ([key, routes] as [string, string[]]) : null;
            }),
          ),
        )
      : {};
  const hasDefaults = defaults.length > 0;
  const hasPresets = Object.keys(normalizedPresets).length > 0;
  if (!(hasDefaults || hasPresets)) {
    return null;
  }
  const config: SweetLinkSmokeRoutesConfig = {
    ...(hasDefaults ? { defaults } : {}),
    ...(hasPresets ? { presets: normalizedPresets } : {}),
  };
  return config;
}
function normalizeServersSection(value: unknown, baseDirectory: string): SweetLinkServerConfig[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return compact(
    value.map((entry) => {
      if (!entry || typeof entry !== "object") {
        return null;
      }
      const record = entry as Record<string, unknown>;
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
    }),
  );
}

function normalizeCommandArray(value: unknown): string[] | null {
  const command = normalizeStringArray(value);
  if (!command.length) return null;
  return typeof value === "string" ? ["sh", "-c", ...command] : command;
}

function normalizeTimeout(value: unknown): number | null {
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

function canonicalizeRedirectPath(value: string): string {
  const trimmed = value.trim().replace(TRAILING_SLASH_PATTERN, "");
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function normalizeRedirectsSection(value: unknown): SweetLinkRedirectsConfig | undefined {
  if (!value || typeof value !== "object") {
    return;
  }
  const redirects: Record<string, string> = {};
  for (const [source, target] of Object.entries(value)) {
    if (typeof target === "string") {
      redirects[canonicalizeRedirectPath(source)] = canonicalizeRedirectPath(target);
    }
  }
  return Object.keys(redirects).length > 0 ? redirects : undefined;
}

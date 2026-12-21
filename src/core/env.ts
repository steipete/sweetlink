export const cloneProcessEnv = (): NodeJS.ProcessEnv => ({ ...process.env });

export const readLocalEnvString = (key: string): string | null => process.env[key]?.trim() || null;

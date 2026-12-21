export const cloneProcessEnv = () => ({ ...process.env });
export const readLocalEnvString = (key) => process.env[key]?.trim() || null;
//# sourceMappingURL=env.js.map
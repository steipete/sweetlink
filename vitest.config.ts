import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.{test,spec}.{ts,tsx,js}", "daemon/tests/**/*.test.ts"],
    environment: "node",
    root: import.meta.dirname,
    globals: true,
    coverage: {
      provider: "v8",
      exclude: ["src/index.ts", "examples/**"],
    },
  },
});

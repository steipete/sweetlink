import { afterEach, describe, expect, it, vi } from "vitest";
import { cloneProcessEnv, readLocalEnvString } from "../../src/core/env";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("cloneProcessEnv", () => {
  it("returns a shallow copy that can be mutated without affecting process.env", () => {
    vi.stubEnv("TEST_CLONE_VAR", "original");

    const copy = cloneProcessEnv();

    copy.TEST_CLONE_VAR = "mutated";
    expect(process.env.TEST_CLONE_VAR).toBe("original");
  });
});

describe("readLocalEnvString", () => {
  it("returns trimmed strings and null when the variable is missing or empty", () => {
    vi.stubEnv("TEST_STRING_PRESENT", "  value  ");
    vi.stubEnv("TEST_STRING_EMPTY", "   ");
    const missingKey = "__SWEETLINK_CORE_ENV_TEST_MISSING__";
    vi.stubEnv(missingKey, undefined);

    expect(readLocalEnvString("TEST_STRING_PRESENT")).toBe("value");
    expect(readLocalEnvString("TEST_STRING_EMPTY")).toBeNull();
    expect(readLocalEnvString(missingKey)).toBeNull();
  });
});

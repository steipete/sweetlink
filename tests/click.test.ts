import { JSDOM } from "jsdom";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

let buildClickScript: (typeof import("../src/index"))["buildClickScript"];

beforeAll(async () => {
  vi.stubEnv("SWEETLINK_CLI_TEST", "1");
  ({ buildClickScript } = await import("../src/index"));
});

afterAll(() => {
  vi.unstubAllEnvs();
});

describe("buildClickScript", () => {
  it.each([
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ])(
    "activates the target once with bubbles=%s and scrollIntoView=%s",
    (bubbles, scrollIntoView) => {
      const { window } = new JSDOM("", { runScripts: "outside-only" });
      const { document } = window;
      const parent = document.createElement("div");
      const checkbox = document.createElement("input");
      checkbox.id = "check";
      checkbox.type = "checkbox";
      parent.append(checkbox);
      document.body.replaceChildren(parent);
      const clicked = vi.fn();
      const parentClicked = vi.fn();
      checkbox.addEventListener("click", clicked);
      parent.addEventListener("click", parentClicked);
      checkbox.scrollIntoView = vi.fn();

      const script = buildClickScript({ selector: "#check", scrollIntoView, bubbles });
      expect(window.eval(script)).toBe("clicked");

      expect(clicked).toHaveBeenCalledTimes(1);
      expect(parentClicked).toHaveBeenCalledTimes(bubbles ? 1 : 0);
      expect(checkbox.checked).toBe(true);
      expect(checkbox.scrollIntoView).toHaveBeenCalledTimes(scrollIntoView ? 1 : 0);
    },
  );
});

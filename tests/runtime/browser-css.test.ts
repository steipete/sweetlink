// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { normalizeOklchColors } from "../../src/runtime/browser/screenshot/utils.js";

it("keeps the original CSS getter callable during and after screenshot preparation", () => {
  const original = CSSStyleDeclaration.prototype.getPropertyValue;
  document.body.innerHTML = '<div style="color: rgb(1, 2, 3)">Synthetic screenshot fixture</div>';
  const target = document.body.firstElementChild as HTMLElement;
  try {
    const restore = normalizeOklchColors(target);
    expect(getComputedStyle(target).getPropertyValue("color")).toBe("rgb(1, 2, 3)");
    restore();
    expect(target.style.getPropertyValue("color")).toBe("rgb(1, 2, 3)");
  } finally {
    CSSStyleDeclaration.prototype.getPropertyValue = original;
  }
});

it("converts OKLab and OKLCH colors with the same lightness and alpha", async () => {
  vi.resetModules();
  const { normalizeOklchColors } = await import("../../src/runtime/browser/screenshot/utils.js");
  const original = CSSStyleDeclaration.prototype.getPropertyValue;
  const element = document.createElement("div");
  document.body.append(element);
  try {
    const restore = normalizeOklchColors(element);
    element.style.setProperty("--fixture", "oklab(0 0 0 / 50%) oklch(100% 0 0)");
    expect(element.style.getPropertyValue("--fixture")).toBe(
      "rgba(0, 0, 0, 0.500) rgb(255, 255, 255)",
    );
    element.style.setProperty("--fixture", "oklch(60% 0.2 90deg) oklch(60% 0.2 0.25turn)");
    const values = element.style.getPropertyValue("--fixture");
    expect(values).toMatch(/^(rgb\([^)]+\)) \1$/);
    restore();
  } finally {
    element.remove();
    CSSStyleDeclaration.prototype.getPropertyValue = original;
  }
});

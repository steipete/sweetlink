// @vitest-environment jsdom
import { expect, it } from "vitest";
import { discoverSelectorCandidates } from "../../src/runtime/browser/selector-discovery.js";

it("retains only the strongest hook per element, then deduplicates equal selectors", () => {
  document.body.innerHTML = `<main>
    <section id="first" data-sweetlink-target="report" aria-label="Stats"></section>
    <section id="second" data-sweetlink-target="report"></section>
    <div id="other"></div>
  </main>`;
  const candidates = discoverSelectorCandidates({ includeHidden: true });
  expect(candidates.map(({ selector }) => selector)).toEqual([
    '[data-sweetlink-target="report"]',
    "#other",
    "main",
  ]);
  expect(candidates[0]).toMatchObject({ hook: "data-target", id: "first" });
});

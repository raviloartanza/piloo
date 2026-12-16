import { expect, type Page } from "@playwright/test";
import { FX_KEY } from "../src/effects/pre-paint.ts";

/** The headings' `data-entrance` states each unit went through, in order, by unit name. */
export type Entrances = Record<string, string[]>;

/**
 * Records every change of a unit's `data-entrance` attribute (`run` while it plays, `done` once its
 * final state shows), so a test can tell a played entrance from a final state set at once.
 */
export async function recordEntrances(page: Page) {
  await page.addInitScript(() => {
    const seen: Record<string, string[]> = {};
    (window as unknown as { __entrances: typeof seen }).__entrances = seen;
    const note = (element: Element) => {
      const name = element.getAttribute("data-unit");
      const state = element.getAttribute("data-entrance");
      if (!name || !state) return;
      (seen[name] ??= []).push(state);
    };
    new MutationObserver((records) => {
      for (const record of records) note(record.target as Element);
    }).observe(document, { attributes: true, attributeFilter: ["data-entrance"], subtree: true });
  });
}

export const entrances = (page: Page) =>
  page.evaluate(() => (window as unknown as { __entrances: Entrances }).__entrances);

/** Stores a value for the FX choice before the page's own script reads it. */
export async function storeFx(page: Page, value: string) {
  await page.addInitScript(
    ([key, stored]) => localStorage.setItem(key, stored),
    [FX_KEY, value] as const,
  );
}

/** The page has hydrated and its motion engine has set the header up. */
export async function whenSettled(page: Page) {
  await expect(page.locator("header")).toHaveAttribute("data-entrance", "done");
}

export const rect = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  });

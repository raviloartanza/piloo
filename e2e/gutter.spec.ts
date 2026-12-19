import type { Page } from "@playwright/test";
import { expect, test, whenSettled } from "./support";

// The scrollbar gutter (DESIGN.md, Layout and Spacing, Scrollbar). Every spec runs with the
// scrollbars of a visitor's laptop (`playwright.config.ts`). A touch screen draws them over the page
// and reserves nothing: only the laptop has a gutter to measure.

/**
 * The width the scrollbar, or its reserved gutter, takes from the page, in CSS pixels. It is read
 * from the body's layout width: with a gutter and no scrollbar, `clientWidth` of the root still
 * counts the gutter in.
 */
const gutter = (page: Page) => page.evaluate(() => innerWidth - document.body.getBoundingClientRect().width);

/** Where the parts of each section stand, to compare before and after something that must move none of them. */
const layout = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) => {
      const { x, y, width, height } = document.querySelector(selector)!.getBoundingClientRect();
      return { x, y: y + scrollY, width, height };
    };
    return {
      page: document.body.getBoundingClientRect().width,
      hero: box(".hero-grid"),
      name: box(".hero-name"),
      projects: box("#projects .section-heading"),
      contacts: box("#contacts .contacts-panel"),
      divider: box(".hero .ascii-divider"),
    };
  });

test("reserves the scrollbar's gutter on the root, on every device", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("scrollbar-gutter", "stable");
});

test("keeps the gutter when the page does not scroll", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "laptop", "a touch screen's scrollbars are drawn over the page");
  await page.goto("/");
  await whenSettled(page);
  const reserved = await gutter(page);
  expect(reserved).toBeGreaterThan(0);

  // The loader's scroll lock is this state: no scrollbar to show, and the gutter stays.
  await page.evaluate(() => (document.documentElement.style.overflow = "hidden"));
  expect(await gutter(page)).toBe(reserved);
  await page.evaluate(() => (document.documentElement.style.overflow = ""));
  expect(await gutter(page)).toBe(reserved);
});

test.describe("when the loader's scroll lock ends", () => {
  test.use({ loader: "run" });

  test("moves no part of the page, and shifts no layout", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a touch screen's scrollbars are drawn over the page");
    await page.addInitScript(() => {
      const shifts = { total: 0 };
      Object.assign(window, { __shifts: shifts });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!entry.hadRecentInput) shifts.total += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-loader", "on");

    const locked = await layout(page);
    const reserved = await gutter(page);
    expect(reserved).toBeGreaterThan(0);

    // The film runs far past its end: the page opens.
    await page.clock.fastForward(40_000);
    await expect(page.locator("html")).not.toHaveAttribute("data-loader", /.*/);
    await page.clock.runFor(1500);

    expect(await gutter(page)).toBe(reserved);
    expect(await layout(page)).toEqual(locked);
    expect(await page.evaluate(() => (window as unknown as { __shifts: { total: number } }).__shifts.total)).toBeLessThan(0.05);
  });
});

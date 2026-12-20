import type { Page } from "@playwright/test";
import { entrances, expect, openIsland, placeHeading, recordEntrances, scrollGently, storeFx, test, titleOpacity, whenSettled } from "./support";

/** Every animated unit of the page: the hero, each section's heading, the divider between them, the Contacts panel, and the footer. */
const UNITS = ["contacts", "contacts-panel", "divider", "footer", "hero", "projects", "ring"];

/** Every element of the page, as the visitor sees it once nothing is left to animate. */
async function expectFinalState(page: Page) {
  const state = await page.evaluate(() => {
    const opacity = (selector: string) =>
      [...document.querySelectorAll(selector)].map((e) => getComputedStyle(e).opacity);
    return {
      titles: opacity("[data-block-reveal] h2"),
      badges: opacity("[data-block-reveal] [data-badge]"),
      blocks: [...document.querySelectorAll("[data-block]")].map((e) => getComputedStyle(e).visibility),
      numbers: [...document.querySelectorAll("[data-count]")].map((e) => e.textContent),
    };
  });
  expect(state.titles).toEqual(["1", "1"]);
  expect(state.badges).toEqual(["1", "1"]);
  expect(state.blocks).toEqual(["hidden", "hidden"]);
  expect(state.numbers).toEqual(["01", "02"]);
}

test.describe("with FX off", () => {
  test("shows every element in its final state at once and plays no entrance", async ({ page }) => {
    await recordEntrances(page);
    await storeFx(page, "off");
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expectFinalState(page);
    await whenSettled(page);
    await expectFinalState(page);
    await page.waitForTimeout(1200);
    await expectFinalState(page);

    const seen = await entrances(page);
    expect(Object.keys(seen).sort()).toEqual(UNITS);
    for (const states of Object.values(seen)) expect(states).toEqual(["done"]);
  });

  test("shows the sections below the fold in their final state, so scrolling plays nothing", async ({ page }) => {
    await recordEntrances(page);
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(400);
    await expectFinalState(page);
    for (const states of Object.values(await entrances(page))) expect(states).toEqual(["done"]);
  });
});

test.describe("under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("shows every element in its final state at once and plays no entrance", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    // The choice is still on: reduced motion overrides it without changing it.
    await expect(page.locator("html")).toHaveAttribute("data-fx", "on");
    await expectFinalState(page);
    await whenSettled(page);
    await page.waitForTimeout(1200);
    await expectFinalState(page);

    const seen = await entrances(page);
    expect(Object.keys(seen).sort()).toEqual(UNITS);
    for (const states of Object.values(seen)) expect(states).toEqual(["done"]);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  });
});

test.describe("with FX on", () => {
  test("hides each start state until its entrance, and turning FX off shows every final state at once", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");

    // The hero fills the first screen, so both sections are below the fold: their headings wait.
    for (const id of ["projects", "contacts"]) {
      expect(await titleOpacity(page, id), `${id} title`).toBe("0");
      await expect(page.locator(`#${id} [data-block-reveal]`)).not.toHaveAttribute("data-entrance", /.*/);
    }

    // Turning FX off shows everything now, and nothing ever ran.
    await openIsland(page);
    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expectFinalState(page);
    // The hero, in view when the page opened, was cut short; the two sections below the fold never ran.
    const seen = await entrances(page);
    expect(seen.hero.at(-1)).toBe("done");
    expect(seen.projects).toEqual(["done"]);
    expect(seen.contacts).toEqual(["done"]);
  });

  /** The hero is in view and whole; Projects and Contacts, below the fold, are at their hidden start state. */
  async function expectHiddenBelowTheFold(page: Page) {
    await expect(page.locator("section#top")).toHaveAttribute("data-entrance", "done");
    expect(await page.locator(".hero-name").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    for (const id of ["projects", "contacts"]) {
      expect(await titleOpacity(page, id), `${id} title`).toBe("0");
      expect(await page.locator(`#${id} [data-badge]`).evaluate((e) => getComputedStyle(e).opacity), `${id} badge`).toBe("0");
      await expect(page.locator(`#${id} [data-block-reveal]`)).not.toHaveAttribute("data-entrance", /.*/);
    }
  }

  const runs = (all: Record<string, string[]>) =>
    Object.fromEntries(Object.entries(all).map(([name, states]) => [name, states.filter((state) => state === "run").length]));

  test("turning FX off and on again puts every heading back at its start state", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await openIsland(page);
    const fxSwitch = page.getByRole("switch", { name: "FX animations" });

    await fxSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expectFinalState(page);
    const before = runs(await entrances(page));

    // A phone's island shuts on the press: it is opened again for the next.
    await openIsland(page);
    await fxSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expectHiddenBelowTheFold(page);
    // Nothing played on the way.
    expect(runs(await entrances(page))).toEqual(before);

    // What was put back waits for its line, then plays as it comes into view.
    await placeHeading(page, "projects", "top", 0.95);
    await page.waitForTimeout(300);
    expect(await titleOpacity(page, "projects")).toBe("0");
    await scrollGently(page, 0.12);
    await expect.poll(async () => (await entrances(page)).projects.slice(-2)).toEqual(["run", "done"]);
    expect(await titleOpacity(page, "projects")).toBe("1");
  });

  test("turning FX off, reloading, and turning it on again does the same", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await openIsland(page);
    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expectFinalState(page);
    const before = runs(await entrances(page));
    expect(before).toEqual(Object.fromEntries(UNITS.map((name) => [name, 0])));

    await openIsland(page);
    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expectHiddenBelowTheFold(page);
    // Nothing played on the way: the hero in view keeps its final state.
    expect(runs(await entrances(page))).toEqual(before);
  });
});

import { expect, test, type Page } from "@playwright/test";
import { entrances, placeHeading, recordEntrances, scrollGently, storeFx, titleOpacity, whenSettled } from "./support";

/** Every element of the page, as the visitor sees it once nothing is left to animate. */
async function expectFinalState(page: Page) {
  const state = await page.evaluate(() => {
    const opacity = (selector: string) =>
      [...document.querySelectorAll(selector)].map((e) => getComputedStyle(e).opacity);
    const transform = (selector: string) =>
      [...document.querySelectorAll(selector)].map((e) => getComputedStyle(e).transform);
    return {
      navOpacity: opacity("header nav a"),
      navTransform: transform("header nav a"),
      clockOpacity: opacity("header time"),
      rule: transform(".head-rule"),
      titles: opacity("[data-block-reveal] h2"),
      badges: opacity("[data-block-reveal] [data-badge]"),
      blocks: [...document.querySelectorAll("[data-block]")].map((e) => getComputedStyle(e).visibility),
      numbers: [...document.querySelectorAll("[data-count]")].map((e) => e.textContent),
    };
  });
  expect(state.navOpacity).toEqual(["1", "1", "1"]);
  expect(state.navTransform).toEqual(["none", "none", "none"]);
  expect(state.clockOpacity).toEqual(["1"]);
  expect(state.rule).toEqual(["none"]);
  expect(state.titles).toEqual(["1", "1", "1"]);
  expect(state.badges).toEqual(["1", "1", "1"]);
  expect(state.blocks).toEqual(["hidden", "hidden", "hidden"]);
  expect(state.numbers).toEqual(["01", "02", "03"]);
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

    // The carousel sets itself up once the heading is painted, so its unit is not there at once.
    await expect(page.locator("[data-carousel]")).toHaveAttribute("data-entrance", "done");
    const seen = await entrances(page);
    expect(Object.keys(seen).sort()).toEqual(["contacts", "header", "projects", "projects-carousel", "skills"]);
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

    // The carousel sets itself up once the heading is painted, so its unit is not there at once.
    await expect(page.locator("[data-carousel]")).toHaveAttribute("data-entrance", "done");
    const seen = await entrances(page);
    expect(Object.keys(seen).sort()).toEqual(["contacts", "header", "projects", "projects-carousel", "skills"]);
    for (const states of Object.values(seen)) expect(states).toEqual(["done"]);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  });
});

test.describe("with FX on", () => {
  test("hides each start state until its entrance, and turning FX off shows every final state at once", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");

    // Contacts is below the fold: its heading is waiting.
    const waiting = await page.locator("#contacts-title").evaluate((e) => getComputedStyle(e).opacity);
    expect(waiting).toBe("0");
    await expect(page.locator("#contacts [data-block-reveal]")).not.toHaveAttribute("data-entrance", /.*/);

    // Turning FX off in the middle of the header's entrance shows everything now.
    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expectFinalState(page);
    // Projects, in view when the page opened, was cut short; the two below the fold never ran.
    const seen = await entrances(page);
    expect(seen.projects.at(-1)).toBe("done");
    expect(seen.skills).toEqual(["done"]);
    expect(seen.contacts).toEqual(["done"]);
    expect(seen.header.at(-1)).toBe("done");
  });

  /** Projects is in view and whole; Skills and Contacts, below the fold, are at their hidden start state. */
  async function expectHiddenBelowTheFold(page: Page) {
    expect(await titleOpacity(page, "projects")).toBe("1");
    await expect(page.locator("#projects [data-block-reveal]")).toHaveAttribute("data-entrance", "done");
    for (const id of ["skills", "contacts"]) {
      expect(await titleOpacity(page, id), `${id} title`).toBe("0");
      expect(await page.locator(`#${id} [data-badge]`).evaluate((e) => getComputedStyle(e).opacity), `${id} badge`).toBe("0");
      await expect(page.locator(`#${id} [data-block-reveal]`)).not.toHaveAttribute("data-entrance", /.*/);
    }
  }

  const runs = (all: Record<string, string[]>) =>
    Object.fromEntries(Object.entries(all).map(([name, states]) => [name, states.filter((state) => state === "run").length]));

  test("turning FX off and on again keeps what is in view whole and puts the rest back at its start state", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    const fxSwitch = page.getByRole("switch", { name: "FX animations" });

    await fxSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expectFinalState(page);
    const before = runs(await entrances(page));

    await fxSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expectHiddenBelowTheFold(page);
    // The header's entrance plays once: it does not play again.
    expect(runs(await entrances(page))).toEqual(before);
    for (const part of await page.locator("header nav a").all()) {
      expect(await part.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    }

    // What was put back waits for its line, then plays as it comes into view.
    await placeHeading(page, "skills", "top", 0.95);
    await page.waitForTimeout(300);
    expect(await titleOpacity(page, "skills")).toBe("0");
    await scrollGently(page, 0.12);
    await expect.poll(async () => (await entrances(page)).skills.slice(-2)).toEqual(["run", "done"]);
    expect(await titleOpacity(page, "skills")).toBe("1");
  });

  test("turning FX off, reloading, and turning it on again does the same", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expectFinalState(page);
    // The carousel sets itself up once the heading is painted, so its unit is not there at once.
    await expect(page.locator("[data-carousel]")).toHaveAttribute("data-entrance", "done");
    const before = runs(await entrances(page));
    expect(before).toEqual({ contacts: 0, header: 0, projects: 0, "projects-carousel": 0, skills: 0 });

    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expectHiddenBelowTheFold(page);
    // Nothing played on the way: the header's entrance is not replayed, and the heading in view
    // keeps its final state.
    expect(runs(await entrances(page))).toEqual(before);
  });
});

import type { Page } from "@playwright/test";
import { advance, expect, storeFx, test } from "./support";

const island = (page: Page) => page.locator("header");
const drop = (page: Page) => page.locator("canvas.island-drop");

/**
 * Counts how many times the droplet's canvas was shown, from before the page's own scripts run, so
 * a second play would show as a second count. (A test's own variable, not the application's.)
 */
async function countDrops(page: Page) {
  await page.addInitScript(() => {
    const counter = { shown: 0 };
    (window as unknown as { __drops: typeof counter }).__drops = counter;
    new MutationObserver((records) => {
      for (const record of records) {
        const target = record.target as HTMLElement;
        if (target.classList?.contains("island-drop") && !target.hidden) counter.shown++;
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  });
}
const shown = (page: Page) => page.evaluate(() => (window as unknown as { __drops: { shown: number } }).__drops.shown);

/** The page on a held clock, the engine running and the island measured, before any frame has played. */
async function opened(page: Page) {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-engine", "");
  await expect(island(page)).toHaveAttribute("data-ready", "");
}

test.describe("the droplet entrance", () => {
  test("starts with the page, hands over to the island by about 0.7 s, and is gone by 1.75 s", async ({ page }) => {
    await countDrops(page);
    await opened(page);
    // The start signal is the page opening with no cover on it: the droplet is up, the island is not.
    await expect(drop(page)).toBeVisible();
    await expect(island(page)).toHaveCSS("visibility", "hidden");
    await expect(island(page)).not.toHaveAttribute("data-in", /.*/);

    await advance(page, 600);
    await expect(island(page)).not.toHaveAttribute("data-in", /.*/);
    await advance(page, 160);
    // 0.70 s: the island takes over, White at first, and the droplet's canvas carries on with its rings.
    await expect(island(page)).toHaveAttribute("data-in", "");
    await expect(island(page)).toHaveCSS("visibility", "visible");
    await expect(drop(page)).toBeVisible();

    await advance(page, 900);
    await expect(drop(page)).toBeVisible();
    await advance(page, 200);
    // 1.75 s: all of it is done, and the island rests.
    await expect(drop(page)).toBeHidden();
    await expect(island(page)).not.toHaveAttribute("data-moving", /.*/);
    expect(await shown(page)).toBe(1);
  });

  test("plays once per load: turning FX off and on again, or the section changing, never brings it back", async ({ page }) => {
    await countDrops(page);
    await opened(page);
    await advance(page, 2500);
    await expect(drop(page)).toBeHidden();
    expect(await shown(page)).toBe(1);

    const fx = page.getByRole("switch", { name: "FX animations" });
    await fx.evaluate((button) => (button as HTMLButtonElement).click());
    await advance(page, 500);
    await fx.evaluate((button) => (button as HTMLButtonElement).click());
    await advance(page, 2500);
    await page.evaluate(() => document.getElementById("contacts")!.scrollIntoView({ behavior: "instant" }));
    await advance(page, 2500);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expect(drop(page)).toBeHidden();
    expect(await shown(page)).toBe(1);
  });

  test("is cut short when motion goes off during it: the island is whole at once and the droplet gone", async ({ page }) => {
    await countDrops(page);
    await opened(page);
    await advance(page, 300);
    // The switch is out of reach while the island is hidden, so the visitor's system preference is what changes.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await advance(page, 20);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(drop(page)).toBeHidden();
    await expect(island(page)).toHaveAttribute("data-in", "");
    await expect(island(page)).toHaveCSS("visibility", "visible");
    // And it never plays on, nor again when FX come back.
    await advance(page, 3000);
    await expect(drop(page)).toBeHidden();
    expect(await shown(page)).toBe(1);
  });
});

test.describe("with motion off", () => {
  test("shows no droplet: the island is at its final size from the first frame", async ({ page }) => {
    await storeFx(page, "off");
    await countDrops(page);
    await opened(page);
    await advance(page, 50);
    await expect(island(page)).toHaveAttribute("data-in", "");
    await expect(island(page)).toHaveCSS("visibility", "visible");
    await expect(drop(page)).toBeHidden();
    expect(await shown(page)).toBe(0);
    const box = await island(page).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await expect(island(page)).not.toHaveAttribute("data-moving", /.*/);
  });

  test.describe("under reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("shows no droplet either", async ({ page }) => {
      await countDrops(page);
      await opened(page);
      await advance(page, 50);
      await expect(island(page)).toHaveAttribute("data-in", "");
      await expect(drop(page)).toBeHidden();
      expect(await shown(page)).toBe(0);
    });
  });
});

test.describe("when the scripts come late", () => {
  test("an island the 3 s failsafe already showed stays shown when they arrive, whole, with no droplet", async ({ page }) => {
    await countDrops(page);
    // Records each change of the island's visibility, in order, from before the first paint (a test's own variable).
    await page.addInitScript(() => {
      const seen: string[] = [];
      (window as unknown as { __visibility: string[] }).__visibility = seen;
      const watch = () => {
        const header = document.querySelector("header");
        const visibility = header && getComputedStyle(header).visibility;
        if (visibility && seen[seen.length - 1] !== visibility) seen.push(visibility);
        requestAnimationFrame(watch);
      };
      watch();
    });
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/_next/static/**/*.js", async (route) => {
      await held;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "commit" });
    await expect(island(page)).toHaveCSS("visibility", "hidden");
    // The failsafe shows the island at 3 s, with no script. Then the scripts arrive.
    await expect(island(page)).toHaveCSS("visibility", "visible", { timeout: 6000 });
    release();
    await expect(island(page)).toHaveAttribute("data-ready", "");
    await expect(island(page)).toHaveAttribute("data-in", "");
    await expect(island(page)).not.toHaveAttribute("data-moving", /.*/);
    // Give a hide that a late script might bring a few frames to show.
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    expect(await page.evaluate(() => (window as unknown as { __visibility: string[] }).__visibility)).toEqual(["hidden", "visible"]);
    expect(await shown(page)).toBe(0);
    await expect(drop(page)).toBeHidden();
  });
});

test.describe("after the loader", () => {
  test.use({ loader: "run" });

  test("is painted behind the cover while the film plays, and hides from the dive on, for the droplet", async ({ page }) => {
    await countDrops(page);
    await opened(page);
    await expect(page.locator("html")).toHaveAttribute("data-loader", "on");
    // The page's first and largest paint is the island's logo, under the opaque cover; no droplet yet.
    await expect(island(page)).toHaveCSS("visibility", "visible");
    await expect(page.locator("header img")).toBeVisible();
    expect(await shown(page)).toBe(0);

    // The film ends and the camera starts into the logo: the page starts to show, and the island stays hidden, so the window never shows it.
    for (let step = 0; step < 120 && (await page.locator("html").getAttribute("data-loader")) === "on"; step++) await advance(page, 100);
    await expect(page.locator("html")).toHaveAttribute("data-loader", "dive");
    await expect(island(page)).toHaveCSS("visibility", "hidden");
    expect(await shown(page)).toBe(0);

    // The page opens in the middle of the dive, which starts the hero; the island waits for the cover to go.
    for (let step = 0; step < 120 && (await page.locator("section#top").getAttribute("data-entrance")) === null; step++) await advance(page, 50);
    await expect(page.locator("html")).toHaveAttribute("data-loader", "dive");
    await expect(island(page)).toHaveCSS("visibility", "hidden");
    expect(await shown(page)).toBe(0);

    // The dive ends and the cover goes: the island is hidden, and the droplet is up, in one frame.
    for (let step = 0; step < 120 && (await page.locator("html").getAttribute("data-loader")) !== null; step++) await advance(page, 50);
    await expect(page.locator("html")).not.toHaveAttribute("data-loader", /.*/);
    await expect(island(page)).toHaveCSS("visibility", "hidden");
    await expect(drop(page)).toBeVisible();

    await advance(page, 900);
    await expect(island(page)).toHaveAttribute("data-in", "");
    await expect(island(page)).toHaveCSS("visibility", "visible");
    await advance(page, 1500);
    await expect(drop(page)).toBeHidden();
    expect(await shown(page)).toBe(1);
  });
});

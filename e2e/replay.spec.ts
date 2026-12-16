import { expect, test } from "@playwright/test";
import { entrances, placeHeading, recordEntrances, scrollByViewport, scrollGently, titleOpacity, whenSettled } from "./support";

// Entrances replay (DESIGN.md, Motion, Replay): each time a heading comes into view it plays, and
// once wholly out of view it is back at its hidden start state, so it never vanishes in sight.

const states = async (page: import("@playwright/test").Page, id: string) => (await entrances(page))[id] ?? [];
const runs = async (page: import("@playwright/test").Page, id: string) =>
  (await states(page, id)).filter((state) => state === "run").length;
/** Each step is a move of less than half a screen; waiting 300 ms keeps one from being taken for a jump. */
const settle = (page: import("@playwright/test").Page) => page.waitForTimeout(300);

test.describe("replay of the section headings", () => {
  test("plays each time a heading comes into view, scrolling down and scrolling up", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await expect.poll(() => states(page, "projects")).toEqual(["run", "done"]);

    // Down: Skills plays when its top reaches 88% of the viewport, not before.
    await placeHeading(page, "skills", "top", 0.95);
    await settle(page);
    expect(await titleOpacity(page, "skills")).toBe("0");
    expect(await runs(page, "skills")).toBe(0);
    await scrollGently(page, 0.12);
    await expect.poll(() => runs(page, "skills")).toBe(1);
    await expect.poll(async () => (await states(page, "skills")).at(-1)).toBe("done");

    // Wholly out of view above: back at its start state.
    await placeHeading(page, "skills", "bottom", -0.1);
    await expect.poll(() => states(page, "skills")).toEqual(["run", "done", "wait"]);
    expect(await titleOpacity(page, "skills")).toBe("0");
    await settle(page);

    // Up: it plays when its bottom reaches 12% of the viewport, not when its first sliver shows.
    await scrollGently(page, -0.15);
    await settle(page);
    expect(await runs(page, "skills")).toBe(1);
    expect(await titleOpacity(page, "skills")).toBe("0");
    await scrollGently(page, -0.1);
    await expect.poll(() => runs(page, "skills")).toBe(2);
    await expect.poll(async () => (await states(page, "skills")).at(-1)).toBe("done");
    expect(await titleOpacity(page, "skills")).toBe("1");
    await expect(page.locator("#skills [data-count]")).toHaveText("02");

    // Wholly out of view below, then down again: it plays a third time.
    await placeHeading(page, "skills", "top", 1.1);
    await expect.poll(async () => (await states(page, "skills")).at(-1)).toBe("wait");
    expect(await titleOpacity(page, "skills")).toBe("0");
    await settle(page);
    await scrollGently(page, 0.25);
    await expect.poll(() => runs(page, "skills")).toBe(3);
    await expect.poll(async () => (await states(page, "skills")).at(-1)).toBe("done");
  });

  test("returns a heading to its start state only once it is wholly out of view", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await expect.poll(() => states(page, "projects")).toEqual(["run", "done"]);
    await settle(page);

    // A sliver of Projects still in view at the top: it holds its final state.
    await placeHeading(page, "projects", "bottom", 0.04);
    await page.waitForTimeout(500);
    expect(await states(page, "projects")).toEqual(["run", "done"]);
    expect(await titleOpacity(page, "projects")).toBe("1");

    // The last of it leaves: back at its start state.
    await scrollGently(page, 0.08);
    await expect.poll(() => states(page, "projects")).toEqual(["run", "done", "wait"]);
    expect(await titleOpacity(page, "projects")).toBe("0");
  });

  test("never hides a heading that is in view, whichever way the page scrolls", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await expect.poll(() => states(page, "projects")).toEqual(["run", "done"]);
    // Watch every frame: a title that goes from showing to hidden while its heading is in the
    // viewport, and no entrance is playing, is a heading that vanished in sight.
    await page.evaluate(() => {
      const vanished: string[] = [];
      const before = new Map<Element, number>();
      Object.assign(window, { __vanished: vanished });
      const watch = () => {
        for (const host of document.querySelectorAll<HTMLElement>("[data-block-reveal]")) {
          const box = host.getBoundingClientRect();
          const inView = box.bottom > 0 && box.top < innerHeight;
          const opacity = Number(getComputedStyle(host.querySelector("h2")!).opacity);
          if (inView && before.get(host)! > 0 && opacity === 0 && host.dataset.entrance !== "run") {
            vanished.push(`${host.dataset.unit} at ${Math.round(scrollY)}`);
          }
          before.set(host, opacity);
        }
        requestAnimationFrame(watch);
      };
      watch();
    });
    for (const share of [0.3, 0.3, 0.3, 0.3, -0.3, -0.3, -0.3, -0.3, -0.3, 0.3]) {
      await scrollByViewport(page, share);
      await page.waitForTimeout(350);
    }
    expect(await page.evaluate(() => (window as unknown as { __vanished: string[] }).__vanished)).toEqual([]);
  });
});

test.describe("the header", () => {
  test("plays its entrance once, after the page opens, and never on scroll", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    for (const share of [0.5, 0.5, 1, 1, -1, -1, -1]) {
      await scrollByViewport(page, share);
      await page.waitForTimeout(350);
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(500);
    expect((await entrances(page)).header).toEqual(["run", "done"]);
    await expect(page.locator("header")).toHaveAttribute("data-entrance", "done");
    for (const part of await page.locator("header nav a").all()) {
      expect(await part.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    }
  });
});

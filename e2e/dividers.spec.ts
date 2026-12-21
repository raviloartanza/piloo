import type { Page } from "@playwright/test";
import { entrances, expect, recordEntrances, scrollGently, storeFx, test, whenSettled } from "./support";

// The ASCII dividers (DESIGN.md, Layout and Spacing; Effects, Entrance Choreography): one at the
// foot of the hero and one between Projects and Contacts. How long the print lasts is read from its
// timeline in `src/effects/ascii-divider.test.ts`, never sampled here.

const hero = ".hero .ascii-divider";
const between = "main > .ascii-divider";
const canvasOf = (selector: string) => `${selector} canvas`;
const states = async (page: Page) => (await entrances(page)).divider ?? [];
const opacity = (page: Page, selector: string) => page.locator(canvasOf(selector)).evaluate((e) => getComputedStyle(e).opacity);

/** Counts the glyphs each canvas is asked to draw, so a test can tell whether a divider is being redrawn. */
async function countDraws(page: Page) {
  await page.addInitScript(() => {
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (this: CanvasRenderingContext2D, ...args: Parameters<typeof fillText>) {
      const canvas = this.canvas as HTMLCanvasElement & { draws?: number };
      canvas.draws = (canvas.draws ?? 0) + 1;
      return fillText.apply(this, args);
    };
  });
}
const draws = (page: Page, selector: string) =>
  page.locator(canvasOf(selector)).evaluate((e) => (e as HTMLCanvasElement & { draws?: number }).draws ?? 0);

/** Scrolls, without animation, so that the top of the divider between the sections sits at `ratio` of the viewport. */
const placeBetween = (page: Page, ratio: number) =>
  page.evaluate(
    ([selector, at]) => {
      const box = document.querySelector(selector as string)!.getBoundingClientRect();
      scrollTo({ top: scrollY + box.top - innerHeight * (at as number), behavior: "instant" });
    },
    [between, ratio] as const,
  );
const settle = (page: Page) => page.waitForTimeout(300);

/** Waits until the draws of a canvas stop growing, which they do once its divider has left the screen. */
async function expectNoMoreDraws(page: Page, selector: string) {
  let before = -1;
  await expect
    .poll(async () => {
      const now = await draws(page, selector);
      const same = now === before;
      before = now;
      await page.waitForTimeout(350);
      return same;
    })
    .toBe(true);
}

test("puts a divider at the foot of the hero and one between Projects and Contacts, each 84 px tall across the page", async ({ page }) => {
  await page.goto("/");
  await whenSettled(page);
  const boxes = await page.evaluate(
    ([heroSelector, betweenSelector]) => {
      const box = (selector: string) => {
        const { x, y, width, height, bottom } = document.querySelector(selector)!.getBoundingClientRect();
        return { x, y: y + scrollY, width, height, bottom: bottom + scrollY };
      };
      const edge = (selector: string, side: "top" | "bottom") =>
        document.querySelector(selector)!.getBoundingClientRect()[side] + scrollY;
      return {
        page: document.body.getBoundingClientRect().width,
        hero: box(heroSelector),
        between: box(betweenSelector),
        heroEnd: edge("section#top", "bottom"),
        projectsEnd: edge("#projects", "bottom"),
        contactsStart: edge("#contacts", "top"),
      };
    },
    [hero, between],
  );
  for (const divider of [boxes.hero, boxes.between]) {
    expect(divider.height).toBe(84);
    expect(divider.x).toBe(0);
    expect(divider.width).toBe(boxes.page);
  }
  expect(boxes.hero.bottom).toBe(boxes.heroEnd);
  expect(boxes.between.y).toBeGreaterThanOrEqual(boxes.projectsEnd);
  expect(boxes.between.bottom).toBeLessThanOrEqual(boxes.contactsStart);
  // Nothing else stands between Projects and Contacts: the band is all of the gap but the sections' padding.
  expect(boxes.between.y).toBe(boxes.projectsEnd);
  expect(boxes.between.bottom).toBe(boxes.contactsStart);
});

test("hides both dividers from a screen reader and gives them no pointer events", async ({ page }) => {
  await page.goto("/");
  await whenSettled(page);
  for (const selector of [hero, between]) {
    const divider = page.locator(selector);
    await expect(divider).toHaveAttribute("aria-hidden", "true");
    await expect(divider).toHaveCSS("pointer-events", "none");
    // A pointer over the band lands on what is under it.
    const hit = await divider.evaluate((e) => {
      const { left, top, width, height } = e.getBoundingClientRect();
      return document.elementFromPoint(left + width / 2, Math.min(top + height / 2, innerHeight - 1))?.closest(".ascii-divider") !== null;
    });
    expect(hit, selector).toBe(false);
  }
});

test.describe("with FX off", () => {
  test.beforeEach(async ({ page }) => {
    await storeFx(page, "off");
  });

  test("draws each divider as one still frame, in the colours of DESIGN.md", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await placeBetween(page, 0.5);
    for (const selector of [hero, between]) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      const canvas = page.locator(canvasOf(selector));
      await expect.poll(() => canvas.evaluate((e) => (e as HTMLCanvasElement).toDataURL().length)).toBeGreaterThan(2000);
      const frame = await canvas.evaluate((e) => (e as HTMLCanvasElement).toDataURL());
      await page.waitForTimeout(700);
      expect(await canvas.evaluate((e) => (e as HTMLCanvasElement).toDataURL()), selector).toBe(frame);
      // Red on top, Red light under it, and Ink mute fading down: each at its own opacity, so a whole glyph pixel holds it exactly.
      const counts = await canvas.evaluate((e) => {
        const canvas = e as HTMLCanvasElement;
        const token = (name: string) => {
          const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
          probe.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
          probe.fillRect(0, 0, 1, 1);
          return [...probe.getImageData(0, 0, 1, 1).data];
        };
        const pixels = canvas.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, canvas.width, canvas.height).data;
        const count = (name: string, alpha: number) => {
          const [r, g, b] = token(name);
          let found = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            if (
              Math.abs(pixels[i + 3] - alpha * 255) <= 3 &&
              Math.abs(pixels[i] - r) <= 4 &&
              Math.abs(pixels[i + 1] - g) <= 4 &&
              Math.abs(pixels[i + 2] - b) <= 4
            ) {
              found++;
            }
          }
          return found;
        };
        return {
          red: count("--color-red", 0.95),
          redLight: count("--color-red-light", 0.7),
          inkMute: count("--color-ink-mute", 0.55) + count("--color-ink-mute", 0.32),
        };
      });
      expect(counts.red, `${selector} red`).toBeGreaterThan(5);
      expect(counts.redLight, `${selector} red light`).toBeGreaterThan(5);
      expect(counts.inkMute, `${selector} ink mute`).toBeGreaterThan(5);
    }
  });

  test("shows the printed band at once and plays no print", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    for (const selector of [hero, between]) expect(await opacity(page, selector)).toBe("1");
    expect(await states(page)).toEqual(["done"]);
  });
});

test.describe("with FX on", () => {
  test("redraws a divider only while it is on screen", async ({ page }) => {
    await countDraws(page);
    await page.goto("/");
    await whenSettled(page);
    await expect(page.locator("section#top")).toHaveAttribute("data-entrance", "done");

    // The hero's divider is on screen and rolls; the one between the sections has never been on screen and has drawn nothing.
    const first = await draws(page, hero);
    expect(first).toBeGreaterThan(0);
    await expect.poll(() => draws(page, hero)).toBeGreaterThan(first);
    expect(await draws(page, between)).toBe(0);

    // Scrolled to the other one, it rolls, and the hero's stops.
    await placeBetween(page, 0.5);
    await expectNoMoreDraws(page, hero);
    const second = await draws(page, between);
    expect(second).toBeGreaterThan(0);
    await expect.poll(() => draws(page, between)).toBeGreaterThan(second);

    // Back at the top, the one between the sections stops and the hero's rolls again.
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expectNoMoreDraws(page, between);
    const third = await draws(page, hero);
    await expect.poll(() => draws(page, hero)).toBeGreaterThan(third);
  });

  test("prints the divider between the sections each time it comes into view, and holds it hidden until then", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await expect(page.locator("section#top")).toHaveAttribute("data-entrance", "done");
    // The hero's divider is printed; the other one waits, drawn nowhere.
    expect(await opacity(page, hero)).toBe("1");
    expect(await opacity(page, between)).toBe("0");
    expect(await states(page)).toEqual([]);

    // Down: it prints when its top reaches 88% of the viewport, not before.
    await placeBetween(page, 0.95);
    await settle(page);
    expect(await states(page)).toEqual([]);
    expect(await opacity(page, between)).toBe("0");
    await scrollGently(page, 0.12);
    await expect.poll(() => states(page)).toEqual(["run", "done"]);
    expect(await opacity(page, between)).toBe("1");

    // Wholly out of view: back to its hidden start state.
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(() => states(page)).toEqual(["run", "done", "wait"]);
    expect(await opacity(page, between)).toBe("0");
    await settle(page);

    // And it prints again as it comes back.
    await placeBetween(page, 1.05);
    await settle(page);
    await scrollGently(page, 0.2);
    await expect.poll(() => states(page)).toEqual(["run", "done", "wait", "run", "done"]);
    expect(await opacity(page, between)).toBe("1");
  });

  test("prints the hero's divider with the hero, and again when the hero comes back", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await expect(page.locator("section#top")).toHaveAttribute("data-entrance", "done");
    expect(await opacity(page, hero)).toBe("1");

    // The hero goes wholly out of view: its divider waits hidden with the rest of it.
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(page.locator("section#top")).not.toHaveAttribute("data-entrance", /.*/);
    expect(await opacity(page, hero)).toBe("0");

    // Back to it, in small steps: it plays again with the rest of the hero.
    await settle(page);
    await page.evaluate(() => scrollTo({ top: innerHeight * 1.2, behavior: "instant" }));
    await settle(page);
    await scrollGently(page, -0.5);
    await expect(page.locator("section#top")).toHaveAttribute("data-entrance", "done");
    expect(await opacity(page, hero)).toBe("1");
  });
});

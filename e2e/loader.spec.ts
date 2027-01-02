import sharp from "sharp";
import type { Page } from "@playwright/test";
import { expect, ownLongestTask, storeFx, test } from "./support";
import { layoutFor } from "../src/effects/loader-film.ts";
import { LOADER_KEY } from "../src/effects/pre-paint.ts";

// The loader's film and the dive run on a fake clock that stands still until the test moves it, so
// every moment of them is exact: no test samples frames or waits on the wall clock (`CLAUDE.md`,
// Timing in tests).
test.use({ loader: "run" });

const loader = (page: Page) => page.locator(".loader");
const canvas = (page: Page) => page.locator(".loader canvas");
const html = (page: Page) => page.locator("html");

/**
 * Opens the page on a clock held at one second, and waits until the film has been built and sized.
 * Playwright's fake clock leaves the browser with no paint timing, and the background starts after
 * the first contentful paint: the page does not wait for a paint a browser does not report, so the
 * scene settles (these tests have no WebGL) and the dive is not held for it. With `scene: "never"` the
 * browser keeps its paint timing, and under the fake clock the first paint is never reported: the
 * scene starts and never draws.
 */
async function begin(page: Page, { scene = "settles", path = "/" }: { scene?: "settles" | "never"; path?: string } = {}) {
  if (scene === "settles") {
    await page.addInitScript(() => {
      const types = PerformanceObserver.supportedEntryTypes.filter((type) => type !== "paint");
      Object.defineProperty(PerformanceObserver, "supportedEntryTypes", { value: types });
    });
  }
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto(path);
  // A canvas that is not sized yet is the browser's default of 300 pixels wide.
  await expect.poll(() => canvas(page).evaluate((element) => (element as HTMLCanvasElement).width)).not.toBe(300);
}

const advance = (page: Page, seconds: number) => page.clock.runFor(Math.round(seconds * 1000));

const phase = (page: Page) => html(page).getAttribute("data-loader");
const pageIsOpen = async (page: Page) => {
  await expect(html(page)).not.toHaveAttribute("data-loader", /.*/);
  await expect(loader(page)).toBeHidden();
};
/** The film plays, and the page is shut behind it. */
const filmPlays = (page: Page) => expect(html(page)).toHaveAttribute("data-loader", "on");
/** The camera is on its way through the logo. */
const diveRuns = async (page: Page) => {
  await expect(html(page)).toHaveAttribute("data-loader", "dive");
  await expect(loader(page)).toBeVisible();
};
const seen = (page: Page) => page.evaluate((key) => sessionStorage.getItem(key), LOADER_KEY);
const heroEntrance = (page: Page) => page.locator("section#top").getAttribute("data-entrance");

/** Moves the clock `step` ms at a time until `done` holds, and says how many seconds that took. */
async function runUntil(page: Page, done: () => Promise<boolean>, step = 20, limit = 15_000) {
  for (let moved = 0; moved <= limit; moved += step) {
    if (await done()) return moved / 1000;
    await page.clock.runFor(step);
  }
  throw new Error(`still waiting after ${limit} ms of the page's clock`);
}
const untilOpen = (page: Page, step = 50) => runUntil(page, async () => (await phase(page)) === null, step);

/** Plays the film and the dive to their end. */
async function playThrough(page: Page) {
  await advance(page, 3);
  await untilOpen(page);
  await pageIsOpen(page);
}

/** The loader's canvas as drawn, as raw pixels with their alpha. */
async function drawn(page: Page) {
  const url = await canvas(page).evaluate((element) => (element as HTMLCanvasElement).toDataURL("image/png"));
  const { data, info } = await sharp(Buffer.from(url.split(",")[1], "base64")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

type Color = readonly [number, number, number];
const WHITE: Color = [235, 231, 223];
const BLACK: Color = [18, 14, 12];
const near = (a: Color, b: Color, tolerance: number) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < tolerance;

/** The pixels of the loader's canvas as drawn, and the layout the page used for it. */
async function pixels(page: Page) {
  const { viewport, dpr } = await page.evaluate(() => {
    const { clientWidth: width, clientHeight: height } = document.querySelector(".loader")!;
    return { viewport: { width, height }, dpr: devicePixelRatio };
  });
  const layout = layoutFor(viewport.width, viewport.height, dpr);
  const { data, width, height } = await drawn(page);
  // The canvas has the screen's size in device pixels, and its box has that many device pixels, so nothing is resampled.
  expect(width).toBe(layout.Wd);
  expect(height).toBe(layout.Hd);
  const box = await canvas(page).evaluate((element) => {
    const { left, top, width: w, height: h } = element.getBoundingClientRect();
    return { left, top, width: w, height: h };
  });
  expect(box.left).toBe(0);
  expect(box.top).toBe(0);
  expect(box.width * dpr).toBeCloseTo(layout.Wd, 1);
  expect(box.height * dpr).toBeCloseTo(layout.Hd, 1);
  const at = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    return [data[i], data[i + 1], data[i + 2]] as const;
  };
  return { layout, at, width, height };
}

type Pixels = Awaited<ReturnType<typeof pixels>>;
const white = ({ at }: Pixels, x: number, y: number) => near(at(x, y), WHITE, 6);
/** The runs of `true` in a line of pixels, as `[start, end)`. */
function runs(line: boolean[]) {
  const found: [number, number][] = [];
  line.forEach((on, i) => {
    if (on && !line[i - 1]) found.push([i, i + 1]);
    else if (on) found[found.length - 1][1] = i + 1;
  });
  return found;
}
const rowOf = (frame: Pixels, y: number) => runs(Array.from({ length: frame.width }, (_, x) => white(frame, x, y)));
const columnOf = (frame: Pixels, x: number) => runs(Array.from({ length: frame.height }, (_, y) => white(frame, x, y)));

/** Replaces GSAP's no-preference query with one the test turns, so a setup is cleaned up and run again. */
async function breakableSetup(page: Page) {
  await page.addInitScript(() => {
    const calm = "(prefers-reduced-motion: no-preference)";
    const real = window.matchMedia.bind(window);
    const forced: { calm: boolean | null; onChange: (() => void) | null } = { calm: null, onChange: null };
    Object.assign(window, { forced });
    window.matchMedia = (query: string) => {
      const list = real(query);
      if (query !== calm) return list;
      return new Proxy(list, {
        get(target, key) {
          if (key === "matches" && forced.calm !== null) return forced.calm;
          const value = Reflect.get(target, key, target);
          if ((key === "addListener" || key === "addEventListener") && typeof value === "function") {
            return (...args: unknown[]) => {
              forced.onChange = args.find((argument) => typeof argument === "function") as () => void;
              return value.apply(target, args);
            };
          }
          return typeof value === "function" ? value.bind(target) : value;
        },
      });
    };
  });
  return (calm: boolean | null) =>
    page.evaluate((value) => {
      const forced = (window as unknown as { forced: { calm: boolean | null; onChange: () => void } }).forced;
      forced.calm = value;
      forced.onChange();
    }, calm);
}

const uncaughtError = (page: Page) =>
  page.evaluate(() =>
    window.dispatchEvent(new ErrorEvent("error", { filename: `${location.origin}/_next/static/chunks/app.js`, message: "boom" })),
  );

test.describe("the film and the dive", () => {
  test("play on a first load: 3 s of film, then 1 s of dive, which opens the page in its middle", async ({ page }) => {
    await begin(page);
    await expect(loader(page)).toBeVisible();
    await advance(page, 2.9);
    await filmPlays(page);
    await expect(page.locator("header")).toHaveJSProperty("inert", true);
    await advance(page, 0.2);
    await diveRuns(page);
    expect(await heroEntrance(page)).toBeNull();

    // The hero starts in the middle of the dive, the page still behind the cover.
    const opened = 3.1 + (await runUntil(page, async () => (await heroEntrance(page)) !== null));
    expect(opened).toBeGreaterThan(3.45);
    expect(opened).toBeLessThan(3.85);
    await diveRuns(page);
    await expect(page.locator("header")).toHaveJSProperty("inert", true);
    // The island waits, hidden, until the cover is gone.
    await expect(page.locator(".island")).toHaveCSS("visibility", "hidden");

    const uncovered = opened + (await untilOpen(page, 20));
    expect(uncovered).toBeGreaterThan(3.95);
    expect(uncovered).toBeLessThan(4.15);
    await pageIsOpen(page);
    expect(await seen(page)).toBe("seen");
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });

  test("show no word, no counter, and no wordmark: the cover holds a canvas and a hidden progress bar", async ({ page }) => {
    await begin(page);
    await advance(page, 1.5);
    await expect(loader(page)).toHaveText("");
    await expect(canvas(page)).toHaveAttribute("aria-hidden", "true");
    await expect(loader(page).locator("button, a, input, [tabindex]")).toHaveCount(0);
    await expect(loader(page).locator(":scope > *")).toHaveCount(2);
  });

  test("report the film's progress to a screen reader, in steps of 5, up to 100", async ({ page }) => {
    await begin(page);
    const named = page.getByRole("progressbar", { name: "Loading Piloo" });
    await expect(named).toHaveAttribute("aria-valuemin", "0");
    await expect(named).toHaveAttribute("aria-valuemax", "100");
    // Once the film ends the cover goes, and with it the bar from the accessibility tree: read the element itself.
    const bar = page.locator("[data-loader-progress]");
    const values: number[] = [];
    for (let step = 0; step < 6; step++) {
      await advance(page, 0.5);
      values.push(Number(await bar.getAttribute("aria-valuenow")));
    }
    expect(values.at(-1)).toBe(100);
    for (const [index, value] of values.entries()) {
      expect(value % 5).toBe(0);
      if (index > 0) expect(value).toBeGreaterThanOrEqual(values[index - 1]);
    }
    // 1.5 s into 3 s is half.
    expect(values[2]).toBeGreaterThanOrEqual(45);
    expect(values[2]).toBeLessThanOrEqual(55);
  });

  test("hold the page behind them inert and still: nothing to focus, no scroll, and no key or click opens it", async ({ page }) => {
    await begin(page);
    for (const moment of [1.5, 2]) {
      await advance(page, moment === 1.5 ? 1.5 : 1.7);
      if (moment === 2) await diveRuns(page);
      await expect(page.locator("header")).toHaveJSProperty("inert", true);
      await expect(page.locator("main")).toHaveJSProperty("inert", true);
      await expect(html(page)).toHaveCSS("overflow", "hidden");
      await page.mouse.move(100, 100);
      await page.mouse.wheel(0, 900);
      await page.keyboard.press("PageDown");
      await page.keyboard.press("End");
      await page.keyboard.press("Enter");
      await loader(page).click({ position: { x: 5, y: 5 } });
      expect(await page.evaluate(() => scrollY)).toBe(0);
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest("header, main, .skip-link"))).toBe(false);
      expect(await phase(page)).toBe(moment === 1.5 ? "on" : "dive");
    }
  });

  test("let the page scroll again, and play its entrances, once they are over", async ({ page }) => {
    await begin(page);
    await playThrough(page);
    await expect(page.locator("main")).not.toHaveJSProperty("inert", true);
    await expect(html(page)).not.toHaveCSS("overflow", "hidden");
    await advance(page, 4);
    // The island has measured itself by then, and the hero, in view, has played; Projects waits below the fold.
    await expect(page.locator("header")).toHaveAttribute("data-in", "");
    await expect(page.locator("section#top")).toHaveAttribute("data-entrance", "done");
    expect(await page.locator(".hero-name").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  });

  test("dive into the section of a page opened at an anchor, and show it whole", async ({ page }) => {
    await begin(page, { path: "/#contacts" });
    await advance(page, 1);
    await filmPlays(page);
    // The browser's own scroll to the anchor can stop short of it (it may run before the page has
    // its final layout), so the test leaves the page short of it, behind the cover.
    await page.evaluate(() => scrollBy({ top: -160, behavior: "instant" }));
    await advance(page, 2.1);
    await diveRuns(page);
    // The section is in its place from the dive's first frame.
    const section = page.locator("section#contacts");
    const inPlace = () =>
      section.evaluate(
        (element) =>
          Math.abs(element.getBoundingClientRect().top) < 2 || scrollY + innerHeight >= document.documentElement.scrollHeight - 2,
      );
    expect(await inPlace(), "the section is at the window's top, or the page's end is").toBe(true);
    await untilOpen(page);
    await pageIsOpen(page);
    expect(await inPlace()).toBe(true);
    await advance(page, 3);
    expect(await page.locator("#contacts-title").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  });

  test("start over, with the page still shut, when the setup is cleaned up and runs again", async ({ page }) => {
    // React's Strict Mode runs a setup, its cleanup, and the setup again in development, and the
    // production build never does. GSAP does the same when a media query of its context changes, so
    // the test makes the no-preference query go false and true again.
    const change = await breakableSetup(page);
    await begin(page);
    const bar = page.locator("[data-loader-progress]");
    for (const moment of [2, 3.3]) {
      await advance(page, moment);
      expect(await phase(page)).toBe(moment === 2 ? "on" : "dive");
      // The cleanup runs. It is not the end of the film, so the page does not open.
      await change(false);
      await filmPlays(page);
      await expect(html(page)).not.toHaveAttribute("data-motion", "off");
      // GSAP lets a few milliseconds pass between two changes.
      await advance(page, 0.1);
      // The setup runs again: the film is back at its first frame, and the page is still shut behind it.
      await change(null);
      await expect(bar).toHaveAttribute("aria-valuenow", "0");
      await expect(loader(page)).toBeVisible();
      await expect(page.locator("header")).toHaveJSProperty("inert", true);
      expect(await seen(page)).toBeNull();
    }
    await playThrough(page);
    expect(await seen(page)).toBe("seen");
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });

  for (const moment of [1, 3.3]) {
    test(`follow a window resized ${moment < 3 ? "during the film" : "during the dive"}, and still open the page`, async ({ page }) => {
      await begin(page);
      await advance(page, moment);
      const { width, height } = page.viewportSize()!;
      await page.setViewportSize({ width: height, height: width });
      await advance(page, 0.1);
      const size = await page.evaluate(() => {
        const cover = document.querySelector(".loader")!;
        const element = cover.querySelector("canvas")!;
        return { canvas: [element.width, element.height], cover: [cover.clientWidth, cover.clientHeight], dpr: Math.min(devicePixelRatio, 2) };
      });
      expect(size.canvas).toEqual(size.cover.map((length) => Math.round(length * size.dpr)));
      await advance(page, 5);
      await pageIsOpen(page);
      expect(await seen(page)).toBe("seen");
    });
  }

  test("wait for the fonts with the finished logo on the screen, the camera still pushing in, and then dive", async ({ page }) => {
    await page.addInitScript(() => {
      const hold = { on: true, release: () => {} };
      const held = new Promise<void>((resolve) => (hold.release = resolve));
      Object.assign(window, { hold });
      const load = document.fonts.load.bind(document.fonts);
      document.fonts.load = (font: string, text?: string) => (hold.on ? held.then(() => load(font, text)) : load(font, text));
    });
    await begin(page);
    const widthOfLogo = async () => {
      const frame = await pixels(page);
      const found = rowOf(frame, Math.round(frame.layout.cy - 0.5 * frame.layout.C));
      return found.at(-1)![1] - found[0][0];
    };
    await advance(page, 3.2);
    await filmPlays(page);
    const first = await widthOfLogo();
    await advance(page, 4);
    await filmPlays(page);
    await expect(loader(page)).toBeVisible();
    expect(await widthOfLogo()).toBeGreaterThan(first);
    await page.evaluate(() => (window as unknown as { hold: { release: () => void } }).hold.release());
    await advance(page, 0.1);
    await diveRuns(page);
    await untilOpen(page);
    await pageIsOpen(page);
  });

  test("wait at most 3 s after the film for a background scene that never draws, then dive over the empty background", async ({ page }) => {
    await begin(page, { scene: "never" });
    await advance(page, 3 + 2.7);
    await filmPlays(page);
    const waited = await runUntil(page, async () => (await phase(page)) === "dive", 20, 2000);
    // 3 + 2.7 + waited is the film's end plus 3 s, give or take the film's own start.
    expect(3 + 2.7 + waited).toBeGreaterThan(3 + 3 - 0.05);
    expect(3 + 2.7 + waited).toBeLessThan(3 + 3 + 0.35);
    await untilOpen(page);
    await pageIsOpen(page);
  });
});

test.describe("tab sessions", () => {
  test("skip the film on a second load in the same tab, and play it again in a new tab", async ({ page, context }) => {
    await begin(page);
    await playThrough(page);

    await page.reload();
    await expect(html(page)).toHaveAttribute("data-motion", "on");
    await pageIsOpen(page);

    const other = await context.newPage();
    await other.goto("/");
    await expect(other.locator("html")).toHaveAttribute("data-loader", "on");
    await expect(other.locator(".loader")).toBeVisible();
  });

  test("play the film for a stored value that is not `seen`", async ({ page }) => {
    await page.addInitScript((key) => sessionStorage.setItem(key, "true"), LOADER_KEY);
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-loader", "on");
    await expect(loader(page)).toBeVisible();
  });
});

test.describe("with no loader due", () => {
  test("shows none with FX off, and every final state at once", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-motion", "off");
    await pageIsOpen(page);
    await expect(page.locator("#projects-title")).toBeVisible();
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });

  test.describe("under reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("shows none, and the page is open", async ({ page }) => {
      await page.goto("/");
      await expect(html(page)).toHaveAttribute("data-motion", "off");
      await pageIsOpen(page);
      await expect(page.locator("#projects-title")).toBeVisible();
    });
  });

  test.describe("with scripts off", () => {
    test.use({ javaScriptEnabled: false });

    test("shows none, and every section", async ({ page }) => {
      await page.goto("/");
      await expect(loader(page)).toBeHidden();
      await expect(page.locator("#projects-title")).toBeVisible();
    });
  });

  for (const moment of [1.5, 3.3]) {
    test(`opens the page at once when the reduced-motion preference comes on ${moment < 3 ? "during the film" : "during the dive"}`, async ({ page }) => {
      await begin(page);
      await advance(page, moment);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await pageIsOpen(page);
      await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
    });
  }
});

test.describe("when something goes wrong", () => {
  for (const moment of [1.5, 3.3]) {
    test(`opens the page on an uncaught error in the page's own code ${moment < 3 ? "during the film" : "during the dive"}`, async ({ page }) => {
      await begin(page);
      await advance(page, moment);
      await uncaughtError(page);
      await pageIsOpen(page);
      await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
      // The film was not seen to its end: the next load plays it again.
      expect(await seen(page)).toBeNull();
    });
  }

  test("opens the page when a frame cannot be drawn", async ({ page }) => {
    await page.addInitScript(() => {
      const broken = { on: false };
      Object.assign(window, { broken });
      const fill = CanvasRenderingContext2D.prototype.fill as (this: CanvasRenderingContext2D, ...args: unknown[]) => void;
      CanvasRenderingContext2D.prototype.fill = function (this: CanvasRenderingContext2D, ...args: unknown[]) {
        if (broken.on) throw new Error("this frame cannot be drawn");
        return fill.apply(this, args);
      } as typeof CanvasRenderingContext2D.prototype.fill;
    });
    await begin(page);
    await advance(page, 1);
    await page.evaluate(() => ((window as unknown as { broken: { on: boolean } }).broken.on = true));
    await advance(page, 0.1);
    await pageIsOpen(page);
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
    expect(await seen(page)).toBeNull();
  });

  test("opens the page after 20 s whatever the film does", async ({ page }) => {
    await begin(page);
    await advance(page, 1);
    // One jump of 20 s: timers fire once and the film's ticker takes one short step, so the film is far from its end.
    await page.clock.fastForward(20_000);
    await pageIsOpen(page);
    expect(await seen(page)).toBeNull();
  });

  test.describe("when the script never starts", () => {
    test("hides the cover after 20 s by the stylesheet alone", async ({ page }) => {
      // Every script of the page waits forever: no error, no engine.
      await page.route(/\/_next\/static\/.*\.js/, () => {});
      await page.goto("/", { waitUntil: "commit" });
      await expect(html(page)).toHaveAttribute("data-loader", "on");
      await expect(loader(page)).toBeVisible();
      await expect(loader(page)).toHaveCSS("animation-name", "loader-fallback");
      await expect(loader(page)).toHaveCSS("animation-delay", "20s");
      // Move the animation to 20.3 s instead of waiting for it.
      await page.evaluate(() => {
        for (const animation of document.getAnimations()) {
          if ((animation as CSSAnimation).animationName === "loader-fallback") animation.currentTime = 20_300;
        }
      });
      await expect(loader(page)).toBeHidden();
    });

    test("has no such rule once the script runs", async ({ page }) => {
      await begin(page);
      await expect(html(page)).toHaveAttribute("data-engine", "");
      await expect(loader(page)).toHaveCSS("animation-name", "none");
    });
  });
});

for (const scale of [1, 1.25, 1.5, 2]) {
  test.describe(`at a display scaling of ${scale * 100}%`, () => {
    test.use({ deviceScaleFactor: scale });

    test("holds the finished logo, on whole pixels and with no seam between its pieces", async ({ page }) => {
      await begin(page);
      // The camera has barely begun to push in: the cells are the layout's, within a pixel.
      await advance(page, 2.4);
      const frame = await pixels(page);
      const { C, cx, cy, dpr } = frame.layout;
      // Sizes are the logo's cell within the push so far (under 1%) and the rounding of a line.
      const cells = (count: number, length: number) => {
        expect(length).toBeGreaterThanOrEqual(count * C - 1);
        expect(length).toBeLessThanOrEqual(count * C * 1.012 + 2);
      };
      const y = (row: number) => Math.round(cy + (row - 2) * C);
      const x = (column: number) => Math.round(cx + (column - 2) * C);

      // The two sides of the hole, then the foot: each run is one solid piece.
      const beside = rowOf(frame, y(1.5));
      expect(beside).toHaveLength(2);
      for (const [from, to] of beside) cells(1, to - from);
      expect(Math.abs((beside[0][0] + beside[1][1]) / 2 - cx)).toBeLessThanOrEqual(1);
      cells(4, beside[1][1] - beside[0][0]);
      expect(rowOf(frame, y(3.5))).toHaveLength(1);
      // The top bar is three pieces and the middle bar two: one run each, with no seam.
      expect(rowOf(frame, y(0.5))).toHaveLength(1);
      expect(rowOf(frame, y(0.5))[0][0]).toBe(beside[0][1]);
      expect(columnOf(frame, x(2.5))).toHaveLength(2);
      // Down the left side: the square beside the hole, then the triangle and the foot as one.
      expect(columnOf(frame, x(0.5))).toHaveLength(2);
      expect(columnOf(frame, x(3.5))).toHaveLength(1);
      // Everything is White or Black but the two 45 degree cuts: no other edge is blended into the Black.
      let blended = 0;
      for (let row = 0; row < frame.height; row++) {
        for (let column = 0; column < frame.width; column++) {
          const color = frame.at(column, row);
          if (!near(color, WHITE, 6) && !near(color, BLACK, 6)) blended++;
        }
      }
      expect(blended, "pixels that are neither White nor Black").toBeLessThan(6 * C);
      expect(dpr).toBe(Math.min(scale, 2));
    });
  });
}

test.describe("in real time", () => {
  test("leaves no task of the page's own longer than 50 ms while the film moves and through the dive", async ({ page, browser }) => {
    await page.goto("/");
    const bar = page.locator("[data-loader-progress]");
    await expect.poll(async () => Number(await bar.getAttribute("aria-valuenow")), { timeout: 20_000, intervals: [50] }).toBeGreaterThanOrEqual(5);
    await browser.startTracing(page, { categories: ["devtools.timeline"] });
    await expect(html(page)).not.toHaveAttribute("data-loader", /.*/, { timeout: 20_000 });
    const longest = ownLongestTask(await browser.stopTracing());
    expect(longest).toBeLessThanOrEqual(50);
  });
});

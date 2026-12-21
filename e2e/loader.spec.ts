import sharp from "sharp";
import type { Page } from "@playwright/test";
import { expect, ownLongestTask, storeFx, test } from "./support";
import { layoutFor } from "../src/effects/loader-layout.ts";
import { LOADER_KEY } from "../src/effects/pre-paint.ts";

// The loader's film runs on a fake clock that stands still until the test moves it, so every moment
// of it is exact: no test samples frames or waits on the wall clock (`CLAUDE.md`, Timing in tests).
test.use({ loader: "run" });

const loader = (page: Page) => page.locator(".loader");
const canvas = (page: Page) => page.locator(".loader canvas");

/**
 * Opens the page on a clock held at one second, and waits until the film has been built and sized.
 * Playwright's fake clock leaves the browser with no paint timing, and the background starts after
 * the first contentful paint: the page does not wait for a paint a browser does not report, so the
 * scene settles (these tests have no WebGL) and the rift is not held for it. With `scene: "never"` the
 * browser keeps its paint timing, and under the fake clock the first paint is never reported: the
 * scene starts and never draws.
 */
async function begin(page: Page, { scene = "settles" }: { scene?: "settles" | "never" } = {}) {
  if (scene === "settles") {
    await page.addInitScript(() => {
      const types = PerformanceObserver.supportedEntryTypes.filter((type) => type !== "paint");
      Object.defineProperty(PerformanceObserver, "supportedEntryTypes", { value: types });
    });
  }
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  // A canvas that is not sized yet is the browser's default of 300 pixels wide.
  await expect.poll(() => canvas(page).evaluate((element) => (element as HTMLCanvasElement).width)).not.toBe(300);
}

const advance = (page: Page, seconds: number) => page.clock.runFor(Math.round(seconds * 1000));

const rift = (page: Page) => page.locator("canvas.rift");

const pageIsOpen = async (page: Page) => {
  await expect(page.locator("html")).not.toHaveAttribute("data-loader", /.*/);
  await expect(loader(page)).toBeHidden();
  await expect(rift(page)).toHaveCount(0);
};
/** The film plays, and the page is shut behind it. */
const pageIsClosed = (page: Page) => expect(page.locator("html")).toHaveAttribute("data-loader", "on");
/** The rift runs, or the beat after it passes, and the page is still shut. */
const riftRuns = async (page: Page) => {
  await expect(page.locator("html")).toHaveAttribute("data-loader", "rift");
  await expect(loader(page)).toBeHidden();
};
const seen = (page: Page) => page.evaluate((key) => sessionStorage.getItem(key), LOADER_KEY);
const phase = (page: Page) => page.locator("html").getAttribute("data-loader");

/** Moves the clock `step` ms at a time until `done` holds, and says how many seconds that took. */
async function runUntil(page: Page, done: () => Promise<boolean>, step = 20, limit = 15_000) {
  for (let moved = 0; moved <= limit; moved += step) {
    if (await done()) return moved / 1000;
    await page.clock.runFor(step);
  }
  throw new Error(`still waiting after ${limit} ms of the page's clock`);
}
const untilOpen = (page: Page, step = 20) => runUntil(page, async () => (await phase(page)) === null, step);

/** Plays the film to its end, and goes on until the page is open: the rift and the beat after it. */
async function playThrough(page: Page) {
  await advance(page, 7.8);
  await untilOpen(page, 50);
  await pageIsOpen(page);
}

/** The pixels of a canvas as drawn, with their alpha. */
async function pixelsOf(page: Page, selector: string) {
  const url = await page.locator(selector).evaluate((element) => (element as HTMLCanvasElement).toDataURL("image/png"));
  const { data, info } = await sharp(Buffer.from(url.split(",")[1], "base64")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** The loader's canvas as a PNG, as drawn. */
async function pngOf(page: Page) {
  const url = await canvas(page).evaluate((element) => (element as HTMLCanvasElement).toDataURL("image/png"));
  return Buffer.from(url.split(",")[1], "base64");
}

test.describe("the film", () => {
  test("plays on a first load, and the page opens by itself once the rift and the beat after it are over", async ({ page }) => {
    await begin(page);
    await expect(loader(page)).toBeVisible();
    await advance(page, 4);
    await pageIsClosed(page);
    await advance(page, 3.6);
    await pageIsClosed(page);
    // The film is 7.8 s long, from its first frame; the rift takes the cover's place at once.
    await advance(page, 0.5);
    await riftRuns(page);
    await expect(rift(page)).toBeVisible();
    await expect(page.locator("header")).toHaveJSProperty("inert", true);
    // 3.7 to 4.4 s of rift and 0.2 s of beat after it: open between 11.7 and 12.4 s into the film.
    const opened = 8.1 + (await untilOpen(page));
    expect(opened).toBeGreaterThan(7.8 + 3.7 + 0.2 - 0.05);
    expect(opened).toBeLessThan(7.8 + 4.4 + 0.2 + 0.1);
    await pageIsOpen(page);
    expect(await seen(page)).toBe("seen");
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });

  test("shows no word, no counter, and no wordmark: the cover holds a canvas and a hidden progress bar", async ({ page }) => {
    await begin(page);
    await advance(page, 3);
    await expect(loader(page)).toHaveText("");
    await expect(canvas(page)).toHaveAttribute("aria-hidden", "true");
    await expect(loader(page).locator("button, a, input, [tabindex]")).toHaveCount(0);
    // Nothing else: the cover is the canvas and the bar.
    await expect(loader(page).locator(":scope > *")).toHaveCount(2);
  });

  test("reports its progress to a screen reader, in steps of 5, up to 100", async ({ page }) => {
    await begin(page);
    await expect(page.getByRole("progressbar", { name: "Loading Piloo" })).toHaveAttribute("aria-valuemin", "0");
    await expect(page.getByRole("progressbar", { name: "Loading Piloo" })).toHaveAttribute("aria-valuemax", "100");
    // Once the film ends the cover goes, and with it the bar from the accessibility tree: read the element itself.
    const bar = page.locator("[data-loader-progress]");
    const values: number[] = [];
    for (let second = 0; second < 8; second++) {
      await advance(page, 1);
      values.push(Number(await bar.getAttribute("aria-valuenow")));
    }
    expect(values[values.length - 1]).toBe(100);
    for (const [index, value] of values.entries()) {
      expect(value % 5).toBe(0);
      if (index > 0) expect(value).toBeGreaterThanOrEqual(values[index - 1]);
    }
    // 3 s into 7.8 s is about 38%.
    expect(values[2]).toBeGreaterThan(30);
    expect(values[2]).toBeLessThan(45);
  });

  test("holds the page behind it inert and still: nothing to focus, no scroll, no entrance", async ({ page }) => {
    await begin(page);
    await advance(page, 3);
    await expect(page.locator("header")).toHaveJSProperty("inert", true);
    await expect(page.locator("main")).toHaveJSProperty("inert", true);
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    await page.mouse.move(100, 100);
    await page.mouse.wheel(0, 900);
    await page.keyboard.press("PageDown");
    await page.keyboard.press("End");
    await advance(page, 0.5);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("header, main, .skip-link"))).toBe(false);
    // The headings wait too: nothing of them shows until the page opens.
    expect(await page.locator("#projects-title").evaluate((e) => getComputedStyle(e).opacity)).toBe("0");
  });

  test("lets the page scroll again, and plays its entrances, once it has opened", async ({ page }) => {
    await begin(page);
    await playThrough(page);
    await expect(page.locator("main")).not.toHaveJSProperty("inert", true);
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    await advance(page, 4);
    // The island has measured itself by then, and the hero, in view, has played; Projects waits below the fold.
    await expect(page.locator("header")).toHaveAttribute("data-ready", "");
    await expect(page.locator("section#top")).toHaveAttribute("data-entrance", "done");
    expect(await page.locator(".hero-name").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  });

  test("ends on empty Black, in the Black of DESIGN.md", async ({ page }) => {
    await begin(page);
    await advance(page, 7.6);
    const { data, info } = await sharp(await pngOf(page)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let other = 0;
    for (let i = 0; i < info.width * info.height; i++) {
      const at = i * 4;
      if (data[at] !== 0x12 || data[at + 1] !== 0x0e || data[at + 2] !== 0x0c) other++;
    }
    expect(other, "pixels that are not Black").toBe(0);
  });

  test("opens for no key and no click: only the end of the film opens the page", async ({ page }) => {
    await begin(page);
    await advance(page, 5);
    await page.keyboard.press("Enter");
    await loader(page).click({ position: { x: 5, y: 5 } });
    await advance(page, 0.5);
    await pageIsClosed(page);
  });

  test("starts over, with the page still shut, when its setup is cleaned up and runs again", async ({ page }) => {
    // React's Strict Mode runs a setup, its cleanup, and the setup again in development, and the
    // production build never does. GSAP runs a setup's cleanup and the setup again when a media
    // query of its context changes, so the test makes the no-preference query go false and true
    // again, through the one `matchMedia` call GSAP reads it with.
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
                const listener = args.find((argument) => typeof argument === "function");
                forced.onChange = listener as () => void;
                return value.apply(target, args);
              };
            }
            return typeof value === "function" ? value.bind(target) : value;
          },
        });
      };
    });
    const change = (calm: boolean | null) =>
      page.evaluate((value) => {
        const forced = (window as unknown as { forced: { calm: boolean | null; onChange: () => void } }).forced;
        forced.calm = value;
        forced.onChange();
      }, calm);

    await begin(page);
    await advance(page, 3);
    const bar = page.locator("[data-loader-progress]");
    expect(Number(await bar.getAttribute("aria-valuenow"))).toBeGreaterThan(30);

    // The cleanup runs. It is not the end of the film, so the page does not open.
    await change(false);
    await pageIsClosed(page);
    await expect(page.locator("html")).not.toHaveAttribute("data-motion", "off");
    // GSAP lets a few milliseconds pass between two changes.
    await advance(page, 0.1);

    // The setup runs again: the film is back at its first frame, and the page is still shut behind it.
    await change(null);
    await expect(bar).toHaveAttribute("aria-valuenow", "0");
    await pageIsClosed(page);
    await expect(loader(page)).toBeVisible();
    await expect(page.locator("header")).toHaveJSProperty("inert", true);
    expect(await seen(page)).toBeNull();

    // It plays through again: the rift takes the cover's place 7.8 s after the restart, not before.
    await advance(page, 7.5);
    await pageIsClosed(page);
    await advance(page, 0.5);
    await riftRuns(page);
    await untilOpen(page, 50);
    await pageIsOpen(page);
    expect(await seen(page)).toBe("seen");
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });
});

test.describe("tab sessions", () => {
  test("skips the film on a second load in the same tab, and plays it again in a new tab", async ({ page, context }) => {
    await begin(page);
    await playThrough(page);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await pageIsOpen(page);

    const other = await context.newPage();
    await other.goto("/");
    await expect(other.locator("html")).toHaveAttribute("data-loader", "on");
    await expect(other.locator(".loader")).toBeVisible();
  });

  test("plays the film for a stored value that is not `seen`", async ({ page }) => {
    await page.addInitScript((key) => sessionStorage.setItem(key, "true"), LOADER_KEY);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-loader", "on");
    await expect(loader(page)).toBeVisible();
  });
});

test.describe("with no loader due", () => {
  test("shows none with FX off, and every final state at once", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(page.locator("html")).not.toHaveAttribute("data-loader", /.*/);
    await expect(loader(page)).toBeHidden();
    // No film and no rift: nothing opens the page, it is open.
    await expect(rift(page)).toHaveCount(0);
    await expect(page.locator("#projects-title")).toBeVisible();
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });

  test.describe("under reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("shows none, and the page is open", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
      await expect(page.locator("html")).not.toHaveAttribute("data-loader", /.*/);
      await expect(loader(page)).toBeHidden();
      await expect(rift(page)).toHaveCount(0);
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

  test("closes the loader and opens the page when the reduced-motion preference comes on during the film", async ({ page }) => {
    await begin(page);
    await advance(page, 3);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await pageIsOpen(page);
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });
});

test.describe("when the preference changes during the rift", () => {
  test("opens the page at once and takes the rift off", async ({ page }) => {
    await begin(page);
    await advance(page, 8.5);
    await riftRuns(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await pageIsOpen(page);
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });
});

test.describe("when something goes wrong", () => {
  test("opens the page on an uncaught error in the page's own code, so nothing stays hidden", async ({ page }) => {
    await begin(page);
    await advance(page, 3);
    await page.evaluate(() =>
      window.dispatchEvent(new ErrorEvent("error", { filename: `${location.origin}/_next/static/chunks/app.js`, message: "boom" })),
    );
    await pageIsOpen(page);
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
    // The film was not seen to its end: the next load plays it again.
    expect(await seen(page)).toBeNull();
  });

  test("opens the page on an uncaught error in the middle of the rift, and takes the rift off", async ({ page }) => {
    await begin(page);
    await advance(page, 9);
    await riftRuns(page);
    await page.evaluate(() =>
      window.dispatchEvent(new ErrorEvent("error", { filename: `${location.origin}/_next/static/chunks/app.js`, message: "boom" })),
    );
    await pageIsOpen(page);
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
    expect(await seen(page)).toBeNull();
  });

  test("draws the film's last frame when a frame of it cannot be drawn, and the rift opens on that frame", async ({ page }) => {
    await page.addInitScript(() => {
      // The film fills paths; its last frame and the rift only fill rectangles.
      const broken = { on: false };
      Object.assign(window, { broken });
      const fill = CanvasRenderingContext2D.prototype.fill as (this: CanvasRenderingContext2D, ...args: unknown[]) => void;
      CanvasRenderingContext2D.prototype.fill = function (this: CanvasRenderingContext2D, ...args: unknown[]) {
        if (broken.on) throw new Error("this frame cannot be drawn");
        return fill.apply(this, args);
      } as typeof CanvasRenderingContext2D.prototype.fill;
    });
    await begin(page);
    await advance(page, 3);
    // A frame of the film, with its field and its logo, is on the cover.
    const frame = await pixelsOf(page, ".loader canvas");
    const lit = (data: Buffer) => data.reduce((count, value, i) => (i % 4 === 0 && value !== 0x12 ? count + 1 : count), 0);
    expect(lit(frame.data)).toBeGreaterThan(1000);

    await page.evaluate(() => ((window as unknown as { broken: { on: boolean } }).broken.on = true));
    // The film's next frame fails and ends it, and the rift opens once the page's fonts are there, which takes real time. From
    // its opening the rift moves with the clock, and its plan's seed is random: its crack passes 80 px from the centre within
    // about 100 ms of the clock (1 seed in 50 at 85 ms, 1 in 20 at 100 ms), which is how a jump of 0.1 s read 528 pixels away.
    // So the clock moves a millisecond at a time and stops at the rift's first frame.
    await runUntil(page, async () => (await phase(page)) === "rift", 1, 1000);
    await riftRuns(page);
    // The film ended on its last frame at once: the cover is empty Black, and the page is still shut.
    const last = await pixelsOf(page, ".loader canvas");
    expect(lit(last.data), "pixels that are not Black").toBe(0);
    // The rift opens on that frame: its first frame shows Black everywhere but at the centre.
    await expect(rift(page)).toBeVisible();
    const first = await pixelsOf(page, "canvas.rift");
    let away = 0;
    for (let y = 0; y < first.height; y++) {
      for (let x = 0; x < first.width; x++) {
        if (Math.abs(x - first.width / 2) < 80 && Math.abs(y - first.height / 2) < 80) continue;
        const at = (y * first.width + x) * 4;
        if (first.data[at] !== 0x12 || first.data[at + 1] !== 0x0e || first.data[at + 2] !== 0x0c || first.data[at + 3] !== 255) away++;
      }
    }
    expect(away, "pixels away from the centre that are not opaque Black").toBe(0);
    // The rift's own run is the next describe's: jump over its frames, then let the beat after it pass.
    await page.clock.fastForward(5000);
    await untilOpen(page, 50);
    await pageIsOpen(page);
    // The film was not seen to its end: the next load plays it again.
    expect(await seen(page)).toBeNull();
  });

  test("opens the page after 40 s whatever the film does", async ({ page }) => {
    await begin(page);
    await advance(page, 2);
    // One jump of 40 s: timers fire once and the film's ticker takes one short step, so the film is far from its end.
    await page.clock.fastForward(40_000);
    await pageIsOpen(page);
    expect(await seen(page)).toBeNull();
  });

  test.describe("when the script never starts", () => {
    test("hides the cover after 24 s by the stylesheet alone", async ({ page }) => {
      // Every script of the page waits forever: no error, no engine.
      await page.route(/\/_next\/static\/.*\.js/, () => {});
      await page.goto("/", { waitUntil: "commit" });
      await expect(page.locator("html")).toHaveAttribute("data-loader", "on");
      await expect(loader(page)).toBeVisible();
      await expect(loader(page)).toHaveCSS("animation-name", "loader-fallback");
      await expect(loader(page)).toHaveCSS("animation-delay", "24s");
      // Move the animation to 24.3 s instead of waiting for it.
      await page.evaluate(() => {
        for (const animation of document.getAnimations()) {
          if ((animation as CSSAnimation).animationName === "loader-fallback") animation.currentTime = 24_300;
        }
      });
      await expect(loader(page)).toBeHidden();
    });

    test("has no such rule once the script runs", async ({ page }) => {
      await begin(page);
      await expect(page.locator("html")).toHaveAttribute("data-engine", "");
      await expect(loader(page)).toHaveCSS("animation-name", "none");
    });
  });
});

test.describe("the rift", () => {
  /** Moves the clock until the rift's canvas is on the page, and says how far into the film that is. */
  const untilRift = async (page: Page) => {
    await advance(page, 7.7);
    await runUntil(page, async () => (await rift(page).count()) > 0, 10, 2000);
  };

  test("opens on the film's last frame: empty Black, cracking from the centre of the screen", async ({ page }) => {
    await begin(page);
    // The cover's own box: the screen without the scrollbar's reserved gutter.
    const layout = await page.evaluate(() => {
      const { clientWidth: w, clientHeight: h } = document.querySelector(".loader")!;
      return { dpr: Math.min(devicePixelRatio, 2), w, h };
    });
    await untilRift(page);
    await advance(page, 0.04);
    const frame = await pixelsOf(page, "canvas.rift");
    expect(frame.width).toBe(Math.round(layout.w * layout.dpr));
    expect(frame.height).toBe(Math.round(layout.h * layout.dpr));
    let left = frame.width;
    let right = 0;
    let top = frame.height;
    let bottom = 0;
    let other = 0;
    for (let y = 0; y < frame.height; y++) {
      for (let x = 0; x < frame.width; x++) {
        const at = (y * frame.width + x) * 4;
        const black = frame.data[at] === 0x12 && frame.data[at + 1] === 0x0e && frame.data[at + 2] === 0x0c && frame.data[at + 3] === 255;
        if (black) continue;
        other++;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    // Something of the crack is there, a few blocks of it, all round the centre of the screen.
    expect(other).toBeGreaterThan(0);
    const block = 12 * layout.dpr;
    expect(other).toBeLessThan(40 * block * block);
    expect(Math.abs((left + right) / 2 - frame.width / 2)).toBeLessThan(6 * block);
    expect(Math.abs((top + bottom) / 2 - frame.height / 2)).toBeLessThan(6 * block);
  });

  test("lasts 3.7 to 4.4 s, whatever the draw of its dice", async ({ page }) => {
    await begin(page);
    await untilRift(page);
    const lasted = await runUntil(page, async () => (await rift(page).count()) === 0, 20, 6000);
    expect(lasted).toBeGreaterThan(3.7 - 0.05);
    expect(lasted).toBeLessThan(4.4 + 0.1);
  });

  test("burns its lip in White, Red light, and Red, and breaks the cover into Black blocks and nothing else", async ({ page }) => {
    await begin(page);
    await untilRift(page);
    await advance(page, 1.6);
    const heat = await page.evaluate(() => {
      const resolve = (css: string) => {
        const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        context.fillStyle = "#000";
        context.fillStyle = css;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      return { white: resolve("oklch(0.93 0.012 85)"), redLight: resolve("oklch(0.79 0.12 27)"), red: resolve("oklch(0.62 0.21 27)") };
    });
    const { data } = await pixelsOf(page, "canvas.rift");
    const near = (at: number, colour: number[], tolerance: number) =>
      Math.abs(data[at] - colour[0]) + Math.abs(data[at + 1] - colour[1]) + Math.abs(data[at + 2] - colour[2]) < tolerance;
    // The crack's blend from White to Red light: a point on the line between them.
    const onLine = (at: number) => {
      const [a, b] = [heat.white, heat.redLight];
      const span = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const length = span[0] ** 2 + span[1] ** 2 + span[2] ** 2;
      const k = Math.max(0, Math.min(1, ((data[at] - a[0]) * span[0] + (data[at + 1] - a[1]) * span[1] + (data[at + 2] - a[2]) * span[2]) / length));
      return near(at, [a[0] + span[0] * k, a[1] + span[1] * k, a[2] + span[2] * k], 6);
    };
    let white = 0;
    let redLight = 0;
    let red = 0;
    let black = 0;
    let gap = 0;
    let stray = 0;
    for (let at = 0; at < data.length; at += 4) {
      if (data[at + 3] === 0) gap++;
      else if (data[at + 3] !== 255) stray++;
      else if (near(at, [0x12, 0x0e, 0x0c], 4)) black++;
      else if (near(at, heat.white, 6)) white++;
      else if (near(at, heat.redLight, 6)) redLight++;
      else if (near(at, heat.red, 6)) red++;
      else if (!onLine(at)) stray++;
    }
    expect(stray, "pixels that are half see-through or of another colour").toBe(0);
    expect(white).toBeGreaterThan(500);
    expect(redLight).toBeGreaterThan(500);
    expect(red).toBeGreaterThan(500);
    // The cover still holds most of the screen, and the page shows through where it has broken.
    expect(black).toBeGreaterThan(gap);
    expect(gap).toBeGreaterThan(5000);
  });

  test("shows only the background in the beat after it: the page is still shut, the island and the hero wait", async ({ page }) => {
    await begin(page);
    await untilRift(page);
    await expect(page.locator(".island")).toHaveCSS("visibility", "hidden");
    await runUntil(page, async () => (await rift(page).count()) === 0, 20, 6000);
    // The last block is gone. For 0.2 s the page is shut, with nothing on it but the background.
    await riftRuns(page);
    await expect(page.locator("section#top")).not.toHaveAttribute("data-entrance", /.*/);
    await advance(page, 0.15);
    await riftRuns(page);
    await expect(page.locator("section#top")).not.toHaveAttribute("data-entrance", /.*/);
    await expect(page.locator("header")).toHaveJSProperty("inert", true);
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    expect(await page.locator(".hero-name").evaluate((e) => getComputedStyle(e).opacity)).toBe("0");
    // Then the page opens, and the hero's timeline starts at that moment: the signal the island's entrance takes too.
    await advance(page, 0.1);
    await expect(page.locator("html")).not.toHaveAttribute("data-loader", /.*/);
    await expect(page.locator("section#top")).toHaveAttribute("data-entrance", /run|done/);
    // The island is still not there: its droplet starts at this moment and hands over to it (`island-entrance.spec.ts`).
    await expect(page.locator(".island")).toHaveCSS("visibility", "hidden");
  });

  test("waits for the fonts: the cover stays, empty Black, until they are there", async ({ page }) => {
    await page.addInitScript(() => {
      const hold = { on: false, release: () => {} };
      const held = new Promise<void>((resolve) => (hold.release = resolve));
      Object.assign(window, { hold });
      const load = document.fonts.load.bind(document.fonts);
      document.fonts.load = (font: string, text?: string) => (hold.on ? held.then(() => load(font, text)) : load(font, text));
    });
    await begin(page);
    await page.evaluate(() => ((window as unknown as { hold: { on: boolean } }).hold.on = true));
    await advance(page, 7.8 + 3);
    await pageIsClosed(page);
    await expect(loader(page)).toBeVisible();
    await expect(rift(page)).toHaveCount(0);
    await page.evaluate(() => (window as unknown as { hold: { release: () => void } }).hold.release());
    await advance(page, 0.1);
    await riftRuns(page);
    await expect(rift(page)).toBeVisible();
  });

  test("waits at most 3 s after the film for a background scene that never draws, then opens over the empty background", async ({ page }) => {
    await begin(page, { scene: "never" });
    // The film's faces are there, and the scene is not: the cover stays, empty Black.
    await advance(page, 7.8 + 2.7);
    await pageIsClosed(page);
    await expect(loader(page)).toBeVisible();
    await expect(rift(page)).toHaveCount(0);
    const waited = await runUntil(page, async () => (await rift(page).count()) > 0, 20, 2000);
    // 7.8 + 2.7 + waited is the film's end plus 3 s, give or take the film's own start.
    expect(7.8 + 2.7 + waited).toBeGreaterThan(7.8 + 3 - 0.05);
    expect(7.8 + 2.7 + waited).toBeLessThan(7.8 + 3 + 0.35);
    await riftRuns(page);
    await untilOpen(page, 50);
    await pageIsOpen(page);
  });

  test("keeps the page shut and still, as the cover did: nothing to focus, no scroll", async ({ page }) => {
    await begin(page);
    await untilRift(page);
    await advance(page, 1);
    await expect(page.locator("main")).toHaveJSProperty("inert", true);
    await page.mouse.wheel(0, 900);
    await page.keyboard.press("End");
    await advance(page, 0.2);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("header, main, .skip-link"))).toBe(false);
  });

  test("starts over from the film when its setup is cleaned up in the middle of it, and the cover is back", async ({ page }) => {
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
    const change = (calm: boolean | null) =>
      page.evaluate((value) => {
        const forced = (window as unknown as { forced: { calm: boolean | null; onChange: () => void } }).forced;
        forced.calm = value;
        forced.onChange();
      }, calm);
    await begin(page);
    await untilRift(page);
    await advance(page, 1);
    await riftRuns(page);

    await change(false);
    // Interrupted, not finished: the rift is off the page, the page is shut behind the cover again.
    await expect(rift(page)).toHaveCount(0);
    await pageIsClosed(page);
    await advance(page, 0.1);
    await change(null);
    await expect(loader(page)).toBeVisible();
    await expect(page.locator("[data-loader-progress]")).toHaveAttribute("aria-valuenow", "0");
    expect(await seen(page)).toBeNull();
    await playThrough(page);
    expect(await seen(page)).toBe("seen");
  });
});

test.describe("the rift in real time", () => {
  test("leaves no task of the page's own longer than 50 ms from the film's last moments to the page's opening", async ({ page, browser }) => {
    // The film is 7.8 s and the rift about 4 s, on the page's own clock.
    test.slow();
    await page.goto("/");
    const bar = page.locator("[data-loader-progress]");
    await expect.poll(async () => Number(await bar.getAttribute("aria-valuenow")), { timeout: 20_000, intervals: [50] }).toBeGreaterThanOrEqual(90);
    await browser.startTracing(page, { categories: ["devtools.timeline"] });
    await expect(page.locator("html")).not.toHaveAttribute("data-loader", /.*/, { timeout: 20_000 });
    const longest = ownLongestTask(await browser.stopTracing());
    expect(longest).toBeLessThanOrEqual(50);
  });
});

/** The pixels of the loader's canvas as drawn, and the layout the page used for it. */
async function pixels(page: Page) {
  const { viewport, dpr } = await page.evaluate(() => {
    const { clientWidth: width, clientHeight: height } = document.querySelector(".loader")!;
    return { viewport: { width, height }, dpr: devicePixelRatio };
  });
  const layout = layoutFor(viewport.width, viewport.height, dpr);
  const { data, info } = await sharp(await pngOf(page)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // The canvas has the screen's size in device pixels, and its box has that many device pixels, so nothing is resampled.
  expect(info.width).toBe(layout.Wd);
  expect(info.height).toBe(layout.Hd);
  const box = await canvas(page).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { left, top, width, height };
  });
  expect(box.left).toBe(0);
  expect(box.top).toBe(0);
  expect(box.width * dpr).toBeCloseTo(layout.Wd, 1);
  expect(box.height * dpr).toBeCloseTo(layout.Hd, 1);
  const at = (x: number, y: number) => {
    const i = (y * info.width + x) * 4;
    return [data[i], data[i + 1], data[i + 2]] as const;
  };
  return { layout, at, width: info.width, height: info.height };
}

type Pixels = Awaited<ReturnType<typeof pixels>>;
type Color = readonly [number, number, number];
const WHITE: Color = [235, 231, 223];
const BLACK: Color = [18, 14, 12];
const near = (a: Color, b: Color, tolerance: number) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < tolerance;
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

for (const scale of [1, 1.25, 1.5, 2]) {
  test.describe(`at a display scaling of ${scale * 100}%`, () => {
    test.use({ deviceScaleFactor: scale });

    test("holds the finished logo with its cells on whole pixels and no seams", async ({ page }) => {
      await begin(page);
      // The hold runs from 5.85 to 6.65 s: the logo is done, still, and on plain Black.
      await advance(page, 6.2);
      const frame = await pixels(page);
      const { layout, width, height } = frame;
      const { X0, Y0, C } = layout;

      // Rows and columns that hold only whole cells: each is white from one cell edge to the next and Black elsewhere.
      const row = (cells: number) => runs(Array.from({ length: width }, (_, x) => white(frame, x, Y0 + Math.round(cells * C))));
      expect(row(1.5)).toEqual([[X0, X0 + C], [X0 + 3 * C, X0 + 4 * C]]);
      expect(row(3.5)).toEqual([[X0, X0 + C]]);
      // The top row starts at the second cell's edge; its right end is the diagonal of the chamfer.
      expect(row(0.5)).toHaveLength(1);
      expect(row(0.5)[0][0]).toBe(X0 + C);
      const column = runs(Array.from({ length: height }, (_, y) => white(frame, X0 + Math.round(2.5 * C), y)));
      expect(column).toEqual([[Y0, Y0 + C], [Y0 + 2 * C, Y0 + 3 * C]]);

      // Everything is White or Black but the two 45 degree chamfers: no other edge is blended into the Black.
      let blended = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const color = frame.at(x, y);
          if (!near(color, WHITE, 6) && !near(color, BLACK, 6)) blended++;
        }
      }
      expect(blended, "pixels that are neither White nor Black").toBeLessThan(6 * C);
    });
  });
}

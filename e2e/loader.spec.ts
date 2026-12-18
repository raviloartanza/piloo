import sharp from "sharp";
import type { Page } from "@playwright/test";
import { expect, storeFx, test } from "./support";
import { layoutFor } from "../src/effects/loader-layout.ts";
import { LOADER_KEY } from "../src/effects/pre-paint.ts";

// The loader's film runs on a fake clock that stands still until the test moves it, so every moment
// of it is exact: no test samples frames or waits on the wall clock (`CLAUDE.md`, Timing in tests).
test.use({ loader: "run" });

const loader = (page: Page) => page.locator(".loader");
const canvas = (page: Page) => page.locator(".loader canvas");

/** Opens the page on a clock held at one second, and waits until the film has been built and sized. */
async function begin(page: Page) {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  // A canvas that is not sized yet is the browser's default of 300 pixels wide.
  await expect.poll(() => canvas(page).evaluate((element) => (element as HTMLCanvasElement).width)).not.toBe(300);
}

const advance = (page: Page, seconds: number) => page.clock.runFor(Math.round(seconds * 1000));

const pageIsOpen = async (page: Page) => {
  await expect(page.locator("html")).not.toHaveAttribute("data-loader", /.*/);
  await expect(loader(page)).toBeHidden();
};
const pageIsClosed = (page: Page) => expect(page.locator("html")).toHaveAttribute("data-loader", "on");
const seen = (page: Page) => page.evaluate((key) => sessionStorage.getItem(key), LOADER_KEY);

/** The loader's canvas as a PNG, as drawn. */
async function pngOf(page: Page) {
  const url = await canvas(page).evaluate((element) => (element as HTMLCanvasElement).toDataURL("image/png"));
  return Buffer.from(url.split(",")[1], "base64");
}

test.describe("the film", () => {
  test("plays on a first load, and the page opens by itself when it ends", async ({ page }) => {
    await begin(page);
    await expect(loader(page)).toBeVisible();
    await advance(page, 4);
    await pageIsClosed(page);
    await advance(page, 3.6);
    await pageIsClosed(page);
    // The film is 7.8 s long, from its first frame.
    await advance(page, 0.5);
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
    await advance(page, 8);
    await pageIsOpen(page);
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

    // It plays through again: the page opens 7.8 s after the restart, not before.
    await advance(page, 7.5);
    await pageIsClosed(page);
    await advance(page, 0.5);
    await pageIsOpen(page);
    expect(await seen(page)).toBe("seen");
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });
});

test.describe("tab sessions", () => {
  test("skips the film on a second load in the same tab, and plays it again in a new tab", async ({ page, context }) => {
    await begin(page);
    await advance(page, 8);
    await pageIsOpen(page);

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

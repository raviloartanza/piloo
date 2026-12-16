import sharp from "sharp";
import type { Page } from "@playwright/test";
import { expect, storeFx, test, whenSettled } from "./support";
import { ADVANCE, ROW, layoutFor } from "../src/effects/boot-layout.ts";
import { BANNER, BANNER_COLUMNS, FRAME_ROWS, FRAME_WIDE, PROGRESS, ROW_BANNER, ROW_DIVIDER, readyAt, schedule, typedAt } from "../src/effects/boot-timeline.ts";
import { LOADER_KEY } from "../src/effects/pre-paint.ts";

// The loader runs on a fake clock that stands still until the test moves it, so every moment of its
// run is exact: no test samples frames or waits on the wall clock (`CLAUDE.md`, Timing in tests).
test.use({ loader: "run" });

const loader = (page: Page) => page.locator(".loader");
const launchLine = (page: Page) => page.locator("[data-loader-launch]");
const stage = (page: Page) => loader(page).getAttribute("data-stage");

/** Opens the page on a clock held at one second, and waits until the loader's run has begun. */
async function begin(page: Page) {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  await expect(loader(page)).toHaveAttribute("data-stage", "run");
}

const advance = (page: Page, seconds: number) => page.clock.runFor(Math.round(seconds * 1000));

/** Runs the loader to the end of its launch line, 11 s in. */
async function reachLine(page: Page) {
  await advance(page, 11);
  await expect(loader(page)).toHaveAttribute("data-stage", "typed");
}

const pageIsOpen = async (page: Page) => {
  await expect(page.locator("html")).not.toHaveAttribute("data-loader", /.*/);
  await expect(loader(page)).toBeHidden();
};

test.describe("the run", () => {
  test("types the launch line about 10.5 s after it starts, and never later than 12 s", async ({ page }) => {
    await begin(page);
    await advance(page, 10.0);
    expect(await stage(page)).toBe("run");
    // The line starts to type at about 10.1 s and has its last character at about 10.5 s.
    await advance(page, 0.3);
    expect(await stage(page)).toBe("ready");
    await expect(launchLine(page)).toBeVisible();
    await advance(page, 0.4);
    expect(await stage(page)).toBe("typed");
    // The same clock, read from the timeline the canvas draws.
    const nominal = schedule(FRAME_WIDE, "piloo v1.0.0").run + PROGRESS;
    expect(readyAt(nominal)).toBeGreaterThan(10.0);
    expect(typedAt(nominal)).toBeLessThan(10.6);
    expect(typedAt(nominal)).toBeLessThan(12);
  });

  test("shows nothing of the launch line before it starts, and takes input only once it has", async ({ page }) => {
    await begin(page);
    await advance(page, 6);
    await expect(launchLine(page)).toBeHidden();
    // A click before the launch line appears does nothing, and neither does Enter.
    await loader(page).click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("Enter");
    await advance(page, 1);
    expect(await stage(page)).toBe("run");
    await expect(page.locator("html")).toHaveAttribute("data-loader", "on");
  });

  test("launches at the last character when the line is pressed while it types", async ({ page }) => {
    await begin(page);
    await advance(page, 10.2);
    expect(await stage(page)).toBe("ready");
    await page.keyboard.press("Enter");
    // Held until the last character, then launched.
    await expect(page.locator("html")).toHaveAttribute("data-loader", "on");
    await advance(page, 0.5);
    await pageIsOpen(page);
  });

  test("reports its progress to a screen reader, in steps of 5, up to 100", async ({ page }) => {
    await begin(page);
    const bar = page.getByRole("progressbar", { name: "Loading Piloo" });
    await expect(bar).toHaveAttribute("aria-valuemin", "0");
    await expect(bar).toHaveAttribute("aria-valuemax", "100");
    await expect(bar).toHaveAttribute("aria-valuenow", "0");
    const seen: number[] = [];
    for (let second = 0; second < 11; second++) {
      await advance(page, 1);
      seen.push(Number(await bar.getAttribute("aria-valuenow")));
    }
    expect(seen[seen.length - 1]).toBe(100);
    for (const [index, value] of seen.entries()) {
      expect(value % 5).toBe(0);
      if (index > 0) expect(value).toBeGreaterThanOrEqual(seen[index - 1]);
    }
    // Mid-run, between a third and two thirds: 2.5 s into the 5 s glide it is about half.
    expect(seen[7]).toBeGreaterThan(30);
    expect(seen[7]).toBeLessThan(70);
  });

  test("holds the page behind it inert and shut: nothing to focus, and no entrance has played", async ({ page }) => {
    await begin(page);
    await advance(page, 3);
    await expect(page.locator("header")).toHaveJSProperty("inert", true);
    await expect(page.locator("main")).toHaveJSProperty("inert", true);
    await expect(page.locator("header")).not.toHaveAttribute("data-entrance", /.*/);
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    // A touch cannot pan the page behind the veil, but a visitor may still pinch to enlarge the panel.
    await expect(loader(page)).toHaveCSS("touch-action", "pinch-zoom");
    await page.keyboard.press("Tab");
    const behind = await page.evaluate(() => !!document.activeElement?.closest("header, main, .skip-link"));
    expect(behind).toBe(false);
    // The headings wait too: nothing of them shows until the page opens.
    expect(await page.locator("#projects-title").evaluate((e) => getComputedStyle(e).opacity)).toBe("0");
  });
});

test.describe("launching", () => {
  test("opens the page for a click or a tap on the launch line, and plays the entrances then", async ({ page, hasTouch }) => {
    await begin(page);
    await reachLine(page);
    await expect(launchLine(page)).toBeFocused();
    if (hasTouch) await launchLine(page).tap();
    else await launchLine(page).click();
    await pageIsOpen(page);
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
    await expect(page.locator("main")).not.toHaveJSProperty("inert", true);
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    // The header and the heading in view play after the launch, not before.
    await advance(page, 2);
    await whenSettled(page);
    expect(await page.locator("#projects-title").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    expect(await page.evaluate((key) => sessionStorage.getItem(key), LOADER_KEY)).toBe("seen");
  });

  test("opens the page for a tap or a click anywhere on the loader once the line is typed", async ({ page, hasTouch }) => {
    await begin(page);
    await reachLine(page);
    const corner = { position: { x: 10, y: 10 } };
    if (hasTouch) await loader(page).tap(corner);
    else await loader(page).click(corner);
    await pageIsOpen(page);
  });

  test("opens the page for Enter", async ({ page }) => {
    await begin(page);
    await reachLine(page);
    await page.keyboard.press("Enter");
    await pageIsOpen(page);
    await advance(page, 2);
    await whenSettled(page);
  });

  test("starts the next Tab at the top of the page", async ({ page }) => {
    await begin(page);
    await reachLine(page);
    await page.keyboard.press("Enter");
    await pageIsOpen(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  });

  test("opens the page on an uncaught error in the page's own code, so nothing stays hidden", async ({ page }) => {
    await begin(page);
    await advance(page, 3);
    await page.evaluate(() =>
      window.dispatchEvent(new ErrorEvent("error", { filename: `${location.origin}/_next/static/chunks/app.js`, message: "boom" })),
    );
    await pageIsOpen(page);
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
    // Not seen: nothing was launched, so the next load plays the loader again.
    expect(await page.evaluate((key) => sessionStorage.getItem(key), LOADER_KEY)).toBeNull();
  });
});

test.describe("tab sessions", () => {
  test("skips the loader on a second load in the same tab, and shows it again in a new tab", async ({ page, context }) => {
    await begin(page);
    await reachLine(page);
    await page.keyboard.press("Enter");
    await pageIsOpen(page);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await pageIsOpen(page);

    const other = await context.newPage();
    await other.goto("/");
    await expect(other.locator("html")).toHaveAttribute("data-loader", "on");
    await expect(other.locator(".loader")).toBeVisible();
  });

  test("plays the loader for a stored value that is not `seen`", async ({ page }) => {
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

  test("closes the loader and opens the page when the reduced-motion preference comes on during the run", async ({ page }) => {
    await begin(page);
    await advance(page, 3);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await pageIsOpen(page);
    await expect(page.locator("header")).not.toHaveJSProperty("inert", true);
  });
});

/** The pixels of the loader's canvas as drawn, and the layout the page used for it. */
async function panelPixels(page: Page) {
  // The screen the loader covers: the viewport less the gutter that holds the page's place for its
  // scrollbar. The panel is centred in it.
  const { viewport, dpr } = await page.evaluate(() => {
    const { clientWidth: width, clientHeight: height } = document.querySelector(".loader")!;
    return { viewport: { width, height }, dpr: devicePixelRatio };
  });
  const layout = layoutFor(viewport.width, viewport.height, dpr);
  const canvas = page.locator("[data-loader-panel] canvas");
  // The canvas shows as drawn: its backing store has the size of its box in device pixels, and its
  // box lies on whole device pixels, so nothing is resampled.
  const box = await canvas.evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const { width: w, height: h } = element as HTMLCanvasElement;
    return { left, top, width, height, w, h };
  });
  expect(box.w).toBe(layout.width);
  expect(box.h).toBe(layout.height);
  expect(box.width * dpr).toBeCloseTo(layout.width, 1);
  expect(box.height * dpr).toBeCloseTo(layout.height, 1);
  expect(box.left * dpr).toBeCloseTo(layout.left, 1);
  expect(box.top * dpr).toBeCloseTo(layout.top, 1);
  const url = await canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL("image/png"));
  const { data, info } = await sharp(Buffer.from(url.split(",")[1], "base64"))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  expect(info.width).toBe(layout.width);
  const at = (x: number, y: number): Color => {
    const i = (y * info.width + x) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  return { layout, at, width: info.width, height: info.height };
}

type Panel = Awaited<ReturnType<typeof panelPixels>>;
type Color = readonly [number, number, number];
const WHITE: Color = [235, 231, 223];
const near = (a: Color, b: Color, tolerance: number) =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < tolerance;
const solid = ({ at }: Panel, x: number, y: number) => near(at(x, y), WHITE, 60);
/** The number of unbroken runs of `true` in a line of pixels. */
const runs = (line: boolean[]) => line.reduce((count, on, i) => count + (on && !line[i - 1] ? 1 : 0), 0);

/** The rows of the loading line that hold the bar, found by its first cell being solid. */
function barRows(panel: Panel) {
  const { layout } = panel;
  const rows: number[] = [];
  for (let y = layout.y(ROW.loading); y < layout.y(ROW.loading + 1); y++) if (solid(panel, layout.x(9) + 2, y)) rows.push(y);
  return rows;
}

function hueOf([r, g, b]: Color) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const chroma = max - min;
  if (chroma === 0) return { hue: 0, saturation: 0 };
  const lightness = (max + min) / 2 / 255;
  const saturation = chroma / 255 / (1 - Math.abs(2 * lightness - 1));
  const raw = max === r ? ((g - b) / chroma) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
  return { hue: (raw * 60 + 360) % 360, saturation };
}

for (const scale of [1, 1.25, 1.5]) {
  test.describe(`at a display scaling of ${scale * 100}%`, () => {
    test.use({ deviceScaleFactor: scale });

    test("draws the progress bar with no seam while it fills", async ({ page }) => {
      await begin(page);
      await advance(page, 7.5);
      const panel = await panelPixels(page);
      const { layout } = panel;
      const rows = barRows(panel);
      expect(rows.length).toBeGreaterThanOrEqual(3);
      for (const y of rows) {
        // The whole cells are one unbroken white run from the first cell, then Red, then empty squares.
        const line = Array.from({ length: layout.x(9 + layout.cells) - layout.x(9) }, (_, i) => solid(panel, layout.x(9) + i, y));
        expect(runs(line), `bar row ${y}`).toBe(1);
        expect(line.filter(Boolean).length).toBeGreaterThan(layout.cw * 3);
      }
    });

    test("draws the frame, the banner, and the finished bar with no seam", async ({ page }) => {
      await begin(page);
      await reachLine(page);
      const panel = await panelPixels(page);
      const { layout: l, at } = panel;
      const last = l.columns - 1;

      // The bar at 100%: every row of its band is white from its first cell to its last, with no gap.
      const rows = barRows(panel);
      expect(rows.length).toBeGreaterThanOrEqual(3);
      for (const y of rows) {
        for (let x = l.x(9); x < l.x(9 + l.cells); x++) expect(solid(panel, x, y), `bar ${x},${y}`).toBe(true);
      }

      // The banner: no hole of one or two pixels between solid cells, across or down.
      const first = (l.columns - BANNER_COLUMNS) / 2;
      const left = l.x(first);
      const right = l.x(first + BANNER_COLUMNS);
      const top = l.y(ROW.frame + ROW_BANNER);
      const bottom = l.y(ROW.frame + ROW_BANNER + BANNER.length);
      let holes = 0;
      let cells = 0;
      for (let y = top + 2; y < bottom - 2; y++) {
        for (let x = left + 2; x < right - 2; x++) {
          if (solid(panel, x, y)) {
            cells++;
            continue;
          }
          const across = solid(panel, x - 1, y) && (solid(panel, x + 1, y) || solid(panel, x + 2, y));
          const down = solid(panel, x, y - 1) && (solid(panel, x, y + 1) || solid(panel, x, y + 2));
          const acrossTwo = solid(panel, x - 2, y) && solid(panel, x + 1, y);
          const downTwo = solid(panel, x, y - 2) && solid(panel, x, y + 1);
          if (across || down || acrossTwo || downTwo) holes++;
        }
      }
      expect(holes, "holes between solid cells of the banner").toBe(0);
      // The banner is there, in its five letters: a good part of its box is solid.
      expect(cells).toBeGreaterThan(((right - left) * (bottom - top)) / 4);

      // The frame: each of its four edges and its divider is one unbroken line from corner to corner.
      const background = at(l.x(21), l.y(ROW.frame + 1) + 2);
      const lit = (color: Color) => !near(color, background, 30);
      const bestRow = (y0: number, y1: number, x0: number, x1: number) => {
        let best: boolean[] = [];
        for (let y = y0; y < y1; y++) {
          const line = Array.from({ length: x1 - x0 }, (_, i) => lit(at(x0 + i, y)));
          if (line.filter(Boolean).length > best.filter(Boolean).length) best = line;
        }
        return best;
      };
      const bestColumn = (x0: number, x1: number, y0: number, y1: number) => {
        let best: boolean[] = [];
        for (let x = x0; x < x1; x++) {
          const line = Array.from({ length: y1 - y0 }, (_, i) => lit(at(x, y0 + i)));
          if (line.filter(Boolean).length > best.filter(Boolean).length) best = line;
        }
        return best;
      };
      const x0 = l.x(0);
      const x1 = l.x(l.columns);
      const y0 = l.y(ROW.frame);
      const y1 = l.y(ROW.frame + FRAME_ROWS);
      const edges = {
        top: bestRow(y0, l.y(ROW.frame + 1), x0, x1),
        bottom: bestRow(l.y(ROW.frame + FRAME_ROWS - 1), y1, x0, x1),
        divider: bestRow(l.y(ROW.frame + ROW_DIVIDER), l.y(ROW.frame + ROW_DIVIDER + 1), x0, x1),
        left: bestColumn(x0, l.x(1), y0, y1),
        right: bestColumn(l.x(last), x1, y0, y1),
      };
      for (const [name, line] of Object.entries(edges)) {
        const length = name === "left" || name === "right" ? y1 - y0 - l.lh : x1 - x0 - l.cw;
        expect(runs(line), `${name} edge of the frame`).toBe(1);
        expect(line.filter(Boolean).length, `${name} edge of the frame`).toBeGreaterThan(length * 0.9);
      }
    });
  });
}

test.describe("the loader's colours", () => {
  test("use Red as the only accent, and never Orange", async ({ page }) => {
    await begin(page);
    let red = 0;
    let orange = 0;
    // Frames across the run: the flicker, the progress bar's filling cell, and the launch line.
    for (const second of [3, 4, 3.5]) {
      await advance(page, second);
      const { at, width, height } = await panelPixels(page);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const { hue, saturation } = hueOf(at(x, y));
          if (saturation < 0.35) continue;
          if (hue < 15 || hue > 345) red++;
          else if (hue >= 15 && hue <= 80) orange++;
        }
      }
    }
    expect(red).toBeGreaterThan(50);
    expect(orange).toBe(0);
    // The launch line's own focus is its underline, never the page's Orange outline.
    await expect(launchLine(page)).toHaveCSS("outline-style", "none");
  });
});

test.describe("the face of the panel's text", () => {
  test("is Departure Mono, whose advance is the cell the layout counts in", async ({ page }) => {
    // Every font the loader's canvas is given, recorded as it is set.
    await page.addInitScript(() => {
      const given = new Set<string>();
      Object.assign(window, { givenFonts: given });
      const font = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "font")!;
      Object.defineProperty(CanvasRenderingContext2D.prototype, "font", {
        ...font,
        set(value: string) {
          given.add(value);
          font.set!.call(this, value);
        },
      });
    });
    await begin(page);
    await advance(page, 3);
    const { given, departure, jetbrains, measured } = await page.evaluate(async () => {
      const style = getComputedStyle(document.documentElement);
      const departure = style.getPropertyValue("--font-departure").trim();
      const jetbrains = style.getPropertyValue("--font-jetbrains").trim();
      await document.fonts.load(`400 100px ${departure}`);
      const context = document.createElement("canvas").getContext("2d")!;
      context.font = `400 100px ${departure}`;
      return {
        given: [...(window as unknown as { givenFonts: Set<string> }).givenFonts].filter((font) => !font.startsWith("700")),
        departure,
        jetbrains,
        measured: context.measureText("M").width / 100,
      };
    });
    expect(given.length).toBeGreaterThan(0);
    for (const font of given) {
      expect(font, "the panel's text face").toContain(departure);
      expect(font).not.toContain(jetbrains);
    }
    expect(measured).toBeCloseTo(ADVANCE, 4);
  });
});

test.describe("the frame that fits", () => {
  test("is the wide one where it fits, and the narrower one on a phone", async ({ page }) => {
    await begin(page);
    const viewport = await page.evaluate(() => {
      const { clientWidth: width, clientHeight: height } = document.querySelector(".loader")!;
      return { width, height };
    });
    const box = (await page.locator("[data-loader-panel]").boundingBox())!;
    // The phone's 390 px takes the narrow frame, in cells of 8 px: 41 columns and its side padding.
    // The panel may be a pixel wider, to share its parity with the screen and so its centre.
    const columns = viewport.width < 440 ? 41 * 8 + 2 * 14 : 43 * 11 + 2 * 24;
    expect(Math.abs(box.width - columns)).toBeLessThanOrEqual(1);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    // Centred on the screen.
    expect(box.x + box.width / 2).toBeCloseTo(viewport.width / 2, 0);
    expect(box.y + box.height / 2).toBeCloseTo(viewport.height / 2, 0);
  });
});

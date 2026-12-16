import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { gridFor } from "../src/background/grid.ts";
import { storeFx } from "./support";

// The browser as a visitor with a graphics card has it: the page's WebGL canvas is composited by the
// GPU process, which here is SwiftShader standing in for a card. Headless Chromium's default composites
// in software instead and reads the canvas back on the main thread at every commit, tens of
// milliseconds a frame at a laptop's size, a cost a browser with a GPU does not pay.
test.use({
  launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] },
});

// What the background draws is read from outside: every draw to the screen and every uniform the scene
// sets on its canvas's WebGL context is recorded by wrapping the context's methods before the page
// runs, so the tests ask the real build what it did and the build carries no hook for them. A frame
// has passes into small textures and one to the screen: only the last counts as a frame drawn.
async function watchBackground(page: Page) {
  await page.addInitScript(() => {
    const seen = { draws: 0, uniforms: {} as Record<string, number[]> };
    Object.assign(window, { __background: seen });
    const named = new WeakMap<object, string>();
    const bound = new WeakMap<object, unknown>();
    for (const Context of [WebGL2RenderingContext, WebGLRenderingContext]) {
      const prototype = Context.prototype as unknown as Record<string, (...args: unknown[]) => unknown>;
      const ofBackground = (context: unknown) =>
        (context as { canvas: HTMLCanvasElement }).canvas.classList.contains("background");
      const wrap = (name: string, after: (context: unknown, args: unknown[], result: unknown) => void) => {
        const original = prototype[name];
        prototype[name] = function (this: unknown, ...args: unknown[]) {
          const result = original.apply(this, args);
          if (ofBackground(this)) after(this, args, result);
          return result;
        };
      };
      wrap("bindFramebuffer", (context, [, framebuffer]) => void bound.set(context as object, framebuffer));
      const toScreen = (context: unknown) => !bound.get(context as object);
      wrap("drawArrays", (context) => void (toScreen(context) && seen.draws++));
      wrap("drawElements", (context) => void (toScreen(context) && seen.draws++));
      wrap("getUniformLocation", (_context, args, location) => {
        if (location) named.set(location as object, String(args[1]));
      });
      for (const name of ["uniform1f", "uniform2f", "uniform3f", "uniform1fv", "uniform2fv", "uniform3fv"]) {
        wrap(name, (_context, [location, ...values]) => {
          const key = named.get(location as object);
          if (key) seen.uniforms[key] = values.flatMap((value) => (typeof value === "number" ? value : Array.from(value as ArrayLike<number>)));
        });
      }
    }
  });
}

type Seen = { draws: number; uniforms: Record<string, number[]> };
const seen = (page: Page) => page.evaluate(() => (window as unknown as { __background: Seen }).__background);
const draws = async (page: Page) => (await seen(page)).draws;
const uniform = async (page: Page, name: string) => (await seen(page)).uniforms[name];

/** The scene has been fetched, made, and has drawn. It loads once the page's largest paint has settled. */
const sceneDrawing = (page: Page) => expect.poll(() => draws(page), { timeout: 20_000 }).toBeGreaterThan(0);

/** Lets the frames in flight end, then returns the draw count. */
async function settledDraws(page: Page) {
  await page.waitForTimeout(250);
  return draws(page);
}

const scrollTo = (page: Page, top: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);

test.describe("the background canvas", () => {
  test("is one fixed canvas behind every section, closed to screen readers and to the pointer", async ({ page }) => {
    await watchBackground(page);
    await page.goto("/");
    await sceneDrawing(page);

    const canvas = page.locator("canvas.background");
    await expect(canvas).toHaveCount(1);
    await expect(canvas).toHaveAttribute("aria-hidden", "true");
    const style = await canvas.evaluate((element) => {
      const { position, zIndex, pointerEvents } = getComputedStyle(element);
      const { left, top, width, height } = element.getBoundingClientRect();
      return { position, zIndex, pointerEvents, left, top, width, height, view: [innerWidth, innerHeight] };
    });
    expect(style).toMatchObject({ position: "fixed", zIndex: "-1", pointerEvents: "none", left: 0, top: 0 });
    expect(style.width).toBe(style.view[0]);
    expect(style.height).toBeGreaterThanOrEqual(style.view[1]);
    // Behind the content: the first section's heading is what a click on it reaches.
    expect(await page.evaluate(() => document.elementFromPoint(100, 130)?.closest("canvas"))).toBeNull();
    // It stays put while the page scrolls.
    await scrollTo(page, 600);
    expect((await canvas.boundingBox())!.y).toBe(0);
  });

  test("draws on the device pixels it covers, one canvas pixel to each", async ({ page }) => {
    await watchBackground(page);
    await page.goto("/");
    await sceneDrawing(page);
    const sizes = await page.locator("canvas.background").evaluate((canvas: HTMLCanvasElement) => {
      const { width, height } = canvas.getBoundingClientRect();
      return { canvas: [canvas.width, canvas.height], covered: [width * devicePixelRatio, height * devicePixelRatio] };
    });
    expect(sizes.canvas).toEqual(sizes.covered.map(Math.round));
  });
});

test.describe("the first load", () => {
  test("keeps the scene in a chunk of its own, outside the first-load JavaScript of 400 KB compressed or less", async ({ page, request }) => {
    const fetched: { url: string; body: string }[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") {
        fetched.push({ url: response.url(), body: "" });
        const entry = fetched.at(-1)!;
        void response.text().then((text) => (entry.body = text));
      }
    });
    await watchBackground(page);

    // The first load is what the page's own HTML asks for.
    const html = await (await request.get("/")).text();
    const firstLoad = [...html.matchAll(/<script[^>]+\bsrc="([^"]+)"/g)].map((match) => match[1]);
    expect(firstLoad.length).toBeGreaterThan(0);
    let compressed = 0;
    for (const address of firstLoad) {
      const response = await request.get(address, { headers: { "accept-encoding": "identity" } });
      compressed += gzipSync(await response.body()).length;
    }
    expect(compressed, `${firstLoad.length} scripts`).toBeLessThanOrEqual(400 * 1000);

    await page.goto("/");
    await sceneDrawing(page);
    // The scene's chunk is the one that holds its shader, and the page did not ask for it up front.
    const scene = fetched.filter((script) => script.body.includes("uDitherCell"));
    expect(scene).toHaveLength(1);
    const path = new URL(scene[0].url).pathname;
    expect(firstLoad.map((address) => new URL(address, scene[0].url).pathname)).not.toContain(path);
    // Three.js is in it, and in no script of the first load.
    expect(scene[0].body).toContain("WEBGL_lose_context");
    for (const script of fetched.filter((other) => firstLoad.some((address) => other.url.endsWith(address)))) {
      expect(script.body).not.toContain("WEBGL_lose_context");
    }
  });

  test("shows the first screen before the scene is asked for", async ({ page }) => {
    const times: Record<string, number> = {};
    await page.route("**/_next/static/**/*.js", async (route) => {
      const response = await route.fetch();
      if ((await response.text()).includes("uDitherCell")) times.scene = Date.now();
      await route.fulfill({ response });
    });
    await page.goto("/");
    await expect(page.locator("header img")).toBeVisible();
    times.header = Date.now();
    await sceneDrawing(page).catch(() => undefined);
    await expect.poll(() => times.scene, { timeout: 20_000 }).toBeGreaterThan(0);
    expect(times.scene).toBeGreaterThanOrEqual(times.header);
  });
});

test.describe("with motion on", () => {
  test("keeps drawing", async ({ page }) => {
    await watchBackground(page);
    await page.goto("/");
    await sceneDrawing(page);
    const first = await draws(page);
    await expect.poll(() => draws(page)).toBeGreaterThan(first + 2);
  });

  test("draws no frame while the tab is hidden, and draws again when it is shown", async ({ page }) => {
    await watchBackground(page);
    await page.goto("/");
    await sceneDrawing(page);

    const setHidden = (hidden: boolean) =>
      page.evaluate((value) => {
        Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (value ? "hidden" : "visible") });
        document.dispatchEvent(new Event("visibilitychange"));
      }, hidden);

    await setHidden(true);
    const whenHidden = await settledDraws(page);
    await page.waitForTimeout(800);
    // A scroll and a resize ask for a frame, and are not answered either.
    await scrollTo(page, 300);
    await page.setViewportSize({ width: 700, height: 600 });
    await page.waitForTimeout(400);
    expect(await draws(page)).toBe(whenHidden);

    await setHidden(false);
    await expect.poll(() => draws(page)).toBeGreaterThan(whenHidden);
  });

  test("stops drawing every frame when the FX switch goes off, after one still frame, and starts again when it goes on", async ({ page }) => {
    await watchBackground(page);
    await page.goto("/");
    await sceneDrawing(page);
    const fxSwitch = page.getByRole("switch", { name: "FX animations" });

    await fxSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    const stilled = await settledDraws(page);
    await page.waitForTimeout(700);
    expect(await draws(page)).toBe(stilled);

    await fxSwitch.click();
    await expect.poll(() => draws(page)).toBeGreaterThan(stilled + 2);
  });
});

for (const [title, setup] of [
  ["with FX off", (page: Page) => storeFx(page, "off")],
  ["under reduced motion", (page: Page) => page.emulateMedia({ reducedMotion: "reduce" })],
] as const) {
  test.describe(title, () => {
    test("draws a still frame, and draws again only on scroll or resize", async ({ page }) => {
      await watchBackground(page);
      await setup(page);
      await page.goto("/");
      await sceneDrawing(page);

      const still = await settledDraws(page);
      await page.waitForTimeout(800);
      expect(await draws(page), "idle").toBe(still);

      await scrollTo(page, 500);
      await expect.poll(() => draws(page)).toBeGreaterThan(still);
      const scrolled = await settledDraws(page);
      await page.waitForTimeout(500);
      expect(await draws(page), "after the scroll").toBe(scrolled);

      await page.setViewportSize({ width: 1000, height: 640 });
      await expect.poll(() => draws(page)).toBeGreaterThan(scrolled);
    });

    test("holds the layers still: no shift with the scroll or the pointer, and no drift of the pattern", async ({ page }) => {
      await watchBackground(page);
      await setup(page);
      await page.goto("/");
      await sceneDrawing(page);
      const first = await seen(page);
      await scrollTo(page, 700);
      await page.mouse.move(300, 300);
      await expect.poll(() => draws(page)).toBeGreaterThan(first.draws);
      await page.waitForTimeout(300);

      const after = await seen(page);
      expect(after.uniforms.uMidShift).toEqual([0, 0]);
      expect(after.uniforms.uFarShift).toEqual([0, 0]);
      expect(after.uniforms.uTime).toEqual(first.uniforms.uTime);
    });
  });
}

test.describe("the layers", () => {
  test("have the settings of DESIGN.md (Effects), in whole device pixels", async ({ page }) => {
    await watchBackground(page);
    await page.goto("/");
    await sceneDrawing(page);

    const dpr = await page.evaluate(() => devicePixelRatio);
    const grid = gridFor(dpr);
    // Far layer: noise dithered on 2 px cells at 15%. Middle layer: glyphs on 9 x 16 cells at 11%,
    // about 6% of them Red.
    expect(await uniform(page, "uFarOpacity")).toEqual([expect.closeTo(0.15, 6)]);
    expect(await uniform(page, "uMidOpacity")).toEqual([expect.closeTo(0.11, 6)]);
    expect(await uniform(page, "uRedShare")).toEqual([expect.closeTo(0.06, 6)]);
    expect(await uniform(page, "uDitherCell")).toEqual([grid.dither]);
    expect(await uniform(page, "uGlyphCell")).toEqual([grid.glyph.width, grid.glyph.height]);
    // Red is the page's Red and the ink its White (DESIGN.md, Color): #EBE7DF, oklch(0.68 0.2 27).
    const [red, green, blue] = (await uniform(page, "uInk"))!;
    expect([red, green, blue].map((value) => Math.round(value * 255))).toEqual([0xeb, 0xe7, 0xdf]);
    const accent = (await uniform(page, "uAccent"))!;
    expect(accent[0]).toBeGreaterThan(accent[1] * 2);
  });

  test("shift with the scroll, the far one less than the middle one", async ({ page }) => {
    await watchBackground(page);
    await page.goto("/");
    await sceneDrawing(page);
    await scrollTo(page, 1000);
    await expect.poll(async () => (await uniform(page, "uFarShift"))?.[1]).toBeGreaterThan(20);
    // The ease has ended, so the layers stand at their depths: 5% and 14% of the scroll.
    await expect
      .poll(async () => {
        const [far, mid] = [await uniform(page, "uFarShift"), await uniform(page, "uMidShift")];
        const dpr = await page.evaluate(() => devicePixelRatio);
        return [far![1], mid![1] / dpr];
      })
      .toEqual([expect.closeTo(50, 0), expect.closeTo(140, 0)]);
    const mid = (await uniform(page, "uMidShift"))!;
    expect(Number.isInteger(mid[0]) && Number.isInteger(mid[1])).toBe(true);
  });

  test("shift with a hovering pointer only: a touch screen has scroll parallax alone", async ({ page }, testInfo) => {
    await watchBackground(page);
    await page.goto("/");
    await sceneDrawing(page);

    if (testInfo.project.name === "laptop") {
      await page.mouse.move(1400, 100);
      await expect.poll(async () => (await uniform(page, "uMidShift"))?.[0]).toBeLessThan(-5);
      const far = (await uniform(page, "uFarShift"))!;
      const mid = (await uniform(page, "uMidShift"))!;
      expect(Math.abs(mid[0])).toBeGreaterThan(Math.abs(far[0]));
      // It returns to rest when the pointer leaves the page.
      await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent("pointerleave")));
      await expect.poll(async () => Math.abs((await uniform(page, "uMidShift"))![0])).toBeLessThan(1);
    } else {
      await page.evaluate(() =>
        dispatchEvent(new PointerEvent("pointermove", { clientX: innerWidth - 10, clientY: 10, pointerType: "touch" })),
      );
      await page.waitForTimeout(600);
      expect((await uniform(page, "uMidShift"))![0]).toBe(0);
      expect((await uniform(page, "uFarShift"))![0]).toBe(0);
      await scrollTo(page, 800);
      await expect.poll(async () => (await uniform(page, "uMidShift"))![1]).toBeGreaterThan(50);
    }
  });
});

// A task longer than 50 ms on the main thread is one the visitor can feel (NFR-05).
async function longestTask(page: Page, browser: import("@playwright/test").Browser, run: () => Promise<void>) {
  await browser.startTracing(page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] });
  await run();
  const trace = JSON.parse((await browser.stopTracing()).toString()) as {
    traceEvents: { name: string; ph: string; dur?: number; pid: number; tid: number; args?: { name?: string } }[];
  };
  const mainThreads = new Set(
    trace.traceEvents
      .filter((event) => event.name === "thread_name" && event.args?.name === "CrRendererMain")
      .map((event) => `${event.pid}:${event.tid}`),
  );
  const tasks = trace.traceEvents.filter(
    (event) => event.name === "RunTask" && event.ph === "X" && mainThreads.has(`${event.pid}:${event.tid}`),
  );
  expect(tasks.length, "tasks in the trace").toBeGreaterThan(10);
  return Math.max(...tasks.map((task) => (task.dur ?? 0) / 1000));
}

test.describe("performance", () => {
  test("scrolls through the page with the background running, with no main-thread task longer than 50 ms", async ({ page, browser }) => {
    await watchBackground(page);
    await page.goto("/");
    await sceneDrawing(page);
    // Once the scene stands: its own start, which fetches and compiles, is not what a scroll costs.
    await settledDraws(page);
    const longest = await longestTask(page, browser, async () => {
      for (const direction of [1, -1]) {
        for (let step = 0; step < 40; step++) {
          await page.evaluate((by) => scrollBy({ top: innerHeight * by, behavior: "instant" }), direction * 0.12);
          await page.waitForTimeout(50);
        }
      }
    });
    expect(longest).toBeLessThanOrEqual(50);
  });
});

test.describe("the pixels", () => {
  for (const scale of [1, 1.25, 1.5]) {
    test.describe(`at ${scale * 100}% display scaling`, () => {
      test.use({ deviceScaleFactor: scale });

      test("show the dither cells and the glyphs sharp, on whole device pixels, with no seam", async ({ page }, testInfo) => {
        // The phone's pixel ratio is its own (Lighthouse emulates 1.75), not these scalings of a desktop display.
        test.skip(testInfo.project.name === "phone" && scale === 1.25, "no phone runs at 125%");
        // The glyph field comes in patches, and a phone's screen at the field's start holds none. A tall
        // window holds enough of the field for its glyphs to be there to check.
        if (testInfo.project.name === "phone") await page.setViewportSize({ width: 390, height: 2400 });
        await watchBackground(page);
        await storeFx(page, "off");
        await page.goto("/");
        await sceneDrawing(page);
        // Only the background is in the picture.
        await page.addStyleTag({ content: "header, main, .skip-link { visibility: hidden !important }" });
        await page.waitForTimeout(250);
        const picture = await page.screenshot();
        await testInfo.attach(`background-${scale}`, { body: picture, contentType: "image/png" });

        const { data, info } = await sharp(picture).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        const grid = gridFor(scale);
        const colour = (x: number, y: number) => {
          const at = (y * info.width + x) * 3;
          return (data[at] << 16) | (data[at + 1] << 8) | data[at + 2];
        };

        // The page's Black and the far layer's one tone are the two colours of the picture that no glyph is on.
        const counts = new Map<number, number>();
        for (let y = 0; y < info.height; y += 3) {
          for (let x = 0; x < info.width; x += 3) counts.set(colour(x, y), (counts.get(colour(x, y)) ?? 0) + 1);
        }
        const [black, tone] = [...counts].sort((a, b) => b[1] - a[1]).map(([value]) => value);
        expect(black).toBe(0x120e0c);
        const plain = new Set([black, tone]);

        // Far layer: wherever two neighbouring pixels are both plain and differ, a cell ends there.
        let edges = 0;
        const misplaced: string[] = [];
        for (let y = 0; y < info.height; y++) {
          for (let x = 0; x < info.width; x++) {
            const here = colour(x, y);
            if (!plain.has(here)) continue;
            if (x > 0 && colour(x - 1, y) !== here && plain.has(colour(x - 1, y))) {
              edges++;
              if (x % grid.dither !== 0) misplaced.push(`x=${x},y=${y}`);
            }
            if (y > 0 && colour(x, y - 1) !== here && plain.has(colour(x, y - 1))) {
              edges++;
              if (y % grid.dither !== 0) misplaced.push(`x=${x},y=${y}`);
            }
          }
        }
        expect(edges, "edges between dither cells").toBeGreaterThan(1000);
        expect(misplaced.slice(0, 5), `cell edges off a ${grid.dither} px grid`).toEqual([]);

        // Middle layer: each glyph sits inside its cell, so the cell's own edge pixels carry none of its ink,
        // where a glyph drawn at another size or smeared by filtering would spill over them.
        const rate = (isEdge: (x: number, y: number) => boolean) => {
          let ink = 0;
          let all = 0;
          for (let y = 0; y < info.height; y++) {
            for (let x = 0; x < info.width; x++) {
              if (!isEdge(x, y)) continue;
              all++;
              if (!plain.has(colour(x, y))) ink++;
            }
          }
          return ink / all;
        };
        const { width: cw, height: ch } = grid.glyph;
        const inside = rate((x, y) => x % cw > 0 && x % cw < cw - 1 && y % ch > 0 && y % ch < ch - 1);
        const border = rate((x, y) => x % cw === 0 || x % cw === cw - 1 || y % ch === 0 || y % ch === ch - 1);
        expect(inside, "glyph ink in the cells").toBeGreaterThan(0.005);
        expect(border, "glyph ink on the cells' edges").toBeLessThan(inside * 0.1);
        // A hash of what was drawn, so a run that differs from the last one shows in the report.
        testInfo.annotations.push({ type: "picture", description: createHash("sha1").update(data).digest("hex").slice(0, 12) });
      });
    });
  }
});

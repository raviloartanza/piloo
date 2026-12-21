import type { Page } from "@playwright/test";
import sharp from "sharp";
import { expect, openIsland, ownLongestTask, painted, scrollByViewport, storeFx, test } from "./support";

const canvas = (page: Page) => page.locator("canvas[data-background]");
const ready = (page: Page) => expect(canvas(page)).toHaveAttribute("data-ready", "", { timeout: 20_000 });
/** Ready, and on a laptop the cat drawn too: it loads after the scene, and a still frame is only still once it is in it. */
async function readyWithCat(page: Page) {
  await ready(page);
  if (page.viewportSize()!.width >= 1024) await expect(canvas(page)).toHaveAttribute("data-cat-ready", "", { timeout: 60_000 });
}

/** Shows nothing but the background, so a screenshot is the canvas alone. A parent's opacity hides every child, whatever the child's own visibility. */
const onlyBackground = (page: Page) =>
  // The scrollbar's thumb moves with a scroll, so it is drawn clear: its gutter stays where it is.
  page.addStyleTag({
    content: "body > *:not(canvas[data-background]) { opacity: 0 !important; } html { scrollbar-color: transparent transparent !important; }",
  });

/** Pretends the tab is hidden or visible again, as the browser does when the visitor switches tabs. */
const showTab = (page: Page, visible: boolean) =>
  page.evaluate((shown) => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => !shown });
    document.dispatchEvent(new Event("visibilitychange"));
  }, visible);

/** The part of the window the cat never stands in: its left 40% on a laptop, where the hero's text is, the whole window elsewhere. */
function clearOfCat(page: Page) {
  const { width, height } = page.viewportSize()!;
  return { x: 0, y: 0, width: width >= 1024 ? Math.floor(width * 0.4) : width, height };
}

/** The share of pixels of two screenshots of one size that differ by more than a rounding. */
async function changedShare(a: Buffer, b: Buffer) {
  const [x, y] = await Promise.all([a, b].map((png) => sharp(png).removeAlpha().raw().toBuffer()));
  let changed = 0;
  for (let i = 0; i < x.length; i += 3) {
    if (Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])) > 8) changed++;
  }
  return changed / (x.length / 3);
}

test.describe("the background with WebGL", () => {
  test.use({ webgl: "on" });

  test("is one fixed canvas behind every section, that the visitor cannot reach", async ({ page }) => {
    await page.goto("/");
    await ready(page);

    await expect(canvas(page)).toHaveCount(1);
    await expect(canvas(page)).toHaveAttribute("aria-hidden", "true");
    const style = await canvas(page).evaluate((element) => {
      const { position, zIndex, pointerEvents } = getComputedStyle(element);
      const { x, y, width, height } = element.getBoundingClientRect();
      const front = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      return { position, zIndex, pointerEvents, box: [x, y, width, height], covered: front === element };
    });
    expect(style.position).toBe("fixed");
    expect(Number(style.zIndex)).toBeLessThan(0);
    expect(style.pointerEvents).toBe("none");
    expect(style.box[0]).toBe(0);
    expect(style.box[1]).toBe(0);
    expect(style.box[3]).toBe(page.viewportSize()!.height);
    expect(style.covered).toBe(false);
    // Scrolling does not move it.
    await scrollByViewport(page, 1);
    expect(await canvas(page).evaluate((element) => element.getBoundingClientRect().top)).toBe(0);
  });

  test.describe("on a screen of pixel ratio 3", () => {
    test.use({ deviceScaleFactor: 3 });

    test("draws at a pixel ratio of at most 2, and at most 1.5 on the phone", async ({ page }) => {
      // Every frame is drawn in software, at up to 2 x 2 pixels a pixel.
      test.slow();
      await page.goto("/");
      await ready(page);

      const { ratio, phone } = await canvas(page).evaluate((element: HTMLCanvasElement) => ({
        ratio: element.width / element.clientWidth,
        phone: innerWidth < 768,
      }));
      expect(ratio).toBeCloseTo(phone ? 1.5 : 2, 2);
    });
  });

  test("is in chunks of its own, fetched after the first paint, and the first load stays within 400 KB of JavaScript", async ({
    page,
  }) => {
    const scripts = new Map<string, Promise<{ bytes: number; text: string }>>();
    page.on("response", (response) => {
      if (response.request().resourceType() !== "script") return;
      scripts.set(
        response.url(),
        Promise.all([response.request().sizes(), response.text()])
          .then(([sizes, text]) => ({ bytes: sizes.responseBodySize, text }))
          // A script that arrives after the test ended is not the first load.
          .catch(() => ({ bytes: 0, text: "" })),
      );
    });
    await page.goto("/");
    await ready(page);

    const loaded = await Promise.all([...scripts].map(async ([url, entry]) => ({ url, ...(await entry) })));
    // Three.js is in chunks of its own: the scene's, and what it shares with the cat's chunk, which is made at 1024 px and wider.
    const scene = loaded.filter(({ text }) => text.includes("WebGLRenderer"));
    expect(scene.length, "the Three.js scene is in chunks of its own").toBeGreaterThan(0);

    // The server's HTML never names them: the page asks for them itself, after its first paint.
    const html = await (await page.request.get("/")).text();
    const paintedAt = await page.evaluate(() => performance.getEntriesByName("first-contentful-paint")[0].startTime);
    for (const { url } of scene) {
      const fetchedAt = await page.evaluate((name) => performance.getEntriesByType("resource").find((entry) => entry.name === name)!.startTime, url);
      expect(html).not.toContain(new URL(url).pathname);
      expect(fetchedAt).toBeGreaterThan(paintedAt);
    }

    // NFR-09: JavaScript on first load, compressed, scene included.
    const total = loaded.reduce((sum, { bytes }) => sum + bytes, 0);
    expect(total).toBeLessThanOrEqual(400 * 1024);
  });

  test("is alive with motion on, and a hidden tab pauses it", async ({ page }) => {
    test.slow();
    await page.goto("/");
    await ready(page);
    await onlyBackground(page);

    const first = await page.screenshot();
    await page.waitForTimeout(900);
    const second = await page.screenshot();
    expect(await changedShare(first, second), "particles drift").toBeGreaterThan(0.0001);

    await showTab(page, false);
    await page.waitForTimeout(700);
    const stopped = await page.screenshot();
    await page.waitForTimeout(900);
    expect(await changedShare(stopped, await page.screenshot()), "nothing moves while the tab is hidden").toBe(0);

    await showTab(page, true);
    await page.waitForTimeout(900);
    expect(await changedShare(stopped, await page.screenshot()), "it moves again").toBeGreaterThan(0.0001);
  });

  for (const [name, setup] of [
    ["FX off", (page: Page) => storeFx(page, "off")],
    ["reduced motion", (page: Page) => page.emulateMedia({ reducedMotion: "reduce" })],
  ] as const) {
    test(`draws a still frame with ${name}, the same after a scroll and a resize`, async ({ page }) => {
      // On a laptop the cat is drawn too, a little after the scene.
      test.slow();
      await setup(page);
      await page.goto("/");
      await readyWithCat(page);
      await onlyBackground(page);

      const still = await page.screenshot();
      await page.waitForTimeout(1200);
      expect(await changedShare(still, await page.screenshot()), "nothing moves").toBe(0);

      // On a laptop the cat is the hero's and scrolls away with it, so the layers are compared where it never stands.
      const clip = clearOfCat(page);
      const before = await page.screenshot({ clip });
      await scrollByViewport(page, 1);
      await page.waitForTimeout(500);
      expect(await changedShare(before, await page.screenshot({ clip })), "a scroll shifts no layer").toBe(0);

      const { width, height } = page.viewportSize()!;
      await page.setViewportSize({ width: width - 40, height });
      await page.waitForTimeout(500);
      const narrower = await page.screenshot();
      await page.waitForTimeout(700);
      expect(await changedShare(narrower, await page.screenshot()), "it is drawn again after a resize, then still").toBe(0);
    });
  }

  test.describe("at rest", () => {
    // The loop does not depend on the size, and a small canvas costs the software WebGL far less.
    test.use({ viewport: { width: 640, height: 420 } });

    test("asks for no frame at rest, and draws one still frame again after a scroll, a resize, or a change of motion", async ({
      page,
    }) => {
      test.slow();
      // Counts what the scene does: its draw calls, and the frames its loop asks the browser for (each
      // request is filed under the script it came from; the scene's chunk is found by its content).
      const key = "test:frames";
      await page.addInitScript((key) => {
        const counter = { draws: 0, requests: {} as Record<string, number> };
        Object.defineProperty(window, Symbol.for(key), { value: counter });
        for (const method of ["drawElements", "drawArrays"] as const) {
          const draw = WebGL2RenderingContext.prototype[method] as (...args: unknown[]) => void;
          WebGL2RenderingContext.prototype[method] = function (this: WebGL2RenderingContext, ...args: unknown[]) {
            counter.draws++;
            draw.apply(this, args);
          } as never;
        }
        const request = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (callback) => {
          const caller = new Error().stack?.split("\n")[2] ?? "";
          const script = caller.match(/https?:\/\/[^\s)]+?\.js/)?.[0] ?? "";
          counter.requests[script] = (counter.requests[script] ?? 0) + 1;
          return request(callback);
        };
      }, key);
      const sceneScripts = new Set<string>();
      page.on("response", (response) => {
        if (response.request().resourceType() !== "script") return;
        response
          .text()
          .then((text) => text.includes("WebGLRenderer") && sceneScripts.add(response.url()))
          .catch(() => {});
      });
      const counts = (page: Page) =>
        page.evaluate((key) => (window as never as Record<symbol, unknown>)[Symbol.for(key)], key) as Promise<{
          draws: number;
          requests: Record<string, number>;
        }>;
      const drawn = async () => (await counts(page)).draws;
      const asked = async () =>
        Object.entries((await counts(page)).requests)
          .filter(([script]) => sceneScripts.has(script))
          .reduce((sum, [, count]) => sum + count, 0);
      /** Waits until no frame has been drawn for a while, and returns the count then. */
      const atRest = async () => {
        let before = await drawn();
        for (let tries = 0; tries < 20; tries++) {
          await page.waitForTimeout(700);
          const now = await drawn();
          if (now === before) return now;
          before = now;
        }
        throw new Error("The scene never came to rest.");
      };

      await storeFx(page, "off");
      await page.goto("/");
      await ready(page);
      const still = await atRest();
      expect(still, "the still frame was drawn").toBeGreaterThan(0);
      expect(sceneScripts.size, "the scene's chunks were found").toBeGreaterThan(0);
      const requests = await asked();
      expect(requests, "the loop asked for frames while it drew").toBeGreaterThan(0);
      await page.waitForTimeout(1200);
      expect(await drawn(), "no frame at rest").toBe(still);
      expect(await asked(), "the loop asks for no frame at rest").toBe(requests);

      await scrollByViewport(page, 0.25);
      await expect.poll(drawn, { message: "a scroll draws the frame again" }).toBeGreaterThan(still);
      const scrolled = await atRest();

      const { width, height } = page.viewportSize()!;
      await page.setViewportSize({ width: width - 40, height });
      await expect.poll(drawn, { message: "a resize draws the frame again" }).toBeGreaterThan(scrolled);
      const resized = await atRest();

      // At 600 px wide the island is a phone's, which rests as the mini island: it is opened for each press, and shuts on it.
      const fxSwitch = page.getByRole("switch", { name: "FX animations" });
      await openIsland(page);
      await fxSwitch.click();
      await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
      await expect.poll(drawn, { message: "motion on runs the loop" }).toBeGreaterThan(resized + 2);
      await openIsland(page);
      await fxSwitch.click();
      await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
      const off = await atRest();
      const requestsOff = await asked();
      await page.waitForTimeout(1200);
      expect(await drawn(), "motion off comes to rest again").toBe(off);
      expect(await asked(), "and the loop stops asking").toBe(requestsOff);
    });
  });

  test("puts a pointer trail under a mouse and none under a finger", async ({ page }, testInfo) => {
    // Every call to the page waits for a frame of software WebGL.
    test.slow();
    const touch = testInfo.project.name !== "laptop";
    await page.goto("/");
    await ready(page);
    await onlyBackground(page);

    const { width, height } = page.viewportSize()!;
    const clip = { x: width * 0.3, y: height * 0.4, width: width * 0.4, height: height * 0.2 };
    const before = await page.screenshot({ clip });
    await page.waitForTimeout(500);
    const control = await changedShare(before, await page.screenshot({ clip }));

    const y = clip.y + clip.height / 2;
    if (touch) {
      await page.touchscreen.tap(clip.x + clip.width / 2, y);
      await page.waitForTimeout(500);
    } else {
      for (let step = 0; step <= 4; step++) await page.mouse.move(clip.x + (clip.width * step) / 4, y, { steps: 3 });
    }
    const after = await changedShare(before, await page.screenshot({ clip }));
    if (touch) expect(after, "a touch leaves no trail").toBeLessThan(control + 0.01);
    else expect(after, "a mouse turns the dither under it into ASCII").toBeGreaterThan(control + 0.03);
  });

  test("leaves no task of the page's own longer than 50 ms while scrolling through it", async ({ page, browser }) => {
    test.slow();
    await page.goto("/");
    await ready(page);
    await page.waitForTimeout(1500);

    await browser.startTracing(page, { categories: ["devtools.timeline"] });
    // Three screens, in steps of a quarter screen: under the 0.45 of a screen that counts as a jump.
    for (let step = 0; step < 12; step++) {
      await scrollByViewport(page, 0.25);
      await page.waitForTimeout(50);
    }
    const longest = ownLongestTask(await browser.stopTracing());
    expect(longest).toBeLessThanOrEqual(50);
  });
});

test.describe("the page without WebGL", () => {
  test("shows no background and fetches no scene", async ({ page }) => {
    const scripts: Promise<string>[] = [];
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => response.request().resourceType() === "script" && scripts.push(response.text()));
    await page.goto("/");
    await page.waitForTimeout(3500);

    await expect(canvas(page)).not.toHaveAttribute("data-ready", /.*/);
    expect(await canvas(page).evaluate((element) => getComputedStyle(element).opacity)).toBe("0");
    expect((await Promise.all(scripts)).filter((text) => text.includes("WebGLRenderer"))).toEqual([]);
    expect(errors).toEqual([]);
    // The page itself is whole.
    await expect(page.getByRole("heading", { level: 2, name: "Projects", exact: true })).toBeVisible();
  });
});

test.describe("text on the background", () => {
  test("carries a hard 1 px Black halo on all four sides", async ({ page }) => {
    await page.goto("/");
    const shadow = await page.evaluate(() => {
      const text = document.createElement("p");
      text.className = "text-halo";
      document.body.append(text);
      return getComputedStyle(text).textShadow;
    });
    // Black of DESIGN.md is oklch(0.17 0.008 50): rgb(18, 14, 12). No blur, no spread.
    // The computed shadow keeps the notation the build wrote the token in (`lab()`, `oklch()`), so each side's colour is read as painted.
    const sides: string[] = [];
    for (const [, colour, x, y] of shadow.matchAll(/([a-z-]+\([^)]*\)) (-?\d+)px (-?\d+)px 0px/g)) {
      if ((await painted(page, colour)) === "rgb(18, 14, 12)") sides.push(`${x}px ${y}px 0px`);
    }
    expect(sides.sort()).toEqual(["-1px 0px 0px", "0px -1px 0px", "0px 1px 0px", "1px 0px 0px"]);
  });
});

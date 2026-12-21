import { expect, test as base, type BrowserContext, type Page } from "@playwright/test";
import { FX_KEY, LOADER_KEY } from "../src/effects/pre-paint.ts";

export { expect };

/**
 * Every spec imports `test` from here, not from Playwright (lint says so). A new browser context
 * is a new tab session, which would show the loader and hold the page shut behind it, so each test
 * starts as a tab that has seen it. A test about the loader runs it with `test.use({ loader: "run" })`.
 *
 * The test browser draws WebGL in software, on the main thread's own time: the background's every
 * frame is a task of 100 ms or more, which would slow every other spec and move its timings. So each
 * test starts with no WebGL, the page as a visitor without it sees it, and a test about the
 * background draws it with `test.use({ webgl: "on" })`.
 */
export const test = base.extend<{ loader: "skip" | "run"; webgl: "off" | "on" }>({
  loader: ["skip", { option: true }],
  webgl: ["off", { option: true }],
  context: async ({ context, loader, webgl }, provide) => {
    if (loader === "skip") {
      await context.addInitScript((key) => sessionStorage.setItem(key, "seen"), LOADER_KEY);
    }
    if (webgl === "off") await withoutWebgl(context);
    await provide(context);
  },
});

/**
 * Makes every canvas of the context refuse WebGL. `test` does it for its own context; a test that
 * opens a context of its own with `browser.newContext` calls it, or the background draws behind
 * whatever the test measures.
 */
export const withoutWebgl = (context: BrowserContext) =>
  context.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => unknown;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.includes("webgl") ? null : getContext.call(this, type, ...rest);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });

/** The `data-entrance` states each unit went through, in order, by unit name: `wait`, `run`, `done`. */
export type Entrances = Record<string, string[]>;

/**
 * Records every change of a unit's `data-entrance` attribute (`run` while it plays, `done` once its
 * final state shows, `wait` once it is back at its hidden start state), so a test can tell a played
 * entrance from a final state set at once.
 */
export async function recordEntrances(page: Page) {
  await page.addInitScript(() => {
    const seen: Record<string, string[]> = {};
    (window as unknown as { __entrances: typeof seen }).__entrances = seen;
    const note = (element: Element) => {
      const name = element.getAttribute("data-unit");
      if (!name) return;
      // A unit back at its hidden start state has no attribute: it waits.
      (seen[name] ??= []).push(element.getAttribute("data-entrance") ?? "wait");
    };
    new MutationObserver((records) => {
      for (const record of records) note(record.target as Element);
    }).observe(document, { attributes: true, attributeFilter: ["data-entrance"], subtree: true });
  });
}

export const entrances = (page: Page) =>
  page.evaluate(() => (window as unknown as { __entrances: Entrances }).__entrances);

/**
 * Records, in order, what happens to the buttons of one unit while it plays: `built:<label>` the
 * instant a button's own build ends and its own border, fill, and shadow take over, `done:<unit>`
 * when the unit shows its final state, and `transition:<label>:<property>` for every CSS transition
 * that starts on a button, which a hand-over must never start (it would show the fill and the
 * shadow stepping to values the button already had).
 */
export async function recordButtons(page: Page, unit: string) {
  await page.addInitScript((name) => {
    const log: string[] = [];
    (window as unknown as { __buttons: string[] }).__buttons = log;
    const label = (element: Element) => (element.textContent ?? "").trim();
    const inUnit = (element: Element) => element.closest(`[data-unit="${name}"]`) !== null;
    new MutationObserver((records) => {
      for (const record of records) {
        const target = record.target as Element;
        if (record.attributeName === "data-built" && target.hasAttribute("data-built") && inUnit(target)) log.push(`built:${label(target)}`);
        if (target.getAttribute("data-unit") === name && target.getAttribute("data-entrance") === "done") log.push(`done:${name}`);
      }
    }).observe(document, { attributes: true, attributeFilter: ["data-built", "data-entrance"], subtree: true });
    document.addEventListener(
      "transitionrun",
      (event) => {
        const button = (event.target as Element).closest(".btn");
        if (button && inUnit(button)) log.push(`transition:${label(button)}:${(event as TransitionEvent).propertyName}`);
      },
      true,
    );
  }, unit);
}

export const buttonLog = (page: Page) => page.evaluate(() => (window as unknown as { __buttons: string[] }).__buttons);

/** Stores a value for the FX choice before the page's own script reads it. */
export async function storeFx(page: Page, value: string) {
  await page.addInitScript(
    ([key, stored]) => localStorage.setItem(key, stored),
    [FX_KEY, value] as const,
  );
}

/** The page has hydrated: its motion engine runs, the island has measured itself, and its droplet has handed over to it. */
export async function whenSettled(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-engine", "");
  await expect(page.locator("header")).toHaveAttribute("data-ready", "");
  await expect(page.locator("header")).toHaveAttribute("data-in", "");
}

/** Moves a held clock on (`onHeldClock`). */
export const advance = (page: Page, milliseconds: number) => page.clock.runFor(milliseconds);

/**
 * Opens the page on a clock held still, so the island's delays (100 ms to open, 300 ms to shut, 1.6 s
 * for a live activity) are exact: no test samples frames or waits on the wall clock (`CLAUDE.md`,
 * Timing in tests). The island arrives out of its droplet first, which the held clock lets pass by
 * moving 2 s, so the island rests when this returns.
 */
export async function onHeldClock(page: Page) {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-engine", "");
  await expect(page.locator("header")).toHaveAttribute("data-ready", "");
  await advance(page, 2000);
  await expect(page.locator("header")).toHaveAttribute("data-in", "");
}

/**
 * The island's box once its springs have come to rest (the host loses `data-moving`). Two equal
 * reads are no proof: on a busy runner a frame can take longer than the gap between them.
 */
export async function islandAtRest(page: Page) {
  let box = { x: 0, y: 0, width: 0, height: 0 };
  // The attribute and the box are read in one evaluation, so the box is the one of that instant.
  await expect
    .poll(async () => {
      const read = await page.locator("header").evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return { moving: element.hasAttribute("data-moving"), box: { x, y, width, height } };
      });
      box = read.box;
      return read.moving;
    })
    .toBe(false);
  return box;
}

/**
 * Whether the island opens by a tap in this window (and by a hover in the others): below 768 px, and
 * on the tablet and the phone project's touch screen at any width. The laptop project's mouse opens it
 * by a hover from 768 px.
 */
export const onTap = (page: Page) => page.viewportSize()!.width < 768 || test.info().project.use.hasTouch === true;

/**
 * Opens the island and waits until it is full and at rest. Every window rests it as the mini island:
 * a hover opens it where the window is 768 px wide at least with a mouse, a tap (a click, in a window
 * that has no touch) on its one control where it is not. An island that is full already stays as it is.
 */
export async function openIsland(page: Page) {
  await whenSettled(page);
  const header = page.locator("header");
  if ((await header.getAttribute("data-state")) !== "full") {
    if (onTap(page)) await page.getByRole("button", { name: "Open navigation" }).click();
    else await page.mouse.move(page.viewportSize()!.width / 2, 30);
  }
  await expect(header).toHaveAttribute("data-state", "full");
  return islandAtRest(page);
}

export const rect = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  });

/**
 * A CSS colour as the browser paints it, as `rgb(r, g, b)` (`rgba(r, g, b, a)` when it is not opaque).
 * A computed colour keeps the notation the build wrote the token in (`lab()` for an
 * `oklch()` token), so a test that names a colour by its channels reads it through this.
 */
export const painted = (page: Page, colour: string) =>
  page.evaluate((css) => {
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    context.fillStyle = "#000";
    context.fillStyle = css;
    context.clearRect(0, 0, 1, 1);
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${+(a / 255).toFixed(3)})`;
  }, colour);

/**
 * Scrolls, without animation, so that `edge` of a section's heading sits at `ratio` of the
 * viewport's height. A test that goes on to scroll in small steps waits 300 ms first, so the move
 * is not taken for the jump of the one before.
 */
export async function placeHeading(page: Page, id: string, edge: "top" | "bottom", ratio: number) {
  await page.evaluate(
    ([target, side, at]) => {
      const box = document.getElementById(target)!.getBoundingClientRect();
      scrollTo({ top: scrollY + (side === "top" ? box.top : box.bottom) - innerHeight * at, behavior: "instant" });
    },
    [`${id}-title`, edge, ratio] as const,
  );
}

/** Scrolls by a share of the viewport's height, without animation: positive is down. */
export const scrollByViewport = (page: Page, share: number) =>
  page.evaluate((by) => scrollBy({ top: innerHeight * by, behavior: "instant" }), share);

/**
 * Scrolls by a share of the viewport's height in small steps, 50 ms apart, as a hand on a wheel
 * does, so the page is not taken to have been scrolled past at speed.
 */
export async function scrollGently(page: Page, share: number) {
  const steps = Math.max(1, Math.ceil(Math.abs(share) / 0.04));
  for (let step = 0; step < steps; step++) {
    await scrollByViewport(page, share / steps);
    await page.waitForTimeout(50);
  }
}

/** The computed opacity of a section's title. */
export const titleOpacity = (page: Page, id: string) =>
  page.locator(`#${id}-title`).evaluate((e) => getComputedStyle(e).opacity);

/**
 * Inserts a `<script>` from another origin before `</body>` of the page's HTML, as a CDN in front of
 * the site can (a web analytics beacon, for one), and records the `error` of every script that
 * fails to load or is blocked, so a test can tell the failure happened. Returns what was recorded.
 */
export async function insertOtherOriginScript(page: Page, src: string) {
  await page.addInitScript(() => {
    const failed: string[] = [];
    Object.assign(window, { __failedScripts: failed });
    addEventListener(
      "error",
      (event) => {
        const target = event.target as HTMLScriptElement | null;
        if (target?.tagName === "SCRIPT") failed.push(target.src);
      },
      true,
    );
  });
  await page.route(
    (url) => url.pathname === "/",
    async (route) => {
      const response = await route.fetch();
      const html = (await response.text()).replace("</body>", `<script defer src="${src}"></script></body>`);
      const headers = { ...response.headers() };
      delete headers["content-length"];
      await route.fulfill({ response, headers, body: html });
    },
  );
  return () => page.evaluate(() => (window as unknown as { __failedScripts: string[] }).__failedScripts);
}

/**
 * The longest main-thread task of the page in a Chromium trace, in milliseconds, without the time a
 * frame's commit waits for the GPU. The test browser draws WebGL in software, in a process that
 * the commit waits for, so a frame of the scene counts there as a task that no GPU would make; the
 * page's own scripts, styles, and layout stay in.
 */
export function ownLongestTask(trace: Buffer) {
  type Event = { ph: string; name: string; pid: number; tid: number; ts: number; dur?: number; args?: { name?: string } };
  const events = (JSON.parse(trace.toString()) as { traceEvents: Event[] }).traceEvents;
  const mains = new Set(
    events.filter((e) => e.ph === "M" && e.name === "thread_name" && e.args?.name === "CrRendererMain").map((e) => `${e.pid}:${e.tid}`),
  );
  const onMain = events.filter((e) => e.ph === "X" && mains.has(`${e.pid}:${e.tid}`));
  const commits = onMain.filter((e) => e.name === "Commit");
  let longest = 0;
  for (const task of onMain.filter((e) => e.name === "RunTask")) {
    const end = task.ts + task.dur!;
    const waiting = commits
      .filter((c) => c.pid === task.pid && c.tid === task.tid && c.ts >= task.ts && c.ts + c.dur! <= end)
      .reduce((sum, c) => sum + c.dur!, 0);
    longest = Math.max(longest, (task.dur! - waiting) / 1000);
  }
  return longest;
}

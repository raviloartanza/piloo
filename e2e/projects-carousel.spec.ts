import { chromium, expect, test, type Page, type TestInfo } from "@playwright/test";
import sharp from "sharp";
import { entrances, recordEntrances, scrollGently, storeFx } from "./support";

const SLOTS = 10;
const host = (page: Page) => page.locator("[data-carousel]");
const cards = (page: Page) => page.locator("[data-card]");
const counter = (page: Page) => page.locator(".counter");
const stageLeft = (page: Page) => page.locator("[data-stage]").evaluate((stage) => stage.scrollLeft);
const stepOf = (page: Page) =>
  page.evaluate(() => {
    const [first, second] = document.querySelectorAll<HTMLElement>("[data-slot]");
    return second.getBoundingClientRect().left - first.getBoundingClientRect().left;
  });
const isTouch = (testInfo: { project: { name: string } }) => testInfo.project.name !== "laptop";

/** The page has played the carousel's entrance, or shown it at once. */
const whenShown = (page: Page) => expect(host(page)).toHaveAttribute("data-entrance", "done");

async function openFinal(page: Page) {
  await page.goto("/");
  await whenShown(page);
}

/**
 * Moves the carousel by hand, the way each device does: a mouse drags the row, a finger swipes it
 * (the touch events go to the browser's own scroller, which carries the swipe on and snaps).
 * `slots` is how many slots the hand goes past; the swipe is 0.9 of a slot per slot, so it passes
 * halfway and lands on the next.
 */
async function moveByHand(page: Page, slots: number, touch: boolean) {
  const box = (await cards(page).first().boundingBox())!;
  const step = await stepOf(page);
  // The middle of the screen is over the slot in front.
  const x = page.viewportSize()!.width / 2;
  const y = box.y + box.height / 2;
  const reach = -step * 0.9 * slots;
  const pieces = 10;
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let piece = 1; piece <= pieces; piece++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (reach * piece) / pieces, y }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let piece = 1; piece <= pieces; piece++) {
      await page.mouse.move(x + (reach * piece) / pieces, y);
      await page.waitForTimeout(16);
    }
    await page.mouse.up();
  }
}

test.describe("the slots", () => {
  test("are ten, each empty: a dashed frame, 'Empty slot' in a 38 px top bar, and an ASCII number", async ({ page }) => {
    await openFinal(page);
    await expect(cards(page)).toHaveCount(SLOTS);
    for (const [order, card] of (await cards(page).all()).entries()) {
      const number = String(order + 1).padStart(2, "0");
      await expect(card).toHaveAttribute("aria-label", `Slot ${order + 1} of ${SLOTS}, empty`);
      await expect(card.locator("[data-bar]")).toContainText("Empty slot");
      await expect(card.locator("[data-bar] .card-number")).toHaveText(number);
      const look = await card.evaluate((element) => {
        const frame = getComputedStyle(element, "::before");
        const bar = element.querySelector("[data-bar]")!;
        const barStyle = getComputedStyle(bar);
        return {
          frame: [frame.borderTopStyle, frame.borderTopWidth, frame.opacity],
          bar: [(bar as HTMLElement).offsetHeight, barStyle.borderBottomStyle, barStyle.borderBottomWidth],
          canvasHidden: element.querySelector("canvas")!.getAttribute("aria-hidden"),
        };
      });
      expect(look.frame, "the 2 px dashed frame").toEqual(["dashed", "2px", "1"]);
      expect(look.bar, "the top bar and its dashed rule").toEqual([38, "dashed", "2px"]);
      expect(look.canvasHidden).toBe("true");
    }
  });

  test("draw a living ASCII number of their own, and keep drawing it", async ({ page }) => {
    await openFinal(page);
    const painted = () =>
      page.locator("[data-card] canvas").first().evaluate((canvas: HTMLCanvasElement) => {
        const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
        let glyphs = 0;
        for (let at = 3; at < data.length; at += 4) if (data[at] > 0) glyphs++;
        return glyphs;
      });
    await expect.poll(painted).toBeGreaterThan(500);
    // The noise flows: the picture a moment later is not the same picture.
    const sum = () =>
      page.locator("[data-card] canvas").first().evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
    const before = await sum();
    await expect.poll(sum, { timeout: 4000 }).not.toBe(before);
  });

  test("take the sizes of Layout and Spacing: 16:10 on the laptop, min(80vw, 720px) on the tablet, 9:14 and 84vw on the phone", async ({ page }, testInfo) => {
    await openFinal(page);
    const { width, height } = (await cards(page).first().boundingBox())!;
    const viewport = page.viewportSize()!.width;
    const phone = testInfo.project.name === "phone";
    const expectedWidth = { laptop: Math.min(0.62 * viewport, 760), tablet: Math.min(0.8 * viewport, 720), phone: 0.84 * viewport }[
      testInfo.project.name
    ]!;
    // The width is the size of Layout and Spacing rounded to a whole device pixel: half a pixel at most.
    expect(Math.abs(width - expectedWidth)).toBeLessThanOrEqual(0.5);
    expect(height / width).toBeCloseTo(phone ? 14 / 9 : 10 / 16, 2);
  });

  test("never make the page scroll sideways", async ({ page }) => {
    await openFinal(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe("the counter and the level bar", () => {
  test("read 01 / 10 with both numbers the same size, and the level bar sits under the heading, 20 px above the slots", async ({ page }) => {
    await openFinal(page);
    await expect(counter(page)).toHaveText("01 / 10");
    const sizes = await counter(page).evaluate((element) => [
      getComputedStyle(element.querySelector("[data-current]")!).fontSize,
      getComputedStyle(element.querySelector("[data-total]")!).fontSize,
    ]);
    expect(sizes[0]).toBe(sizes[1]);
    const heading = (await page.locator("#projects [data-block-reveal]").boundingBox())!;
    const head = (await counter(page).boundingBox())!;
    const slot = (await cards(page).first().boundingBox())!;
    expect(head.y).toBeGreaterThan(heading.y + heading.height);
    expect(slot.y - (head.y + head.height)).toBeGreaterThan(19);
    expect(slot.y - (head.y + head.height)).toBeLessThan(26);
  });

  test("follow the slot in front: the counter counts, the ticks before it turn Red, its own Orange", async ({ page }, testInfo) => {
    await openFinal(page);
    const ticks = page.locator("[data-tick]");
    await expect(ticks).toHaveCount(SLOTS);
    await expect(ticks.first()).toHaveAttribute("data-state", "current");
    await expect(ticks.nth(1)).toHaveAttribute("data-state", "ahead");
    await moveByHand(page, 1, isTouch(testInfo));
    await expect(counter(page)).toHaveText("02 / 10");
    await expect(ticks.first()).toHaveAttribute("data-state", "past");
    await expect(ticks.nth(1)).toHaveAttribute("data-state", "current");
    await expect(page.locator("[data-announce]")).toHaveText("Slot 2 of 10");
    const colours = await ticks.evaluateAll((all) => all.slice(0, 3).map((tick) => getComputedStyle(tick).backgroundColor));
    // Red and Orange of DESIGN.md, then Line dim.
    await expect.poll(() => ticks.first().evaluate((tick) => getComputedStyle(tick).backgroundColor)).not.toBe(colours[2]);
    expect(new Set(colours).size).toBe(3);
  });

  test("keep the counter on the phone and hide the level bar there", async ({ page }, testInfo) => {
    await openFinal(page);
    await expect(counter(page)).toBeVisible();
    const bar = page.locator(".level-bar");
    if (testInfo.project.name === "phone") await expect(bar).toBeHidden();
    else await expect(bar).toBeVisible();
  });
});

test.describe("moving the carousel", () => {
  test("moves by hand: a mouse drags it on the laptop, a finger swipes it on the tablet and the phone", async ({ page }, testInfo) => {
    await openFinal(page);
    await moveByHand(page, 1, isTouch(testInfo));
    await expect(counter(page)).toHaveText("02 / 10");
    // It never rests between two slots.
    const step = await stepOf(page);
    await expect.poll(async () => Math.abs((await stageLeft(page)) - step)).toBeLessThan(1.5);
    await expect(page.locator("[data-stage]")).not.toHaveAttribute("data-dragging", "");
    // And back: the same hand the other way.
    const box = (await cards(page).nth(1).boundingBox())!;
    expect(box.x + box.width / 2).toBeCloseTo(page.viewportSize()!.width / 2, 0);
    await moveByHand(page, -1, isTouch(testInfo));
    await expect(counter(page)).toHaveText("01 / 10");
  });

  test("moves one slot on a hard throw, or several", async ({ page }, testInfo) => {
    await openFinal(page);
    await moveByHand(page, 3, isTouch(testInfo));
    await expect.poll(async () => Number((await counter(page).textContent())!.slice(0, 2))).toBeGreaterThanOrEqual(3);
  });

  test("does not move on a press that stays still", async ({ page }, testInfo) => {
    test.skip(isTouch(testInfo), "a mouse press");
    await openFinal(page);
    const box = (await cards(page).first().boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 3, box.y + box.height / 2);
    await page.mouse.up();
    await page.waitForTimeout(300);
    expect(await stageLeft(page)).toBe(0);
    await expect(counter(page)).toHaveText("01 / 10");
  });

  test("moves by the arrow keys, one slot at a time, and by Home and End", async ({ page }) => {
    await openFinal(page);
    await cards(page).first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("02 / 10");
    await expect(cards(page).nth(1)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("03 / 10");
    await page.keyboard.press("ArrowLeft");
    await expect(counter(page)).toHaveText("02 / 10");
    await page.keyboard.press("End");
    await expect(counter(page)).toHaveText("10 / 10");
    await expect(cards(page).last()).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("10 / 10");
    await page.keyboard.press("Home");
    await expect(counter(page)).toHaveText("01 / 10");
    await expect(cards(page).first()).toBeFocused();
  });

  test("reaches each slot with Tab, and the slot reached comes to the front", async ({ page }) => {
    await openFinal(page);
    await page.getByRole("switch").focus();
    for (let order = 0; order < SLOTS; order++) {
      await page.keyboard.press("Tab");
      await expect(cards(page).nth(order)).toBeFocused();
      await expect(counter(page)).toHaveText(`${String(order + 1).padStart(2, "0")} / 10`);
    }
    await expect
      .poll(async () => {
        const box = (await cards(page).last().boundingBox())!;
        return Math.round(box.x + box.width / 2 - page.viewportSize()!.width / 2);
      })
      .toBe(0);
    await page.keyboard.press("Shift+Tab");
    await expect(cards(page).nth(SLOTS - 2)).toBeFocused();
    await expect(counter(page)).toHaveText("09 / 10");
  });

  test("shows the slots that recede, dimmed and smaller, and the one in front whole", async ({ page }) => {
    await openFinal(page);
    const look = (order: number) =>
      cards(page).nth(order).evaluate((card) => {
        const style = getComputedStyle(card);
        return { transform: style.transform, dim: getComputedStyle(card, "::after").opacity };
      });
    expect((await look(0)).dim).toBe("0");
    expect((await look(0)).transform).toBe("matrix(1, 0, 0, 1, 0, 0)");
    const behind = await look(1);
    expect(Number(behind.dim)).toBeGreaterThan(0.4);
    expect(Number(behind.transform.match(/matrix\(([\d.]+)/)![1])).toBeLessThan(0.95);
  });
});

test.describe("tilting", () => {
  const frontCard = (page: Page) => cards(page).first();
  const angles = (page: Page) =>
    frontCard(page).evaluate((card) => ({
      rx: parseFloat(getComputedStyle(card).getPropertyValue("--rx") || "0"),
      ry: parseFloat(getComputedStyle(card).getPropertyValue("--ry") || "0"),
      tilting: card.hasAttribute("data-tilting"),
      transform: getComputedStyle(card).transform,
    }));

  test("turns toward a fine pointer by at most 6 degrees, and springs back flat", async ({ page }, testInfo) => {
    test.skip(isTouch(testInfo), "needs a fine pointer; the touch test below holds the counterpart");
    await openFinal(page);
    const box = (await frontCard(page).boundingBox())!;
    // The bottom right corner: the right edge turns away (positive Y), the bottom edge too (negative X).
    await page.mouse.move(box.x + box.width - 3, box.y + box.height - 3, { steps: 5 });
    await expect.poll(async () => (await angles(page)).ry).toBeGreaterThan(5);
    const corner = await angles(page);
    expect(corner.rx).toBeLessThan(-5);
    expect(Math.abs(corner.rx)).toBeLessThanOrEqual(6);
    expect(Math.abs(corner.ry)).toBeLessThanOrEqual(6);
    expect(corner.transform).toMatch(/^matrix3d/);
    // The top left corner turns the other way.
    await page.mouse.move(box.x + 3, box.y + 3, { steps: 5 });
    await expect.poll(async () => (await angles(page)).ry).toBeLessThan(-5);
    expect((await angles(page)).rx).toBeGreaterThan(5);
    // Leaving the slot lets it settle flat, with no 3D transform left on its edges.
    await page.mouse.move(box.x + box.width / 2, box.y - 80, { steps: 5 });
    await expect.poll(async () => (await angles(page)).tilting).toBe(false);
    expect((await angles(page)).transform).toBe("matrix(1, 0, 0, 1, 0, 0)");
  });

  test("keeps the slots flat on touch", async ({ page }, testInfo) => {
    test.skip(!isTouch(testInfo), "touch screens only");
    await openFinal(page);
    expect(await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)).toBe(false);
    const box = (await frontCard(page).boundingBox())!;
    await page.mouse.move(box.x + box.width - 3, box.y + box.height - 3, { steps: 5 });
    await page.waitForTimeout(400);
    const flat = await angles(page);
    expect(flat.tilting).toBe(false);
    expect(flat.transform).toBe("matrix(1, 0, 0, 1, 0, 0)");
  });

  test("does not tilt with FX off or reduced motion", async ({ page }, testInfo) => {
    test.skip(isTouch(testInfo), "needs a fine pointer");
    await storeFx(page, "off");
    await openFinal(page);
    const box = (await frontCard(page).boundingBox())!;
    await page.mouse.move(box.x + box.width - 3, box.y + box.height - 3, { steps: 5 });
    await page.waitForTimeout(400);
    expect((await angles(page)).tilting).toBe(false);
  });
});

const opacityOfCardOf = (page: Page) => cards(page).first().evaluate((card) => getComputedStyle(card).opacity);

test.describe("the entrance", () => {
  /** Records every frame strip the entrance adds, and every text the counter shows, as they happen. */
  const recordDrawing = (page: Page) =>
    page.addInitScript(() => {
      const strips: string[] = [];
      const totals: string[] = [];
      Object.assign(window, { __drawing: { strips, totals } });
      new MutationObserver((records) => {
        // Only what the entrance does: the page's own markup is parsed with its final text.
        if (document.querySelector("[data-carousel]")?.getAttribute("data-entrance") !== "run") return;
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (node instanceof Element && node.hasAttribute("data-frame-strip")) strips.push(node.getAttribute("data-frame-strip")!);
          }
          const target = record.target as Element;
          if (target.closest?.("[data-total]") && target.textContent) totals.push(target.textContent);
        }
      }).observe(document, { childList: true, subtree: true, characterData: true });
    });
  const drawing = (page: Page) =>
    page.evaluate(() => (window as unknown as { __drawing: { strips: string[]; totals: string[] } }).__drawing);

  test("draws each frame clockwise on the slots in view, slides them in, types the numbers, and counts the counter", async ({ page }) => {
    await recordEntrances(page);
    await recordDrawing(page);
    await page.goto("/");
    await expect.poll(async () => (await entrances(page))["projects-carousel"]).toEqual(["run", "done"]);
    const { strips, totals } = await drawing(page);
    // Four strips for each slot that was on screen, each in the order top, right, bottom, left.
    expect(strips.length).toBeGreaterThanOrEqual(4);
    expect(strips.length % 4).toBe(0);
    for (let first = 0; first < strips.length; first += 4) expect(strips.slice(first, first + 4)).toEqual(["top", "right", "bottom", "left"]);
    // The strips are gone when the frame is whole, and the real frame has taken over.
    await expect(page.locator("[data-frame-strip]")).toHaveCount(0);
    await expect(page.locator("[data-card][data-framed]")).toHaveCount(0);
    // The counter counted up to 10, never back.
    expect(totals.length).toBeGreaterThan(3);
    expect(totals.at(-1)).toBe("10");
    expect(totals[0]).not.toBe("10");
    expect(totals).toEqual([...totals].sort());
    // Everything is where it rests: no slide left over, nothing hidden.
    for (const card of await cards(page).all()) {
      expect(await card.evaluate((element) => getComputedStyle(element.parentElement!).transform)).toBe("none");
      expect(await card.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
    }
    await expect(counter(page)).toHaveText("01 / 10");
  });

  test("plays again each time the carousel comes back into view, and waits at its start state once wholly out of it", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await expect.poll(async () => (await entrances(page))["projects-carousel"]).toEqual(["run", "done"]);
    await page.waitForTimeout(300);
    const states = async () => (await entrances(page))["projects-carousel"];
    const opacityOfCard = () => cards(page).first().evaluate((card) => getComputedStyle(card).opacity);

    // Wholly out of view below: back at its start state, nothing of it showing.
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect.poll(states).toEqual(["run", "done", "wait"]);
    await page.evaluate(() => {
      const box = document.querySelector("[data-carousel]")!.getBoundingClientRect();
      scrollTo({ top: scrollY + box.bottom + innerHeight * 0.1, behavior: "instant" });
    });
    await page.waitForTimeout(300);
    expect(await opacityOfCard()).toBe("0");

    // Back up, in small steps, as a hand on a wheel: its bottom reaches 12% of the viewport and it plays.
    const bottomShare = () =>
      page.evaluate(() => document.querySelector("[data-carousel]")!.getBoundingClientRect().bottom / innerHeight);
    expect(await bottomShare()).toBeCloseTo(-0.1, 1);
    await scrollGently(page, -0.2);
    expect(await states()).toEqual(["run", "done", "wait"]);
    await scrollGently(page, -0.1);
    await expect.poll(states).toEqual(["run", "done", "wait", "run", "done"]);
    expect(await opacityOfCard()).toBe("1");
  });

  test("shows its final state at once with FX off, with no strips and no waiting", async ({ page }) => {
    await storeFx(page, "off");
    await recordEntrances(page);
    await recordDrawing(page);
    await openFinal(page);
    expect((await entrances(page))["projects-carousel"]).toEqual(["done"]);
    expect((await drawing(page)).strips).toEqual([]);
    await expect(counter(page)).toHaveText("01 / 10");
    expect(await cards(page).first().evaluate((card) => getComputedStyle(card, "::before").opacity)).toBe("1");
  });

  test("shows its final state at once under the reduced-motion preference", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await recordEntrances(page);
    await openFinal(page);
    expect((await entrances(page))["projects-carousel"]).toEqual(["done"]);
    await expect(page.locator("[data-card] canvas").first()).toBeVisible();
    // The carousel still moves, by a jump instead of a glide.
    await cards(page).first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("02 / 10");
  });

  test("shows the final state of a carousel that is first reached in a jump", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await expect.poll(async () => (await entrances(page))["projects-carousel"]).toEqual(["run", "done"]);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(400);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(async () => (await entrances(page))["projects-carousel"]).toEqual(["run", "done", "wait", "done"]);
    expect(await opacityOfCardOf(page)).toBe("1");
  });

  test("shows the carousel whole to a keyboard that lands in it before the entrance has played", async ({ page }) => {
    // The page opens with the carousel under its start state; focus inside it shows it whole, even
    // when the focus comes before the carousel's code has arrived.
    await recordEntrances(page);
    await page.addInitScript(() => addEventListener("DOMContentLoaded", () => document.querySelector<HTMLElement>("[data-card]")?.focus()));
    await openFinal(page);
    await expect(counter(page)).toHaveText("01 / 10");
    // It shows at once and never plays: no state but `done`, however many times it is set.
    const states = (await entrances(page))["projects-carousel"];
    expect(states.length).toBeGreaterThan(0);
    expect(states.filter((state) => state !== "done")).toEqual([]);
    expect(await opacityOfCardOf(page)).toBe("1");
  });

  test("shows the slots as they are when the carousel's code does not arrive", async ({ page }) => {
    await page.route("**/_next/static/chunks/*.js", async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      // The chunk that holds the carousel's effects is the one that names its unit.
      if (body.includes('"projects-carousel"')) return route.abort();
      return route.fulfill({ response, body });
    });
    await openFinal(page);
    await expect(cards(page)).toHaveCount(SLOTS);
    expect(await opacityOfCardOf(page)).toBe("1");
    await expect(counter(page)).toHaveCSS("opacity", "1");
  });
});

/**
 * A display's own scaling. Playwright's `deviceScaleFactor` only enlarges what the page drew at one
 * pixel per CSS pixel, so its edges sit between device pixels and show seams a real 125% or 150%
 * display does not have; a browser started with `--force-device-scale-factor` lays the page out in
 * device pixels the way a real display does.
 */
async function onDisplayScaledTo(scale: number, baseURL: string, run: (page: Page) => Promise<void>) {
  const browser = await chromium.launch({ args: [`--force-device-scale-factor=${scale}`, "--window-size=1440,900"] });
  try {
    const context = await browser.newContext({ viewport: null, baseURL });
    const page = await context.newPage();
    await run(page);
  } finally {
    await browser.close();
  }
}

/**
 * The frame: every row of a vertical edge, and every column of a horizontal one, holds the same
 * whole number of device pixels of the line colour where a dash is drawn, on all four sides; and
 * the number's canvas holds exactly one device pixel per device pixel of the screen.
 */
async function expectNoSeams(page: Page, scale: number, testInfo: TestInfo) {
  await storeFx(page, "off");
  await openFinal(page);
  expect(await page.evaluate(() => devicePixelRatio)).toBe(scale);
  const canvas = page.locator("[data-card] canvas").first();
  await expect
    .poll(() =>
      canvas.evaluate((element: HTMLCanvasElement) => {
        const { data } = element.getContext("2d")!.getImageData(0, 0, element.width, element.height);
        return data.some((value, at) => at % 4 === 3 && value > 0);
      }),
    )
    .toBe(true);
  const { width, height, boxWidth, boxHeight } = await canvas.evaluate((element: HTMLCanvasElement) => ({
    width: element.width,
    height: element.height,
    boxWidth: element.clientWidth,
    boxHeight: element.clientHeight,
  }));
  expect(width).toBe(Math.round(boxWidth * scale));
  expect(height).toBe(Math.round(boxHeight * scale));

  const card = (await cards(page).first().boundingBox())!;
  const margin = 8;
  // The clip starts and ends on device pixels, or the screenshot is resampled.
  const left = Math.floor((card.x - margin) * scale) / scale;
  const top = Math.floor((card.y - margin) * scale) / scale;
  const clip = {
    x: left,
    y: top,
    width: Math.ceil((card.x + card.width + margin - left) * scale) / scale,
    height: Math.ceil((card.y + card.height + margin - top) * scale) / scale,
  };
  const picture = await page.screenshot({ clip });
  await testInfo.attach(`slot-${scale}`, { body: picture, contentType: "image/png" });
  const { data, info } = await sharp(picture).raw().toBuffer({ resolveWithObject: true });
  const bright = (x: number, y: number) => data[(y * info.width + x) * info.channels] > 50;
  const outer = Math.round(margin * scale);
  const reach = Math.round(5 * scale);
  // 2 px, rounded down to device pixels as a border is: 2 at 125%, 3 at 150%.
  const thickness = Math.floor(2 * scale);
  const tallies = {
    left: new Map<number, number>(),
    right: new Map<number, number>(),
    top: new Map<number, number>(),
    bottom: new Map<number, number>(),
  };
  const note = (side: keyof typeof tallies, count: number) => count && tallies[side].set(count, (tallies[side].get(count) ?? 0) + 1);
  // The corners and the dash ends are left out: rows and columns from 24 css px inside the corner.
  const inset = Math.round(24 * scale);
  for (let y = outer + inset; y < info.height - outer - inset; y++) {
    let leftCount = 0;
    let rightCount = 0;
    for (let x = outer - 2; x < outer + reach; x++) leftCount += bright(x, y) ? 1 : 0;
    for (let x = info.width - outer - reach; x < info.width - outer + 2; x++) rightCount += bright(x, y) ? 1 : 0;
    note("left", leftCount);
    note("right", rightCount);
  }
  for (let x = outer + inset; x < info.width - outer - inset; x++) {
    let topCount = 0;
    let bottomCount = 0;
    for (let y = outer - 2; y < outer + reach; y++) topCount += bright(x, y) ? 1 : 0;
    for (let y = info.height - outer - reach; y < info.height - outer + 2; y++) bottomCount += bright(x, y) ? 1 : 0;
    note("top", topCount);
    note("bottom", bottomCount);
  }
  for (const [side, tally] of Object.entries(tallies)) {
    const drawn = [...tally.values()].reduce((sum, rows) => sum + rows, 0);
    expect(drawn, `${side} edge has dashes`).toBeGreaterThan(50);
    expect((tally.get(thickness) ?? 0) / drawn, `${side} edge: rows of exactly ${thickness} device pixels, ${JSON.stringify([...tally])}`).toBeGreaterThan(0.95);
  }
}

test.describe("at 100% display scaling", () => {
  test("keeps the frame and the ASCII number free of seams", async ({ page }, testInfo) => {
    await expectNoSeams(page, 1, testInfo);
  });
});

for (const scale of [1.25, 1.5]) {
  test.describe(`at ${scale * 100}% display scaling`, () => {
    test("keeps the frame and the ASCII number free of seams", async ({ baseURL }, testInfo) => {
      test.skip(testInfo.project.name !== "laptop", "a desktop display has these scalings; the touch sizes are checked at 100%");
      await onDisplayScaledTo(scale, baseURL!, (page) => expectNoSeams(page, scale, testInfo));
    });
  });
}

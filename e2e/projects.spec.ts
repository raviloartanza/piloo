import type { BrowserContext, Page } from "@playwright/test";
import { entrances, expect, openIsland, placeHeading, recordEntrances, scrollGently, storeFx, test, whenSettled } from "./support";

// Projects as a ring of ten slots (DESIGN.md, Effects, Ring Carousel 3D). The ring is reached
// through its DOM, never through a global.

const NAME = "Piloo, opens piloo.site in a new tab";
const ring = (page: Page) => page.locator("[data-ring]");
const stage = (page: Page) => page.locator("[data-ring-stage]");
const link = (page: Page) => page.getByRole("link", { name: NAME });
const counter = (page: Page) => page.locator("[data-counter]");
const settled = (page: Page) => expect(page.locator("[data-projects]")).toHaveAttribute("data-entrance", "done");

/** Scrolls, without animation, so that the Projects section's top is the top of the view: the page puts the hero above it. */
const showRing = (page: Page) =>
  page.evaluate(() => scrollTo({ top: document.getElementById("projects")!.getBoundingClientRect().top + scrollY, behavior: "instant" }));

/** A stand-in for the site the card opens, so the test needs no network. */
async function stubSite(context: BrowserContext) {
  await context.route("https://piloo.site/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>piloo.site</title>" }),
  );
}

/** How many tabs the page has opened. */
function countTabs(context: BrowserContext) {
  let opened = 0;
  context.on("page", () => opened++);
  return () => opened;
}

/** The distance one slot takes in the scroller, read from the snap markers. */
const step = (page: Page) =>
  page.locator(".ring-snap").evaluateAll((marks) => (marks[1] as HTMLElement).offsetLeft - (marks[0] as HTMLElement).offsetLeft);

/** The scroller has come to rest: its position has not changed over 250 ms. */
async function rest(page: Page) {
  let last = NaN;
  await expect
    .poll(async () => {
      const now = await stage(page).evaluate((e) => e.scrollLeft);
      const still = now === last;
      last = now;
      return still;
    }, { intervals: [250] })
    .toBe(true);
  return stage(page).evaluate((e) => e.scrollLeft);
}

/** A point on a slot's card that no other slot covers, where a pointer or a finger lands on that slot. */
const pointOn = (page: Page, index: number) =>
  page.evaluate((i) => {
    const slot = document.querySelectorAll("[data-slot]")[i];
    const card = slot.querySelector(".card")!.getBoundingClientRect();
    const y = card.top + card.height / 2;
    for (let x = Math.min(card.right, innerWidth) - 2; x > Math.max(card.left, 0); x -= 2) {
      if (document.elementFromPoint(x, y)?.closest("[data-slot]") === slot) return { x, y };
    }
    return null;
  }, index);

async function tap(page: Page, point: { x: number; y: number }, touch: boolean) {
  if (touch) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
}

test.describe("with motion on", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await showRing(page);
    await settled(page);
  });

test.describe("structure", () => {
  test("is a labelled carousel of ten slides, each named by its place", async ({ page }) => {
    await expect(ring(page)).toHaveAttribute("role", "region");
    await expect(ring(page)).toHaveAttribute("aria-roledescription", "carousel");
    await expect(ring(page)).toHaveAttribute("aria-label", "Projects");

    const slides = page.locator("[data-slot]");
    await expect(slides).toHaveCount(10);
    for (let i = 0; i < 10; i++) {
      const slide = slides.nth(i);
      await expect(slide).toHaveAttribute("role", "group");
      await expect(slide).toHaveAttribute("aria-roledescription", "slide");
      await expect(slide).toHaveAttribute("aria-label", `${i + 1} of 10`);
    }
  });

  test("makes slot 1 one link to the application, and leaves the nine others empty", async ({ page }) => {
    await expect(link(page)).toHaveCount(1);
    await expect(link(page)).toHaveAttribute("href", "https://piloo.site");
    await expect(link(page)).toHaveAttribute("target", "_blank");
    await expect(link(page)).toHaveAttribute("rel", "noopener noreferrer");
    // The strip reads `01 PILOO`, with the host at the right.
    await expect(link(page).locator(".card-bar")).toContainText("01");
    await expect(link(page).locator(".card-bar")).toContainText("Piloo");
    await expect(link(page).locator(".card-bar")).toContainText("piloo.site");
    expect(await page.locator("[data-slot] a").count()).toBe(1);

    const empty = page.locator(".card-empty");
    await expect(empty).toHaveCount(9);
    await expect(empty.nth(0).locator(".card-bar")).toContainText("Empty slot");
    await expect(empty.nth(0).locator(".card-bar")).toContainText("--");
  });

  test("shows the counter and the tick bar at slot 1", async ({ page }) => {
    await expect(counter(page)).toHaveText("01 / 10");
    const ticks = page.locator("[data-ticks] > i");
    await expect(ticks).toHaveCount(10);
    await expect(ticks.nth(0)).toHaveAttribute("data-tick", "now");
    // The tick bar shows on the laptop, the tablet, and the phone.
    await expect(page.locator("[data-ticks]")).toBeVisible();
    await expect(counter(page)).toBeVisible();
  });

  test("keeps the tick bar on the counter's row at every width, all ten ticks apart, never wrapping or overflowing", async ({ page }) => {
    const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
    for (const width of [1100, 640, 561, 560, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.locator("[data-ticks]"), `${width} px`).toBeVisible();
      const ticks = await box("[data-ticks]");
      const count = await box("[data-counter]");
      const foot = await box(".ring-foot");
      // One row: the bar sits right of the counter, centred on it, inside the row.
      expect(ticks.x, `${width} px: right of the counter`).toBeGreaterThanOrEqual(count.x + count.width);
      expect(Math.abs(ticks.y + ticks.height / 2 - (count.y + count.height / 2)), `${width} px: on the counter's row`).toBeLessThanOrEqual(1);
      expect(ticks.x + ticks.width, `${width} px: inside the row`).toBeLessThanOrEqual(foot.x + foot.width + 0.5);
      expect(ticks.width, `${width} px: at most 360 px`).toBeLessThanOrEqual(360.5);
      // It fills what the counter leaves, up to 360 px.
      const room = foot.x + foot.width - (count.x + count.width);
      expect(ticks.width, `${width} px: fills the row`).toBeGreaterThanOrEqual(Math.min(360, room - 40));
      // Ten ticks, each wide enough to read and set apart from the next.
      const edges = await page.locator("[data-ticks] > i").evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right, r.height]));
      expect(edges).toHaveLength(10);
      edges.forEach(([left, right, height], index) => {
        expect(right - left, `${width} px: tick ${index} width`).toBeGreaterThanOrEqual(14);
        expect(height, `${width} px: tick ${index} height`).toBeGreaterThanOrEqual(6);
        if (index > 0) expect(left - edges[index - 1][1], `${width} px: gap before tick ${index}`).toBeGreaterThanOrEqual(2.9);
      });
      // The page does not scroll sideways.
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${width} px: no overflow`).toBe(true);
    }
  });

  test("sizes the cards for the device", async ({ page }, testInfo) => {
    const box = await page.locator("[data-slot]").first().locator(".card").evaluate((e) => {
      const { width, height } = e.getBoundingClientRect();
      return { width, height, viewport: innerWidth };
    });
    const { width, height, viewport } = box;
    const name = testInfo.project.name;
    // 1440: min(52vw, 720px); 820: min(64vw, 600px); 390: 68vw at 9:14.
    const expected = name === "laptop" ? Math.min(0.52 * viewport, 720) : name === "tablet" ? Math.min(0.64 * viewport, 600) : 0.68 * viewport;
    expect(width).toBeCloseTo(expected, 0);
    expect(height / width).toBeCloseTo(name === "phone" ? 14 / 9 : 10 / 16, 2);
  });

  test("keeps the front card flat: its computed transform is none", async ({ page }) => {
    const transforms = await page.locator("[data-slot]").first().evaluate((slot) => [
      getComputedStyle(slot).transform,
      getComputedStyle(slot.querySelector(".card")!).transform,
    ]);
    expect(transforms).toEqual(["none", "none"]);
    // The rest of the ring is turned away.
    expect(await page.locator("[data-slot]").nth(1).evaluate((e) => getComputedStyle(e).transform)).not.toBe("none");
  });
});

test.describe("keyboard", () => {
  test("steps one slot with the arrow keys and jumps with Home and End", async ({ page }) => {
    await stage(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("02 / 10");
    await expect(page.locator("[data-ticks] > i").nth(1)).toHaveAttribute("data-tick", "now");
    await expect(page.locator("[data-ticks] > i").nth(0)).toHaveAttribute("data-tick", "past");
    await page.keyboard.press("ArrowLeft");
    await expect(counter(page)).toHaveText("01 / 10");

    await page.keyboard.press("End");
    await expect(counter(page)).toHaveText("10 / 10");
    await page.keyboard.press("Home");
    await expect(counter(page)).toHaveText("01 / 10");
  });

  test("reaches the front card's link with Tab, and a focus on the link brings its slot to the front", async ({ page }) => {
    await stage(page).focus();
    await page.keyboard.press("Tab");
    await expect(link(page)).toBeFocused();

    // Turned away to the last slot, the link is on a side card; focusing it brings it back.
    await stage(page).focus();
    await page.keyboard.press("End");
    await expect(counter(page)).toHaveText("10 / 10");
    await link(page).focus();
    await expect(counter(page)).toHaveText("01 / 10");
    // It comes to rest on the slot itself, flat.
    await expect.poll(() => page.locator("[data-slot]").first().evaluate((e) => getComputedStyle(e).transform)).toBe("none");
  });
});

test.describe("loop", () => {
  /**
   * The ring has come to rest on slot `number`: the counter says so, that slot's card is flat, and the
   * scroller has been put back in the middle of its three turns, from where it can go on either way.
   */
  async function expectRestingOn(page: Page, number: number) {
    const label = `${String(number).padStart(2, "0")} / 10`;
    await expect(counter(page)).toHaveText(label);
    await rest(page);
    const unit = await step(page);
    await expect
      .poll(() =>
        page.evaluate(
          ([index, size]) => {
            const scroller = document.querySelector<HTMLElement>("[data-ring-stage]")!;
            const slot = document.querySelectorAll("[data-slot]")[index];
            return {
              transform: getComputedStyle(slot).transform,
              turn: Math.floor(scroller.scrollLeft / (size * 10)),
              onSlot: scroller.scrollLeft % size,
            };
          },
          [number - 1, unit] as const,
        ),
      )
      .toEqual({ transform: "none", turn: 1, onSlot: 0 });
    await expect(counter(page)).toHaveText(label);
  }

  test("goes back from 01 to 10, and forward from 10 to 01", async ({ page }) => {
    await stage(page).focus();
    await page.keyboard.press("ArrowLeft");
    await expectRestingOn(page, 10);
    await page.keyboard.press("ArrowRight");
    await expectRestingOn(page, 1);
    // And again the other way round: past the end first.
    await page.keyboard.press("End");
    await expectRestingOn(page, 10);
    await page.keyboard.press("ArrowRight");
    await expectRestingOn(page, 1);
  });

  test("rests on the right slot after every step of more than a turn, both ways", async ({ page }) => {
    // Twenty-two steps, each waited out to its rest.
    test.slow();
    await stage(page).focus();
    let at = 0;
    for (const delta of [1, -1]) {
      for (let i = 0; i < 11; i++) {
        await page.keyboard.press(delta > 0 ? "ArrowRight" : "ArrowLeft");
        at = (at + delta + 10) % 10;
        await expectRestingOn(page, at + 1);
      }
    }
  });

  test("turns more than once round in a row, forward and back", async ({ page }) => {
    await stage(page).focus();
    for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowRight");
    await expectRestingOn(page, 3);
    for (let i = 0; i < 25; i++) await page.keyboard.press("ArrowLeft");
    await expectRestingOn(page, 8);
    for (let i = 0; i < 23; i++) await page.keyboard.press("ArrowRight");
    await expectRestingOn(page, 1);
  });
});

test.describe("pointer", () => {
  test("opens the application in a new tab from the front card, with no link to the opener", async ({ page, context }) => {
    await stubSite(context);
    const [tab] = await Promise.all([context.waitForEvent("page"), link(page).click()]);
    await tab.waitForLoadState();
    expect(tab.url()).toBe("https://piloo.site/");
    expect(await tab.evaluate(() => window.opener)).toBeNull();
    expect(page.url()).toContain("127.0.0.1");
  });

  test("brings a side card to the front on a click and opens nothing", async ({ page, context }, testInfo) => {
    await stubSite(context);
    const opened = countTabs(context);
    const touch = testInfo.project.name !== "laptop";
    const point = await pointOn(page, 1);
    expect(point, "slot 2 shows somewhere").not.toBeNull();
    await tap(page, point!, touch);
    await expect(counter(page)).toHaveText("02 / 10");
    await rest(page);
    expect(opened()).toBe(0);

    // Slot 1 is now a side card: a click on it only brings it back.
    const back = await pointOn(page, 0);
    expect(back, "slot 1 shows somewhere").not.toBeNull();
    await tap(page, back!, touch);
    await expect(counter(page)).toHaveText("01 / 10");
    await rest(page);
    expect(opened()).toBe(0);
  });

  test("turns with a swipe and rests on a slot, and a swipe that starts on the front card opens nothing", async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name === "laptop", "a swipe is the touch screens'");
    await stubSite(context);
    const opened = countTabs(context);
    const unit = await step(page);
    const cdp = await context.newCDPSession(page);
    const box = (await stage(page).boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    // A finger drawn to the left from the middle of the front card, past half a slot, turns the ring forward.
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 12; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - (i * 0.7 * unit) / 12, y }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    const resting = await rest(page);
    expect(resting % unit).toBeLessThan(1.5);
    await expect(counter(page)).not.toHaveText("01 / 10");
    expect(opened()).toBe(0);
    expect(page.url()).toContain("127.0.0.1");
  });

  test("throws the ring with a mouse drag, rests on a slot, and opens nothing", async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a mouse drag is the laptop's");
    await stubSite(context);
    const opened = countTabs(context);
    const unit = await step(page);

    // A drag that starts and ends on the front card.
    await page.mouse.move(720, 450);
    await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(720 - i * 3, 450);
    await expect(stage(page)).toHaveAttribute("data-dragging", "");
    await page.mouse.move(720, 450);
    await page.mouse.up();
    await rest(page);
    expect(opened()).toBe(0);
    await expect(counter(page)).toHaveText("01 / 10");

    // A long drag to the left: the ring is thrown, and rests on a whole slot.
    await page.mouse.move(900, 450);
    await page.mouse.down();
    for (let i = 1; i <= 20; i++) {
      await page.mouse.move(900 - i * 30, 450);
      await page.waitForTimeout(16);
    }
    await page.mouse.up();
    const resting = await rest(page);
    expect(opened()).toBe(0);
    expect(resting % unit).toBeLessThan(1.5);
    await expect(counter(page)).not.toHaveText("01 / 10");
    await expect(stage(page)).not.toHaveAttribute("data-dragging", "");
  });
});

test.describe("empty slots", () => {
  test("draw their number in a dashed card, living only while on screen", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "the redraw does not depend on the device");
    await stage(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("02 / 10");
    await rest(page);

    const card = page.locator("[data-slot]").nth(1).locator(".card");
    expect(await card.evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe("dashed");
    // 94% of Panel, so the cards behind do not show through.
    expect(await card.evaluate((e) => getComputedStyle(e).backgroundColor)).toMatch(/\/ 0\.94\)$/);

    const canvas = card.locator("canvas");
    await expect(canvas).toHaveAttribute("aria-hidden", "true");
    const drawn = () =>
      canvas.evaluate((c: HTMLCanvasElement) => {
        const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
        let lit = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) lit++;
        return { lit, picture: c.toDataURL() };
      });
    const first = await drawn();
    expect(first.lit).toBeGreaterThan(200);
    // Living: the picture changes while the card is on screen.
    await expect.poll(async () => (await drawn()).picture).not.toBe(first.picture);

    // Off screen, nothing is redrawn.
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(600);
    const away = (await drawn()).picture;
    await page.waitForTimeout(700);
    expect((await drawn()).picture).toBe(away);
  });
});

test.describe("entrance", () => {
  test("plays when the ring comes into view and each time it comes back", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    // The hero fills the first screen: the ring waits at its start state.
    expect((await entrances(page)).ring ?? []).toEqual([]);

    // Down: it plays once its top has come up to 88% of the view.
    await placeHeading(page, "projects", "top", 0.95);
    await page.waitForTimeout(300);
    await scrollGently(page, 0.7);
    await expect.poll(async () => (await entrances(page)).ring).toEqual(["run", "done"]);
    // It ends with nothing left of its start state on the cards.
    await expect(page.locator(".frame-strip")).toHaveCount(0);
    expect(await page.locator("[data-slot]").first().evaluate((e) => getComputedStyle(e.querySelector(".card")!).opacity)).toBe("1");

    // Wholly out of view below: back at its start state, and it plays again on the way up.
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect.poll(async () => (await entrances(page)).ring.at(-1)).toBe("wait");
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const { bottom } = document.querySelector("[data-projects]")!.getBoundingClientRect();
      scrollBy({ top: bottom + innerHeight * 0.1, behavior: "instant" });
    });
    await page.waitForTimeout(300);
    await scrollGently(page, -0.4);
    await expect.poll(async () => (await entrances(page)).ring.filter((state) => state === "run").length).toBe(2);
    await expect.poll(async () => (await entrances(page)).ring.at(-1)).toBe("done");
  });
});

test.describe("when FX is switched", () => {
  test("turns into the plain row when FX goes off, and back into the ring when it comes on, where it stood", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await stage(page).focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("03 / 10");
    await rest(page);

    const fxSwitch = page.getByRole("switch", { name: "FX animations" });
    await openIsland(page);
    await fxSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(ring(page)).toHaveAttribute("data-ring", "flat");
    await expect(counter(page)).toHaveText("03 / 10");

    await openIsland(page);
    await fxSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expect(ring(page)).toHaveAttribute("data-ring", "3d");
    await expect(counter(page)).toHaveText("03 / 10");
    await stage(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("04 / 10");
    expect(errors).toEqual([]);
  });
});

test.describe("while turning", () => {
  test("keeps every task of the page's main thread under 50 ms of CPU time", async ({ page }, testInfo) => {
    // The trace's thread time is the time a task ran, not the time it took on a busy machine, so the
    // check does not move with the load of the runner. The trace itself slows the page a little.
    const browser = page.context().browser()!;
    await browser.startTracing(page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] });
    await stage(page).focus();
    for (const key of ["ArrowRight", "ArrowRight", "ArrowRight", "End", "Home"]) {
      await page.keyboard.press(key);
      await page.waitForTimeout(450);
    }
    if (testInfo.project.name === "laptop") {
      await page.mouse.move(900, 450);
      await page.mouse.down();
      for (let i = 1; i <= 24; i++) {
        await page.mouse.move(900 - i * 24, 450);
        await page.waitForTimeout(16);
      }
      await page.mouse.up();
    }
    await rest(page);
    const { traceEvents } = JSON.parse((await browser.stopTracing()).toString()) as {
      traceEvents: { name: string; ph: string; tid: number; pid: number; tdur?: number }[];
    };

    // The page's main thread is the one that runs its animation frames.
    const frames = new Map<string, number>();
    for (const e of traceEvents) if (e.name === "FireAnimationFrame") frames.set(`${e.pid}:${e.tid}`, (frames.get(`${e.pid}:${e.tid}`) ?? 0) + 1);
    const [main] = [...frames.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
    expect(main, "the page ran animation frames").toBeDefined();
    const tasks = traceEvents.filter((e) => e.name === "RunTask" && e.ph === "X" && `${e.pid}:${e.tid}` === main);
    expect(tasks.length).toBeGreaterThan(50);
    // A task that was still running when the trace stopped has no thread time: it is left out, and
    // the trace must still carry it for most.
    const timed = tasks.filter((e) => e.tdur !== undefined);
    expect(timed.length, "the trace carries thread time").toBeGreaterThan(tasks.length * 0.8);
    const longest = Math.max(...timed.map((e) => e.tdur! / 1000));
    expect(longest).toBeLessThan(50);
  });
});


});

test.describe("without the page's own motion", () => {
  for (const [name, setup] of [
    ["with FX off", (page: Page) => storeFx(page, "off")],
    ["under reduced motion", async () => {}],
  ] as const) {
    test.describe(name, () => {
      if (name === "under reduced motion") test.use({ reducedMotion: "reduce" });

      test("is a plain flat row that scrolls, drags, and answers the keyboard", async ({ page }, testInfo) => {
        await setup(page);
        await page.goto("/");
        await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
        await showRing(page);
        await expect(ring(page)).toHaveAttribute("data-ring", "flat");
        await expect(counter(page)).toHaveText("01 / 10");

        // A row wider than its window: it scrolls.
        expect(await stage(page).evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
        // The front card stands in the middle of the view, flat.
        const centre = await page.locator("[data-slot]").first().locator(".card").evaluate((e) => {
          const { left, width } = e.getBoundingClientRect();
          return left + width / 2;
        });
        expect(Math.abs(centre - (await page.evaluate(() => document.documentElement.clientWidth / 2)))).toBeLessThan(1);

        await stage(page).focus();
        await page.keyboard.press("ArrowRight");
        await expect(counter(page)).toHaveText("02 / 10");
        await page.keyboard.press("End");
        await expect(counter(page)).toHaveText("10 / 10");
        await page.keyboard.press("Home");
        await expect(counter(page)).toHaveText("01 / 10");
        await page.keyboard.press("Tab");
        await expect(link(page)).toBeFocused();

        if (testInfo.project.name === "laptop") {
          await page.mouse.move(900, 450);
          await page.mouse.down();
          for (let i = 1; i <= 20; i++) await page.mouse.move(900 - i * 30, 450);
          await page.mouse.up();
          await expect(counter(page)).not.toHaveText("01 / 10");
        }
      });
    });
  }
});

test.describe("without scripts", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the card, the counter, and the tick bar as the server renders them", async ({ page }) => {
    await page.goto("/");
    await expect(link(page)).toBeVisible();
    await expect(link(page)).toHaveAttribute("href", "https://piloo.site");
    await expect(counter(page)).toHaveText("01 / 10");
    await expect(page.locator("[data-slot]")).toHaveCount(10);
    await expect(page.locator("[data-ticks]")).toBeVisible();
    expect(await page.locator("[data-slot]").first().locator(".card").evaluate((e) => getComputedStyle(e).transform)).toBe("none");
  });
});

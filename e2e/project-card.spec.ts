import type { BrowserContext, Page } from "@playwright/test";
import { REST_AT } from "../src/effects/project-preview.ts";
import { expect, painted, scrollGently, storeFx, test, whenSettled } from "./support";

// The filled project card (DESIGN.md, Effects, Ring Carousel 3D): its preview, Tilt Card, and the two
// live activities the ring raises. The ring and the island are reached through their DOM and the
// `piloo:live-activity` event, never through a global.

const NAME = "Piloo, opens piloo.site in a new tab";
const stage = (page: Page) => page.locator("[data-ring-stage]");
const link = (page: Page) => page.getByRole("link", { name: NAME });
const video = (page: Page) => page.locator("video[data-preview]");
const counter = (page: Page) => page.locator("[data-counter]");
const card = (page: Page, index: number) => page.locator("[data-slot]").nth(index).locator(".card");
const settled = (page: Page) => expect(page.locator("[data-projects]")).toHaveAttribute("data-entrance", "done");

/** The screen takes the tall recording at 560 px and narrower: the phone's. */
const tall = (name: string) => name === "phone";
const recordingName = (name: string) => (tall(name) ? "tall" : "wide");
/** A recording's address as the page carries it: its file, then the version made from its bytes (`versionedPreview`). */
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- `kind` and `extension` are literals this spec passes in; no visitor input reaches the pattern.
const address = (kind: "wide" | "tall", extension: "webm" | "jpg") => new RegExp(`^/projects/piloo/preview-${kind}\\.${extension}\\?v=[0-9a-f]{8}$`);
/** The size of each recording, as recorded. */
const SIZE = { wide: [1024, 584], tall: [540, 776] } as const;

/** Scrolls, without animation, so that the Projects section's top is the top of the view. */
const showRing = (page: Page) =>
  page.evaluate(() => scrollTo({ top: document.getElementById("projects")!.getBoundingClientRect().top + scrollY, behavior: "instant" }));

/** The page's top, where the ring is out of the viewport and 80 px beyond it. */
const showTop = (page: Page) => page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));

/** A stand-in for the site the card opens, so the test needs no network. */
const stubSite = (context: BrowserContext) =>
  context.route("https://piloo.site/**", (route) => route.fulfill({ contentType: "text/html", body: "<title>piloo.site</title>" }));

/** Every live activity raised on the page from now on, in order. */
async function recordActivities(page: Page) {
  await page.evaluate(() => {
    const raised: { text: string; icon?: boolean }[] = [];
    Object.assign(window, { __raised: raised });
    document.documentElement.addEventListener("piloo:live-activity", (event) => raised.push((event as CustomEvent).detail));
  });
  return () => page.evaluate(() => (window as unknown as { __raised: { text: string; icon?: boolean }[] }).__raised);
}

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
}

/** A point on a slot's card that no other slot covers, where a pointer or a finger lands on that slot. */
const pointOn = (page: Page, index: number) =>
  page.evaluate((i) => {
    const slot = document.querySelectorAll("[data-slot]")[i];
    const box = slot.querySelector(".card")!.getBoundingClientRect();
    const y = box.top + box.height / 2;
    for (let x = Math.min(box.right, innerWidth) - 2; x > Math.max(box.left, 0); x -= 2) {
      if (document.elementFromPoint(x, y)?.closest("[data-slot]") === slot) return { x, y };
    }
    return null;
  }, index);

/** How many tabs the page has opened. */
function countTabs(context: BrowserContext) {
  let opened = 0;
  context.on("page", () => opened++);
  return () => opened;
}

/** Whether the recording is playing, and how far it has played. */
const playback = (page: Page) => video(page).evaluate((v: HTMLVideoElement) => ({ playing: !v.paused, time: v.currentTime }));

/** The recording is playing and its time moves on. */
async function expectPlaying(page: Page) {
  let last = -1;
  await expect
    .poll(async () => {
      const { playing, time } = await playback(page);
      const moved = playing && time > last && time > 0;
      last = time;
      return moved;
    }, { intervals: [300] })
    .toBe(true);
}

test.describe("the preview", () => {
  test("carries only the poster on a first load, and the recording once the visitor scrolls towards Projects", async ({ page }, testInfo) => {
    const kind = recordingName(testInfo.project.name);
    const requested: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.startsWith("/projects/")) requested.push(pathname);
    });
    await page.goto("/");
    await whenSettled(page);
    // Only the poster that suits the screen: no recording, and not the other poster.
    expect(requested).toContain(`/projects/piloo/preview-${kind}.jpg`);
    expect(requested.filter((path) => !path.endsWith(`preview-${kind}.jpg`))).toEqual([]);
    await expect(video(page)).not.toHaveAttribute("src", /.+/);

    await scrollGently(page, 0.2);
    await expect(video(page)).toHaveAttribute("src", address(kind, "webm"));
    expect(requested).toContain(`/projects/piloo/preview-${kind}.webm`);
  });

  test("is a muted, looping, inline recording that is hidden from assistive technology, takes no focus, and covers its body", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    const element = video(page);
    await expect(element).toHaveAttribute("aria-hidden", "true");
    await expect(element).toHaveAttribute("tabindex", "-1");
    await expect(element).not.toHaveAttribute("controls", /.*/);
    await expect(element).toHaveJSProperty("muted", true);
    await expect(element).toHaveJSProperty("loop", true);
    await expect(element).toHaveJSProperty("playsInline", true);
    await expect(element).toHaveJSProperty("disablePictureInPicture", true);
    await expect(element).toHaveCSS("object-fit", "cover");
    await expect(element).toHaveAttribute("poster", /^\/projects\/piloo\/preview-(wide|tall)\.jpg\?v=[0-9a-f]{8}$/);

    // Tab reaches the card's link and then leaves the card: the recording is no stop.
    await showRing(page);
    await settled(page);
    await stage(page).focus();
    await page.keyboard.press("Tab");
    await expect(link(page)).toBeFocused();
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("VIDEO");
  });

  test("plays the recording of its screen's size while the card is on screen, and pauses when the card is more than 80 px away", async ({ page }, testInfo) => {
    const kind = recordingName(testInfo.project.name);
    await page.goto("/");
    await whenSettled(page);
    await showRing(page);
    await settled(page);
    await expect(video(page)).toHaveAttribute("src", address(kind, "webm"));
    await expectPlaying(page);
    const [width, height] = SIZE[kind];
    expect(await video(page).evaluate((v: HTMLVideoElement) => [v.videoWidth, v.videoHeight])).toEqual([width, height]);

    // Out of the viewport the recording stops where it is; back in, it goes on.
    await showTop(page);
    await expect.poll(async () => (await playback(page)).playing).toBe(false);
    await showRing(page);
    await expectPlaying(page);
  });

  test("pauses while the tab is hidden and goes on when it is shown", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await showRing(page);
    await settled(page);
    await expectPlaying(page);
    const hide = (hidden: boolean) =>
      page.evaluate((value) => {
        Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
        document.dispatchEvent(new Event("visibilitychange"));
      }, hidden);
    await hide(true);
    await expect.poll(async () => (await playback(page)).playing).toBe(false);
    await hide(false);
    await expectPlaying(page);
  });

  test("keeps playing, and the living numbers of the empty slots keep changing, while a drag turns the ring", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a mouse drag is the laptop's");
    await page.goto("/");
    await whenSettled(page);
    await showRing(page);
    await settled(page);
    await expectPlaying(page);

    await page.mouse.move(900, 300);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(900 - i * 25, 300);
    await expect(stage(page)).toHaveAttribute("data-dragging", "");
    // The card is still drawn, a little to the side, so the recording goes on.
    await expectPlaying(page);
    // So does every empty card that is drawn: the next slot's number is redrawn while the ring is held.
    const number = page.locator("[data-slot]").nth(1).locator("canvas");
    const picture = () => number.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const before = await picture();
    await expect.poll(picture).not.toBe(before);
    await expect(stage(page)).toHaveAttribute("data-dragging", "");
    await page.mouse.up();
    await rest(page);
  });

  test("takes the tall recording at 560 px and narrower, and the wide one above", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "the width is changed here");
    await page.goto("/");
    await whenSettled(page);
    await showRing(page);
    await settled(page);
    await expect(video(page)).toHaveAttribute("src", address("wide", "webm"));
    await page.setViewportSize({ width: 560, height: 900 });
    await expect(video(page)).toHaveAttribute("src", address("tall", "webm"));
    await expect(video(page)).toHaveAttribute("poster", address("tall", "jpg"));
    await page.setViewportSize({ width: 561, height: 900 });
    await expect(video(page)).toHaveAttribute("src", address("wide", "webm"));
  });

  test("stops on the application at rest when motion goes off, and plays again when it is back", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await showRing(page);
    await settled(page);
    await expectPlaying(page);

    // The recording opens on the empty background: the frame it stops on is the poster's, at `REST_AT`, never frame 0.
    const stopped = async () => {
      const { playing, time } = await playback(page);
      return !playing && Math.abs(time - REST_AT) < 0.05;
    };
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect.poll(stopped).toBe(true);
    await page.waitForTimeout(500);
    expect(await stopped()).toBe(true);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expectPlaying(page);
  });

  for (const [name, setup] of [
    ["with FX off", (page: Page) => storeFx(page, "off")],
    ["under reduced motion", (page: Page) => page.emulateMedia({ reducedMotion: "reduce" })],
  ] as const) {
    test(`is never fetched and never plays ${name}, and the card shows its poster`, async ({ page }, testInfo) => {
      const kind = recordingName(testInfo.project.name);
      const requested: string[] = [];
      page.on("request", (request) => requested.push(new URL(request.url()).pathname));
      await setup(page);
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
      await showRing(page);
      await scrollGently(page, 0.1);
      await page.waitForTimeout(500);
      expect(requested.filter((path) => path.endsWith(".webm"))).toEqual([]);
      await expect(video(page)).not.toHaveAttribute("src", /.+/);
      expect((await playback(page)).playing).toBe(false);
      // The poster is the application at rest, in the card's body.
      const poster = page.locator(".card-preview img");
      await expect(poster).toBeVisible();
      expect(await poster.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain(`preview-${kind}.jpg`);
      expect(await poster.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(SIZE[kind][0]);
    });
  }
});

test.describe("hover and focus", () => {
  /** A token's colour as the browser paints it (`painted`): a computed colour is `lab()` or `oklch()`, never `rgb()`. */
  const token = async (page: Page, name: string) =>
    painted(page, await page.evaluate((property) => getComputedStyle(document.documentElement).getPropertyValue(property).trim(), name));

  /** The card's border and its shadow's colour, each as painted: a state moves only these two neutrals, never the card's hue. */
  const style = (page: Page) =>
    card(page, 0)
      .evaluate((e) => {
        const { borderTopColor, boxShadow } = getComputedStyle(e);
        return { border: borderTopColor, shadow: boxShadow, shadowColour: boxShadow.slice(0, boxShadow.search(/\s-?[\d.]+px/)) };
      })
      .then(async ({ border, shadow, shadowColour }) => ({ border: await painted(page, border), shadow, shadowColour: await painted(page, shadowColour) }));

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await showRing(page);
    await settled(page);
  });

  test("turn the border White and the shadow 9 px 9 px Line on a fine pointer", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a fine pointer is the laptop's");
    // The card's own transition settles first (the shadow eases in as the page opens).
    await expect.poll(async () => (await style(page)).shadow).toContain("6px 6px");
    const rest = await style(page);
    expect(rest.border).toBe(await token(page, "--color-line"));
    expect(rest.shadowColour).toBe(await token(page, "--color-line-dim"));

    await link(page).hover();
    await expect.poll(async () => (await style(page)).border).toBe(await token(page, "--color-white"));
    const hovered = await style(page);
    expect(hovered.shadow).toContain("9px 9px");
    expect(hovered.shadowColour).toBe(await token(page, "--color-line"));
  });

  test("turn the border White and the shadow 9 px 9 px Line on keyboard focus", async ({ page }) => {
    await stage(page).focus();
    await page.keyboard.press("Tab");
    await expect(link(page)).toBeFocused();
    await expect.poll(async () => (await style(page)).border).toBe(await token(page, "--color-white"));
    const focused = await style(page);
    expect(focused.shadow).toContain("9px 9px");
    expect(focused.shadowColour).toBe(await token(page, "--color-line"));
  });
});

test.describe("Tilt Card", () => {
  test.describe("on a fine pointer", () => {
    test.beforeEach(async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "laptop", "a fine pointer is the laptop's");
      await page.goto("/");
      await whenSettled(page);
      await showRing(page);
      await settled(page);
      // The module loads for a fine pointer only, and adds each card's glare.
      await expect(page.locator(".card-glare")).toHaveCount(10);
    });

    const tilting = (page: Page) => page.locator("[data-slot] .card[data-tilting]");
    const angles = (page: Page, index: number) =>
      card(page, index).evaluate((e) => ({ x: parseFloat(e.style.getPropertyValue("--rx")), y: parseFloat(e.style.getPropertyValue("--ry")) }));
    /** Moves the pointer to a place on the card's face, a share of its width and height from its top left, as the card stands flat. */
    const onCard = async (page: Page, index: number, share: { x: number; y: number }) => {
      const box = (await card(page, index).evaluate((e: HTMLElement) => {
        const { left, top, width, height } = e.getBoundingClientRect();
        return { x: left + width / 2 - e.offsetWidth / 2, y: top + height / 2 - e.offsetHeight / 2, width: e.offsetWidth, height: e.offsetHeight };
      }));
      await page.mouse.move(box.x + box.width * share.x, box.y + box.height * share.y, { steps: 4 });
    };

    test("leans the front card toward the pointer, at most 6 degrees, with a faint glare, and puts it flat again", async ({ page }) => {
      const glare = card(page, 0).locator(".card-glare");
      await expect(glare).toHaveCSS("opacity", "0");
      await onCard(page, 0, { x: 0.9, y: 0.2 });
      await expect(tilting(page)).toHaveCount(1);
      // The right edge dips away (about the vertical axis), the top edge too: a pointer at 0.9 and 0.2 leans 4.8 and 3.6 degrees.
      await expect.poll(async () => Math.abs((await angles(page, 0)).y - 4.8)).toBeLessThan(0.15);
      const lean = await angles(page, 0);
      expect(lean.x).toBeCloseTo(3.6, 0);
      expect(Math.abs(lean.x)).toBeLessThanOrEqual(6);
      expect(Math.abs(lean.y)).toBeLessThanOrEqual(6);
      expect(await card(page, 0).evaluate((e) => getComputedStyle(e).transform)).not.toBe("none");
      await expect(glare).toHaveCSS("opacity", "1");
      expect(await glare.evaluate((e) => getComputedStyle(e).backgroundImage)).toContain("radial-gradient");

      // Near the corner the lean reaches nearly the 6 degrees, and no more.
      await onCard(page, 0, { x: 0.97, y: 0.03 });
      await expect.poll(async () => Math.abs((await angles(page, 0)).y - 5.64)).toBeLessThan(0.1);
      expect(Math.abs((await angles(page, 0)).y)).toBeLessThanOrEqual(6);

      await page.mouse.move(8, 8, { steps: 4 });
      await expect(tilting(page)).toHaveCount(0);
      expect(await card(page, 0).evaluate((e) => [getComputedStyle(e).transform, e.style.getPropertyValue("--rx")])).toEqual(["none", ""]);
      await expect(glare).toHaveCSS("opacity", "0");
    });

    test("asks for frames only while the lean moves, and none once it has arrived or is flat", async ({ page }) => {
      const onTicker = () =>
        page.evaluate(() => (document.documentElement.getAttribute("data-frame-loops") ?? "").split(" ").includes("tilt-card"));
      // Records every change of the root's `data-frame-loops` from here on, so a loop that comes and goes between two looks is seen.
      await page.evaluate(() => {
        const seen: boolean[] = [];
        (window as unknown as { __tilt: boolean[] }).__tilt = seen;
        new MutationObserver(() =>
          seen.push((document.documentElement.getAttribute("data-frame-loops") ?? "").split(" ").includes("tilt-card")),
        ).observe(document.documentElement, { attributes: true, attributeFilter: ["data-frame-loops"] });
      });
      const seen = () => page.evaluate(() => (window as unknown as { __tilt: boolean[] }).__tilt);

      expect(await onTicker()).toBe(false);
      await onCard(page, 0, { x: 0.9, y: 0.2 });
      // It went on the ticker to lean, and the lean has arrived: the pointer is still, and so is the loop.
      await expect.poll(async () => Math.abs((await angles(page, 0)).y - 4.8)).toBeLessThan(0.05);
      await expect.poll(onTicker).toBe(false);
      expect(await seen()).toContain(true);

      // Leaving puts it on the ticker again until the card is flat, then it is off the ticker.
      await page.evaluate(() => ((window as unknown as { __tilt: boolean[] }).__tilt.length = 0));
      await page.mouse.move(8, 8, { steps: 4 });
      await expect(tilting(page)).toHaveCount(0);
      await expect.poll(onTicker).toBe(false);
      expect(await seen()).toContain(true);
    });

    test("leans no card but the front one", async ({ page }) => {
      // Slot 2 stands at the side, turned away; a pointer over it only hovers.
      const point = await page.evaluate(() => {
        const slot = document.querySelectorAll("[data-slot]")[1];
        const box = slot.querySelector(".card")!.getBoundingClientRect();
        const y = box.top + box.height / 2;
        for (let x = Math.min(box.right, innerWidth) - 2; x > Math.max(box.left, 0); x -= 2) {
          if (document.elementFromPoint(x, y)?.closest("[data-slot]") === slot) return { x, y };
        }
        return null;
      });
      expect(point, "slot 2 shows somewhere").not.toBeNull();
      await page.mouse.move(point!.x, point!.y, { steps: 4 });
      await page.mouse.move(point!.x + 6, point!.y + 3);
      await page.waitForTimeout(300);
      await expect(tilting(page)).toHaveCount(0);
    });

    test("lets the card that has come to rest at the front lean, and holds every card flat while the ring moves", async ({ page }) => {
      await stage(page).focus();
      await page.keyboard.press("ArrowRight");
      await expect(counter(page)).toHaveText("02 / 10");
      await rest(page);
      await onCard(page, 1, { x: 0.2, y: 0.8 });
      await expect(tilting(page)).toHaveCount(1);
      await expect(card(page, 1)).toHaveAttribute("data-tilting", "");
      await expect.poll(async () => (await angles(page, 1)).y).toBeLessThan(-3);

      // A drag that turns the ring puts the card flat, and no card leans until the ring has come to rest.
      await page.mouse.down();
      for (let i = 1; i <= 10; i++) await page.mouse.move(400 - i * 25, 300);
      await expect(stage(page)).toHaveAttribute("data-dragging", "");
      await expect(tilting(page)).toHaveCount(0);
      expect(await card(page, 1).evaluate((e) => getComputedStyle(e).transform)).toBe("none");
      await page.mouse.up();
      await rest(page);
    });
  });

  test.describe("on a touch screen", () => {
    test.beforeEach(async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === "laptop", "touch is the tablet's and the phone's");
      await page.goto("/");
      await whenSettled(page);
      await showRing(page);
      await settled(page);
    });

    test("leans nothing and adds no glare", async ({ page }) => {
      await page.waitForTimeout(500);
      await expect(page.locator(".card-glare")).toHaveCount(0);
      await expect(page.locator(".card[data-tilting]")).toHaveCount(0);
      expect(await card(page, 0).evaluate((e) => getComputedStyle(e).transform)).toBe("none");
    });
  });
});

test.describe("live activities", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await showRing(page);
    await settled(page);
  });

  test("raises the host `piloo.site` when the Piloo card comes to the front, and says nothing when another card does", async ({ page }) => {
    const raised = await recordActivities(page);
    // Nothing is raised by the first placement, and none by a card that holds no project.
    await stage(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("02 / 10");
    await rest(page);
    expect(await raised()).toEqual([]);

    await page.keyboard.press("ArrowLeft");
    await expect(counter(page)).toHaveText("01 / 10");
    await rest(page);
    expect(await raised()).toEqual([{ text: "piloo.site" }]);

    // It is raised each time the card comes back to the front, whichever way.
    await page.keyboard.press("End");
    await expect(counter(page)).toHaveText("10 / 10");
    await rest(page);
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("01 / 10");
    await rest(page);
    expect(await raised()).toEqual([{ text: "piloo.site" }, { text: "piloo.site" }]);
  });

  test("raises `Opening piloo.site` with the north-east arrow when the card's link is opened, and not when a side card is pressed", async ({ page, context }, testInfo) => {
    await stubSite(context);
    const opened = countTabs(context);
    const raised = await recordActivities(page);
    // Slot 2 comes to the front, and a press on the Piloo card at the side only brings it back: it opens nothing and says nothing of opening.
    await stage(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("02 / 10");
    await rest(page);
    const side = await pointOn(page, 0);
    expect(side, "slot 1 shows somewhere").not.toBeNull();
    if (testInfo.project.name === "laptop") await page.mouse.click(side!.x, side!.y);
    else await page.touchscreen.tap(side!.x, side!.y);
    await expect(counter(page)).toHaveText("01 / 10");
    await rest(page);
    expect(opened()).toBe(0);
    expect(await raised()).toEqual([{ text: "piloo.site" }]);

    // The link of the front card opens, and says so once.
    const [tab] = await Promise.all([context.waitForEvent("page"), link(page).click()]);
    await tab.waitForLoadState();
    expect(tab.url()).toBe("https://piloo.site/");
    expect(await raised()).toEqual([{ text: "piloo.site" }, { text: "Opening piloo.site", icon: true }]);

    // On a laptop the island shows it, with the arrow, in its polite status line as well.
    await expect(page.locator("header [data-status]")).toHaveText("Opening piloo.site");
    if (testInfo.project.name === "laptop") await expect(page.locator("header .live-arrow")).toBeVisible();
  });

  test("raises it when the link is opened with the keyboard", async ({ page, context }) => {
    await stubSite(context);
    const raised = await recordActivities(page);
    await stage(page).focus();
    await page.keyboard.press("Tab");
    await expect(link(page)).toBeFocused();
    const [tab] = await Promise.all([context.waitForEvent("page"), page.keyboard.press("Enter")]);
    await tab.waitForLoadState();
    expect(await raised()).toEqual([{ text: "Opening piloo.site", icon: true }]);
  });
});

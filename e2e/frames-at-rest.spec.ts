import type { Page } from "@playwright/test";
import { expect, placeHeading, scrollGently, storeFx, test, whenSettled } from "./support";

// The ring, the empty slots' living numbers, the hero's typewriter, the buttons' pixel fill and pull,
// and the Contacts panel's dithering ask the browser for frames only while they have something to
// draw (`CLAUDE.md`, Code conventions, frame loops). Each is a loop on the page's shared ticker, and
// the root's `data-frame-loops` lists the loops that are on it. With motion on the ticker also carries
// the island's field and the dividers' crest, which are not loops, so the page's own frame requests
// cannot be told apart then, but a loop that is not listed is not on the ticker, and so asks for none.
// With FX off or under reduced motion nothing else is on it: the page asks for no frame at all, which
// a test counts (`recordRequests`).

const REST_FOR = 2000;
const GREETINGS = ["Hello!", "Halo!", "Hola!", "Bonjour!", "Ciao!"];
/** The loops of the effects that move by themselves or under the pointer: the ones a page at rest holds off the ticker. */
const EFFECT_LOOPS = ["typewriter", "magnetic-button", "pixel-transition", "1-bit-dithering"];
const hero = (page: Page) => page.locator("section#top");
const heroDone = (page: Page) => expect(hero(page)).toHaveAttribute("data-entrance", "done");
const stage = (page: Page) => page.locator("[data-ring-stage]");
const projectsDone = (page: Page) => expect(page.locator("[data-projects]")).toHaveAttribute("data-entrance", "done");

/** Records every change of the root's `data-frame-loops`, from before the page's own scripts run. (A test's own variable.) */
async function recordLoops(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __loops: string[] }).__loops = seen;
    new MutationObserver(() => seen.push(document.documentElement.getAttribute("data-frame-loops") ?? "")).observe(document, {
      attributes: true,
      attributeFilter: ["data-frame-loops"],
      subtree: true,
    });
  });
}
/** Counts every call the page makes for an animation frame, from before its own scripts run. */
async function recordRequests(page: Page) {
  await page.addInitScript(() => {
    const counter = window as unknown as { __requests: number };
    counter.__requests = 0;
    const ask = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      counter.__requests++;
      return ask(callback);
    };
  });
}
const requests = (page: Page) => page.evaluate(() => (window as unknown as { __requests: number }).__requests);

/**
 * The page's own IntersectionObservers have reported what the last scroll or key brought into view.
 * A card that comes into view is drawn once, on the frame that reports it, which can be a frame
 * after the key that scrolled it in, and more on a busy runner: a rest measured before that would
 * count the card's own first draw as a loop that woke at rest. An observer made now is told in the
 * same frame, after the page's, so what a card coming into view wakes has woken by the time this
 * returns.
 */
const reported = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const observer = new IntersectionObserver(() => {
          observer.disconnect();
          resolve();
        });
        observer.observe(document.body);
      }),
  );

/**
 * GSAP keeps its ticker awake for up to 240 frames after the last thing it drew (`autoSleep` is
 * checked every 120 frames), whoever asked: waits until the page has gone quiet, with no request for
 * 0.5 s, which a ticker with a listener of its own never allows.
 */
const untilQuiet = (page: Page) =>
  expect
    .poll(
      async () => {
        const before = await requests(page);
        await page.waitForTimeout(500);
        return (await requests(page)) - before;
      },
      { timeout: 20_000, message: "the page kept asking for frames" },
    )
    .toBe(0);

/** The loops on the ticker now. */
const loops = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-frame-loops") ?? "");
/** Every set of loops the root has listed since the last call (each change), oldest first. */
const changes = (page: Page) =>
  page.evaluate(() => (window as unknown as { __loops: string[] }).__loops.splice(0));

/**
 * No loop is on the ticker now, and none goes on it over the next 2 s, bar the loops of `except`,
 * which are of another part of the page that is meant to move. With `every`, the page has asked for
 * no frame of any kind either, once it has gone quiet (`recordRequests`).
 */
async function expectNoFrames(page: Page, { every = false, except = [] as string[] } = {}) {
  const others = (set: string) => set.split(" ").filter((name) => name && !except.includes(name));
  await reported(page);
  await expect.poll(() => loops(page).then(others)).toEqual([]);
  if (every) await untilQuiet(page);
  await changes(page);
  const asked = every ? await requests(page) : 0;
  await page.waitForTimeout(REST_FOR);
  expect((await changes(page)).flatMap(others), "a loop went on the ticker at rest").toEqual([]);
  expect(others(await loops(page))).toEqual([]);
  if (every) expect(await requests(page), "the page asked for a frame at rest").toBe(asked);
}

/** Whether the loop is on the ticker now. */
const onTicker = (page: Page, name: string) => loops(page).then((set) => set.split(" ").includes(name));

/** The computed transform of the slot nearest the middle of the view: `none` when the ring rests on it. */
const frontTransform = (page: Page) =>
  page.evaluate(() => {
    // The window, as the page lays out in it: the scrollbar's gutter is not part of it.
    const centre = document.documentElement.clientWidth / 2;
    const distance = (slot: HTMLElement) => Math.abs(slot.getBoundingClientRect().x + slot.offsetWidth / 2 - centre);
    const nearest = [...document.querySelectorAll<HTMLElement>("[data-slot]")].sort((a, b) => distance(a) - distance(b))[0];
    return getComputedStyle(nearest).transform;
  });

/** Scrolls, in small steps, until the Projects section's top is the top of the view. */
async function showRing(page: Page) {
  await placeHeading(page, "projects", "top", 0.95);
  await page.waitForTimeout(300);
  await scrollGently(page, 0.7);
}

/** Lit pixels of the canvas of an empty slot, so a test knows its number was drawn. */
const lit = (page: Page, slot: number) =>
  page
    .locator("[data-slot]")
    .nth(slot)
    .locator("canvas")
    .evaluate((c: HTMLCanvasElement) => {
      const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let count = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count++;
      return count;
    });

/** Moves the ring to the second slot, an empty one, which the plain row and the ring both show on every device. */
async function toSecondSlot(page: Page) {
  await stage(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-count-current]")).toHaveText("02");
}

for (const [name, setup] of [
  ["with FX off", (page: Page) => storeFx(page, "off")],
  ["under reduced motion", async () => {}],
] as const) {
  test.describe(name, () => {
    if (name === "under reduced motion") test.use({ reducedMotion: "reduce" });

    test("asks for no frame at all, with Projects out of view and in view", async ({ page }) => {
      // Each rest waits for GSAP's ticker to go to sleep, which takes it up to 240 frames: a runner that draws few frames a second needs the time.
      test.slow();
      await setup(page);
      await recordLoops(page);
      await recordRequests(page);
      await page.goto("/");
      await whenSettled(page);
      await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
      await heroDone(page);

      // Out of view: nothing on the page is waiting to be drawn, the hero's typewriter and buttons least of all.
      await expectNoFrames(page, { every: true });

      // In view: the empty slots' numbers draw one still frame each, as they come to be shown, and stop.
      await showRing(page);
      await toSecondSlot(page);
      await expect.poll(() => lit(page, 1)).toBeGreaterThan(200);
      expect((await changes(page)).flatMap((set) => set.split(" ")), "the still frame was drawn on the ticker").toContain("slot-art");
      await expectNoFrames(page, { every: true });

      // And the ring, turned by the keyboard, still asks for none, once the card that came into view has had its one frame.
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("[data-count-current]")).toHaveText("03");
      await expect.poll(() => lit(page, 2)).toBeGreaterThan(200);
      await expectNoFrames(page, { every: true });
    });
  });
}

test.describe("with motion on", () => {
  test.beforeEach(async ({ page }) => {
    await recordLoops(page);
    await page.goto("/");
    await whenSettled(page);
  });

  test("asks for no frame from the ring or the slot art while Projects is out of view, before it was seen and after", async ({ page }) => {
    // The hero fills the first screen, and the empty slots are below it. (The typewriter is on the ticker while it types, and the
    // dithering while Contacts is on screen: this asks of the ring and the slots, never of the page as a whole.)
    const others = { except: ["typewriter", "1-bit-dithering"] };
    await expectNoFrames(page, others);

    // Seen, and left again: the numbers stop with the last card that was on screen.
    await showRing(page);
    await projectsDone(page);
    await expect.poll(() => loops(page)).toContain("slot-art");
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expectNoFrames(page, others);
  });

  test("has no loop of the buttons or the dithering on the ticker while the page is still and Contacts is out of view", async ({ page }) => {
    await heroDone(page);
    await changes(page);
    await page.waitForTimeout(REST_FOR);
    const seen = (await changes(page)).flatMap((set) => set.split(" "));
    expect(seen.filter((name) => EFFECT_LOOPS.includes(name) && name !== "typewriter")).toEqual([]);
  });

  test("has the dithering on the ticker only while the Contacts panel is on screen", async ({ page }) => {
    expect(await onTicker(page, "1-bit-dithering")).toBe(false);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect.poll(() => onTicker(page, "1-bit-dithering")).toBe(true);
    // The field drifts while it is on screen.
    await changes(page);
    await page.waitForTimeout(REST_FOR);
    expect(await onTicker(page, "1-bit-dithering")).toBe(true);
    expect((await changes(page)).filter((set) => !set.split(" ").includes("1-bit-dithering")), "it left the ticker while on screen").toEqual([]);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(() => onTicker(page, "1-bit-dithering")).toBe(false);
  });

  test("has the buttons' pull and pixel fill on the ticker only while they move", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a touch screen has no pointer to pull the buttons or to fill them");
    await heroDone(page);
    const explore = hero(page).getByRole("link", { name: "Explore" });
    await expect(explore).toHaveAttribute("data-fill-ready", "");
    const seen = new Set<string>();
    const collect = async () => {
      for (const set of await changes(page)) for (const name of set.split(" ")) seen.add(name);
      return seen;
    };
    const buttons = ["magnetic-button", "pixel-transition"];
    const onButtons = () => loops(page).then((set) => set.split(" ").filter((name) => buttons.includes(name)));

    // No pointer: neither is on the ticker.
    await changes(page);
    await page.waitForTimeout(REST_FOR);
    expect([...(await collect())].filter((name) => buttons.includes(name))).toEqual([]);

    // The pointer comes near: the button is pulled toward it on the ticker, and holds there with the loop off it.
    const box = (await explore.boundingBox())!;
    await page.mouse.move(box.x + box.width + 30, box.y + box.height / 2, { steps: 4 });
    await expect.poll(async () => (await collect()).has("magnetic-button")).toBe(true);
    await expect.poll(() => onTicker(page, "magnetic-button")).toBe(false);
    expect(await explore.evaluate((e) => parseFloat(e.style.getPropertyValue("--mx")))).toBeGreaterThan(1);

    // It comes onto the button: the fill is drawn on the ticker, and the loop leaves it once the cells have filled in.
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
    await expect.poll(async () => (await collect()).has("pixel-transition")).toBe(true);
    await expect.poll(onButtons).toEqual([]);

    // It goes away: the cells clear and the button springs back, both on the ticker, and then neither is.
    await page.mouse.move(box.x + box.width + 240, box.y + box.height / 2, { steps: 6 });
    await expect.poll(() => explore.evaluate((e) => e.style.getPropertyValue("--mx"))).toBe("");
    await expect.poll(onButtons).toEqual([]);
  });

  test("holds the typewriter off the ticker while a greeting stands whole, and wakes it to erase the greeting and type the next", async ({ page }) => {
    // The typewriter's hold and pause are timers, which a held clock moves exactly (`CLAUDE.md`, Timing in tests).
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
    await recordLoops(page);
    await page.goto("/");
    const phrase = page.locator("[data-bubble] [data-phrase]");
    const text = async () => (await phrase.textContent()) ?? "";
    const typewriter = () => onTicker(page, "typewriter");
    for (let spent = 0; spent < 6000 && (await hero(page).getAttribute("data-entrance")) !== "done"; spent += 100) {
      await page.clock.runFor(100);
      await page.waitForTimeout(10);
    }
    await heroDone(page);

    // It types on the ticker, letter by letter, until the greeting stands whole.
    let typingOnTicker = false;
    for (let spent = 0; spent < 6000 && (await text()) !== GREETINGS[0]; spent += 50) {
      await page.clock.runFor(50);
      typingOnTicker ||= await typewriter();
    }
    expect(await text()).toBe(GREETINGS[0]);
    expect(typingOnTicker, "the typing was on the ticker").toBe(true);

    // The box eases to the greeting's width, and the loop leaves the ticker; nor is any other loop of the three on it.
    await page.clock.runFor(500);
    await changes(page);
    expect(await loops(page).then((set) => set.split(" ").filter((name) => EFFECT_LOOPS.includes(name)))).toEqual([]);

    // Held 2.4 s: no frame is asked for, and the greeting stands.
    await page.clock.runFor(1200);
    expect(await text()).toBe(GREETINGS[0]);
    expect((await changes(page)).flatMap((set) => set.split(" ")), "the typewriter went on the ticker in the hold").not.toContain("typewriter");

    // The hold ends on its timer: the loop is on the ticker again, erases the greeting, and types the next.
    await page.clock.runFor(1000);
    expect(await text()).not.toBe(GREETINGS[0]);
    expect((await changes(page)).flatMap((set) => set.split(" ")), "the timer woke the typewriter").toContain("typewriter");
    for (let spent = 0; spent < 10_000 && (await text()) !== GREETINGS[1]; spent += 50) await page.clock.runFor(50);
    expect(await text()).toBe(GREETINGS[1]);
  });

  test("keeps the empty slots' numbers on the ticker while they are on screen, and the ring off it at rest", async ({ page }) => {
    await showRing(page);
    await projectsDone(page);
    await toSecondSlot(page);
    // The numbers live while a card is on screen.
    await expect.poll(() => loops(page)).toContain("slot-art");
    await changes(page);
    await page.waitForTimeout(REST_FOR);
    expect(await loops(page)).toContain("slot-art");
    // The ring is at rest: only its own scrolling, which is not a loop, moved it.
    expect(await onTicker(page, "ring")).toBe(false);
    expect((await changes(page)).filter((set) => set.split(" ").includes("ring"))).toEqual([]);
  });

  test("is on the ticker for a mouse drag's glide, and off it once the ring rests flat on a slot", async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a mouse drag is the laptop's");
    await context.route("https://piloo.site/**", (route) => route.fulfill({ contentType: "text/html", body: "<title>piloo.site</title>" }));
    await showRing(page);
    await projectsDone(page);
    await expect.poll(() => onTicker(page, "ring")).toBe(false);
    await changes(page);

    await page.mouse.move(900, 450);
    await page.mouse.down();
    for (let i = 1; i <= 20; i++) {
      await page.mouse.move(900 - i * 30, 450);
      await page.waitForTimeout(16);
    }
    await page.mouse.up();
    // It lands: the drag mark goes, the ring leaves the ticker, and the front slot is flat on whole pixels.
    await expect(stage(page)).not.toHaveAttribute("data-dragging", "");
    await expect.poll(() => onTicker(page, "ring")).toBe(false);
    expect((await changes(page)).some((set) => set.split(" ").includes("ring")), "the glide was on the ticker").toBe(true);
    await expect.poll(() => frontTransform(page)).toBe("none");

    // Another drag, let go after a short pull, is on the ticker for its glide and off it again.
    await page.mouse.move(900, 450);
    await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(900 - i * 40, 450);
    await page.mouse.up();
    await expect(stage(page)).not.toHaveAttribute("data-dragging", "");
    await expect.poll(() => onTicker(page, "ring")).toBe(false);
    await expect.poll(() => frontTransform(page)).toBe("none");
  });
});

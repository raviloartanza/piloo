import type { Page } from "@playwright/test";
import { expect, placeHeading, scrollGently, storeFx, test, whenSettled } from "./support";

// The ring and the empty slots' living numbers ask the browser for frames only while they have
// something to draw (`CLAUDE.md`, Code conventions, frame loops). Each is a loop on the page's
// shared ticker, and the root's `data-frame-loops` lists the loops that are on it: the ticker also
// carries the hero's typewriter and others, so the page's own frame requests cannot be told apart,
// but a loop that is not listed is not on the ticker, and so asks for none.

const REST_FOR = 2000;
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
/** The loops on the ticker now. */
const loops = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-frame-loops") ?? "");
/** Every set of loops the root has listed since the last call (each change), oldest first. */
const changes = (page: Page) =>
  page.evaluate(() => (window as unknown as { __loops: string[] }).__loops.splice(0));

/** Neither loop is on the ticker now, and neither goes on it over the next 2 s. */
async function expectNoFrames(page: Page) {
  await expect.poll(() => loops(page)).toBe("");
  await changes(page);
  await page.waitForTimeout(REST_FOR);
  expect(await changes(page), "a loop went on the ticker at rest").toEqual([]);
  expect(await loops(page)).toBe("");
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

    test("asks for no frame from the ring or the slot art, with Projects out of view and in view", async ({ page }) => {
      await setup(page);
      await recordLoops(page);
      await page.goto("/");
      await whenSettled(page);
      await expect(page.locator("html")).toHaveAttribute("data-motion", "off");

      // Out of view: nothing on the page is waiting to be drawn.
      await expectNoFrames(page);

      // In view: the empty slots' numbers draw one still frame each, as they come to be shown, and stop.
      await showRing(page);
      await toSecondSlot(page);
      await expect.poll(() => lit(page, 1)).toBeGreaterThan(200);
      expect((await changes(page)).flatMap((set) => set.split(" ")), "the still frame was drawn on the ticker").toContain("slot-art");
      await expectNoFrames(page);

      // And the ring, turned by the keyboard, still asks for none, once the card that came into view has had its one frame.
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("[data-count-current]")).toHaveText("03");
      await expect.poll(() => lit(page, 2)).toBeGreaterThan(200);
      await expectNoFrames(page);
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
    // The hero fills the first screen, and the empty slots are below it.
    await expectNoFrames(page);

    // Seen, and left again: the numbers stop with the last card that was on screen.
    await showRing(page);
    await projectsDone(page);
    await expect.poll(() => loops(page)).toContain("slot-art");
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expectNoFrames(page);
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

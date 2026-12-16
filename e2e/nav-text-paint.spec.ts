import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { whenSettled } from "./support";

// The text of the navigation outside the Sliding Highlight's block must reach the screen on every
// path the browser may paint it by. A visitor's Chrome with hardware acceleration composites and
// rasterises on the GPU; this runs a Chromium that does the same, and one whose animation clock
// does not advance.

/** A Chromium whose GPU process composites and rasterises, as a visitor's Chrome with hardware acceleration does. */
test.use({
  launchOptions: {
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"],
  },
});

const sections = ["projects", "skills", "contacts"] as const;
const block = (page: Page) => page.locator("header .nav-highlight");
const goTo = (page: Page, id: string) =>
  page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: "instant" }), id);

/**
 * Whether each number and label that is not under the block shows: its box holds a pixel brighter
 * than 120, where the header's own dark is 18 and the number's and the label's colours are far above.
 */
async function outsideTextShows(page: Page) {
  const parts = await page.evaluate(() => {
    const shown = document.querySelector(".nav-highlight")!.getBoundingClientRect();
    return [...document.querySelectorAll<HTMLElement>("header nav .nav-number, header nav .nav-label")]
      .map((part) => {
        const { left, right, top, bottom } = part.getBoundingClientRect();
        return { name: part.textContent!.trim(), left, right, top, bottom, under: left >= shown.left && right <= shown.right };
      })
      .filter(({ under }) => !under);
  });
  // Taken through the protocol: the page's own screenshot waits for every font to arrive.
  const cdp = await page.context().newCDPSession(page);
  const { data: png } = await cdp.send("Page.captureScreenshot", { format: "png" });
  await cdp.detach();
  const { data, info } = await sharp(Buffer.from(png, "base64")).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return parts.map(({ name, left, right, top, bottom }) => {
    let brightest = 0;
    for (let y = Math.floor(top); y < Math.ceil(bottom); y++) {
      for (let x = Math.floor(left); x < Math.ceil(right); x++) {
        const i = (y * info.width + x) * 3;
        brightest = Math.max(brightest, data[i], data[i + 1], data[i + 2]);
      }
    }
    return { name, shows: brightest > 120 };
  });
}

for (const id of sections) {
  test(`shows every number and label outside the block, with the block on ${id}`, async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await goTo(page, id);
    await expect(block(page)).toHaveAttribute("data-shown", "");
    await expect.poll(() => block(page).evaluate((e) => e.hasAttribute("data-moving"))).toBe(false);
    const outside = await outsideTextShows(page);
    // Four parts are outside the block: the number and the label of the two other items.
    expect(outside).toHaveLength(4);
    expect(outside.filter(({ shows }) => !shows)).toEqual([]);
  });
}

test("shows the text outside the block when the page's animation clock never advances", async ({ page, context }) => {
  // What the text shows must not wait on a transition or an animation to finish.
  const cdp = await context.newCDPSession(page);
  await cdp.send("Animation.enable");
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
  await page.goto("/");
  await whenSettled(page);
  await expect(block(page)).toHaveAttribute("data-shown", "");
  const outside = await outsideTextShows(page);
  expect(outside).toHaveLength(4);
  expect(outside.filter(({ shows }) => !shows)).toEqual([]);
});

test("shows the text outside the block from the first paint, and again once a slow font has arrived", async ({ page }) => {
  // The fonts arrive late: the text is first painted in the fallback face, and the swap to
  // Departure Mono must leave it painted.
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.woff2", async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto("/", { waitUntil: "commit" });
    await whenSettled(page);
    await expect(block(page)).toHaveAttribute("data-shown", "");
    // The fonts are still on their way: this is the first paint, in the fallback face.
    expect(await page.evaluate(() => [...document.fonts].some(({ family, status }) => /departure/i.test(family) && status === "loaded"))).toBe(false);
    const before = await outsideTextShows(page);
    expect(before).toHaveLength(4);
    expect(before.filter(({ shows }) => !shows)).toEqual([]);
  } finally {
    release();
  }

  await page.waitForFunction(() => [...document.fonts].some(({ family, status }) => /departure/i.test(family) && status === "loaded"));
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await expect.poll(() => block(page).evaluate((e) => e.hasAttribute("data-moving"))).toBe(false);
  const after = await outsideTextShows(page);
  expect(after).toHaveLength(4);
  expect(after.filter(({ shows }) => !shows)).toEqual([]);

  // The Black copy lies on the text exactly, so the text under the block is the text outside it.
  const offsets = await page.evaluate(() => {
    const real = [...document.querySelectorAll("header nav .nav-number, header nav .nav-label")];
    const copy = [...document.querySelectorAll("header .nav-ink .nav-number, header .nav-ink .nav-label")];
    return real.map((part, index) => {
      const a = part.getBoundingClientRect();
      const b = copy[index].getBoundingClientRect();
      return Math.max(Math.abs(a.left - b.left), Math.abs(a.top - b.top), Math.abs(a.width - b.width));
    });
  });
  expect(offsets).toHaveLength(6);
  for (const offset of offsets) expect(offset).toBeLessThan(0.05);
});

test("paints each number and label as plain text in its own colour, not as a background clipped to the glyphs", async ({ page }) => {
  await page.goto("/");
  await whenSettled(page);
  const styles = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("header nav .nav-number, header nav .nav-label")].map((part) => {
      const { color, backgroundImage, backgroundClip } = getComputedStyle(part);
      return { color, backgroundImage, backgroundClip };
    }),
  );
  expect(styles).toHaveLength(6);
  for (const { color, backgroundImage, backgroundClip } of styles) {
    expect(color).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
    expect(backgroundImage).toBe("none");
    expect(backgroundClip).not.toBe("text");
  }
});

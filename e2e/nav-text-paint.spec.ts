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
  const { data, info } = await sharp(await page.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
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

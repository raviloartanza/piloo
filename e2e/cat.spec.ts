import type { Page } from "@playwright/test";
import sharp from "sharp";
import { expect, scrollByViewport, storeFx, test } from "./support";

// The cat (DESIGN.md, Effects, Virtual Pet): drawn in the background's canvas on the laptop only.
// What the cat does and when is read from its brain and its timeline in unit tests, never sampled
// here (CLAUDE.md, Timing in tests); these tests check what the page shows of it.

test.use({ webgl: "on" });

const canvas = (page: Page) => page.locator("canvas[data-background]");
const cat = (page: Page) => page.locator("[data-cat-hit]");
const bubble = (page: Page) => page.locator("[data-cat-bubble]");
const anchor = (page: Page) => page.locator(".cat-anchor");
/** The cat is drawn and has landed: its button shows. Software WebGL is slow, so the wait is long. */
const landed = (page: Page) => expect(cat(page)).toBeVisible({ timeout: 45_000 });

/** A test of the cat on the laptop; the tablet and the phone skip it. Every frame is drawn in software and the cat is the heaviest part of it, so it gets the longer time. */
function onLaptop(name: string, body: (page: Page) => Promise<void>) {
  test(name, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "the cat lives on the laptop only");
    test.slow();
    await body(page);
  });
}

/** The share of the pixels under the cat's button that are light: the cat's greys and whites, which no particle of the background reaches. */
async function catShare(page: Page) {
  const box = (await cat(page).boundingBox())!;
  const png = await page.screenshot({ clip: box });
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let light = 0;
  for (let i = 0; i < data.length; i += 3) if (Math.max(data[i], data[i + 1], data[i + 2]) > 150) light++;
  return light / (info.width * info.height);
}

/** The centre of an element's box. */
const centre = async (locator: ReturnType<Page["locator"]>) => {
  const box = (await locator.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, bottom: box.y + box.height, right: box.x + box.width };
};

test.describe("on the laptop", () => {
  // The cat needs 1024 px; a smaller canvas than the laptop's 1440 × 900 costs the software WebGL far less.
  test.use({ viewport: { width: 1100, height: 720 } });

  onLaptop("sits in the hero's right column, beside the name, with the cat drawn under its button, within the first-load budget", async (page) => {
    const sizes = new Map<string, Promise<number>>();
    page.on("response", (response) => {
      if (response.request().resourceType() !== "script") return;
      sizes.set(
        response.url(),
        response
          .request()
          .sizes()
          .then((size) => size.responseBodySize)
          .catch(() => 0),
      );
    });
    await page.goto("/");
    await landed(page);
    await expect(cat(page)).toHaveAccessibleName(/Piloo's cat/);
    const place = await centre(anchor(page));
    const mine = await centre(cat(page));
    const copy = (await page.locator(".hero-copy").boundingBox())!;
    expect(mine.x).toBeGreaterThan(copy.x + copy.width);
    expect(Math.abs(mine.x - place.x)).toBeLessThan((await anchor(page).boundingBox())!.width / 2);
    expect(mine.bottom).toBeLessThanOrEqual(place.bottom + 40);
    expect(await catShare(page)).toBeGreaterThan(0.15);
    await expect(canvas(page)).toHaveAttribute("data-cat-ready", "");

    // NFR-09: JavaScript on first load, compressed, the scene and the cat's chunk included.
    const total = (await Promise.all(sizes.values())).reduce((sum, bytes) => sum + bytes, 0);
    expect(total).toBeLessThanOrEqual(400 * 1024);
  });

  onLaptop("is reached by Tab after the hero's buttons, wears the dashed Red light outline, and reacts to a press", async (page) => {
    await page.goto("/");
    await landed(page);
    const order: string[] = [];
    for (let press = 0; press < 60; press++) {
      await page.keyboard.press("Tab");
      const name = await page.evaluate(() =>
        document.activeElement?.hasAttribute("data-cat-hit") ? "cat" : (document.activeElement?.textContent?.trim() ?? ""),
      );
      order.push(name);
      if (name === "cat") break;
    }
    expect(order.at(-1), "Tab reaches the cat").toBe("cat");
    expect(order.filter((name) => name === "cat")).toHaveLength(1);
    // The hero's last button comes before it, in reading order.
    expect(order.at(-2)).toMatch(/Start a project/i);
    await expect(cat(page)).toBeFocused();
    const outline = await cat(page).evaluate((element) => {
      const { outlineStyle, outlineWidth, outlineColor, outlineOffset } = getComputedStyle(element);
      return { outlineStyle, outlineWidth, outlineColor, outlineOffset };
    });
    expect(outline.outlineStyle).toBe("dashed");
    expect(outline.outlineWidth).toBe("2px");
    expect(outline.outlineOffset).toBe("2px");
    // The same Red light as every other outline.
    const redLight = await page.evaluate(() => {
      const probe = document.createElement("i");
      probe.style.color = "var(--color-red-light)";
      document.body.append(probe);
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    expect(outline.outlineColor).toBe(redLight);

    // Enter on the focused button is a press: the cat answers with a bubble, which is a decoration
    // (a screen reader hears the button's name, not the bubble) and takes no pointer.
    await expect(bubble(page)).not.toHaveAttribute("data-show", "");
    await page.keyboard.press("Enter");
    await expect(bubble(page)).toHaveAttribute("data-show", "", { timeout: 15_000 });
    await expect(cat(page)).toBeFocused();
    await expect(bubble(page)).toHaveAttribute("aria-hidden", "true");
    await expect(bubble(page)).toHaveCSS("pointer-events", "none");
  });

  onLaptop("stays whole through a switch of FX off and on again, in its place", async (page) => {
    await page.goto("/");
    await landed(page);
    // The hop is over: the cat's plain entrance values are what the revert of the motion context puts back.
    const before = await centre(cat(page));
    expect(await catShare(page)).toBeGreaterThan(0.15);

    // The switch is pressed by keyboard: the island's springs would not be at rest under the software frames.
    const fxSwitch = page.getByRole("switch", { name: "FX animations" });
    await fxSwitch.focus();
    await page.keyboard.press("Space");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(cat(page)).toBeVisible();
    await expect.poll(() => catShare(page), { message: "the cat is drawn with FX off", timeout: 20_000 }).toBeGreaterThan(0.15);

    await page.keyboard.press("Space");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expect(cat(page)).toBeVisible();
    await expect.poll(() => catShare(page), { message: "the cat is drawn again with FX on", timeout: 20_000 }).toBeGreaterThan(0.15);
    const after = await centre(cat(page));
    // The same place, give or take the box of a pose.
    expect(Math.abs(after.x - before.x)).toBeLessThan(60);
    expect(Math.abs(after.bottom - before.bottom)).toBeLessThan(60);
    // The hop does not play again: the cat is still whole a little later.
    await page.waitForTimeout(1200);
    await expect(cat(page)).toBeVisible();
    expect(await catShare(page)).toBeGreaterThan(0.15);
  });

  onLaptop("shows the whole cat at once when FX is off from the start", async (page) => {
    await storeFx(page, "off");
    await page.goto("/");
    await landed(page);
    expect(await catShare(page)).toBeGreaterThan(0.15);
    const first = await centre(cat(page));
    const place = await centre(anchor(page));
    expect(Math.abs(first.x - place.x)).toBeLessThan((await anchor(page).boundingBox())!.width / 2);
  });

  onLaptop("sits still under reduced motion, and a click shows a Meow bubble that goes by itself", async (page) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await landed(page);
    const first = await page.screenshot({ clip: (await cat(page).boundingBox())! });
    await page.waitForTimeout(2500);
    expect(await page.screenshot({ clip: (await cat(page).boundingBox())! })).toEqual(first);
    await cat(page).click();
    await expect(bubble(page)).toHaveAttribute("data-show", "");
    await expect(bubble(page).locator("[data-cat-text]")).toHaveText("Meow");
    await expect(bubble(page)).not.toHaveAttribute("data-show", "", { timeout: 5000 });
    expect(await catShare(page)).toBeGreaterThan(0.15);
  });

  onLaptop("hops in once, and goes and returns whole with the hero and with the window's width", async (page) => {
    await page.goto("/");
    await landed(page);
    await expect(page.locator("section#top")).toHaveAttribute("data-entrance", "done");
    // Scrolling away and back: the hero's entrance plays again, the cat's hop does not.
    await scrollByViewport(page, 1.4);
    await expect(cat(page)).toBeHidden();
    await scrollByViewport(page, -1.4);
    await expect(cat(page)).toBeVisible({ timeout: 5000 });
    expect(await catShare(page)).toBeGreaterThan(0.15);
    // Narrower than 1024 px there is no cat; wide again, it is back.
    await page.setViewportSize({ width: 900, height: 720 });
    await expect(cat(page)).toBeHidden({ timeout: 15_000 });
    await page.setViewportSize({ width: 1100, height: 720 });
    await expect(cat(page)).toBeVisible({ timeout: 15_000 });
    expect(await catShare(page)).toBeGreaterThan(0.15);
  });
});

test.describe("on a tablet and a phone", () => {
  test("draws no cat and fetches neither its model nor its rig", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "laptop", "the laptop has the cat");
    test.slow();
    const scripts: Promise<string>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") scripts.push(response.text().catch(() => ""));
    });
    await page.goto("/");
    await expect(canvas(page)).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await page.waitForTimeout(3000);
    const texts = await Promise.all(scripts);
    // The rig's pose names stand in for the cat's chunk: no script of the page holds them.
    expect(texts.filter((text) => text.includes("swatWind"))).toHaveLength(0);
    await expect(canvas(page)).not.toHaveAttribute("data-cat-ready", "");
    await expect(cat(page)).toBeHidden();
    await expect(cat(page)).toHaveCount(1);
    // The button is not in the Tab order either: it is hidden, and takes no box.
    await expect(cat(page)).toHaveAttribute("hidden", "");
    expect(await cat(page).evaluate((element) => getComputedStyle(element).display)).toBe("none");
  });
});

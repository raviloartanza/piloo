import type { Page } from "@playwright/test";
import { advance, expect, onHeldClock, storeFx, test } from "./support";

const field = (page: Page) => page.locator("header canvas[data-field]");

/** Counts the frames the field draws, from before the page's own scripts run. (A test's own variable.) */
async function countFrames(page: Page) {
  await page.addInitScript(() => {
    const counter = { frames: 0 };
    (window as unknown as { __frames: typeof counter }).__frames = counter;
    const put = CanvasRenderingContext2D.prototype.putImageData as (this: CanvasRenderingContext2D, ...args: unknown[]) => void;
    CanvasRenderingContext2D.prototype.putImageData = function (this: CanvasRenderingContext2D, ...args: unknown[]) {
      if ((this.canvas as HTMLElement).hasAttribute("data-field")) counter.frames++;
      return put.apply(this, args);
    } as CanvasRenderingContext2D["putImageData"];
  });
}
const frames = (page: Page) => page.evaluate(() => (window as unknown as { __frames: { frames: number } }).__frames.frames);

/** The page's token as sRGB, as the browser resolves it (a canvas turns any colour into bytes). */
const token = (page: Page, name: string) =>
  page.evaluate((property) => {
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    probe.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(property).trim();
    probe.fillRect(0, 0, 1, 1);
    return [...probe.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  }, `--color-${name}`);

/** The brightest cell the field holds right now, as sRGB. */
const brightest = (page: Page) =>
  field(page).evaluate((canvas) => {
    const { width, height } = canvas as HTMLCanvasElement;
    const data = (canvas as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, width, height).data;
    let best = [0, 0, 0];
    let top = -1;
    for (let at = 0; at < data.length; at += 4) {
      const sum = data[at] * 0.2126 + data[at + 1] * 0.7152 + data[at + 2] * 0.0722;
      if (sum > top) [top, best] = [sum, [data[at], data[at + 1], data[at + 2]]];
    }
    return best;
  });

const luminance = ([r, g, b]: number[]) => {
  const lin = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a: number[], b: number[]) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);

/** Scrolls a section into view and waits until the island has seen it (its observer reports on a frame), then lets the tone crossfade (about 1 s) and the field draw. */
async function showSection(page: Page, id: "top" | "projects" | "contacts") {
  const title = { top: "Home", projects: "Projects", contacts: "Contacts" }[id];
  await page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: "instant" }), id);
  await expect(page.locator("header [data-name] .sr-only")).toHaveText(title);
  await advance(page, 1500);
}

test.describe("the field", () => {
  test("draws about 22 frames a second while the island shows, and none in a hidden tab", async ({ page }) => {
    await countFrames(page);
    await onHeldClock(page);
    const before = await frames(page);
    await advance(page, 1000);
    const drawn = (await frames(page)) - before;
    expect(drawn).toBeGreaterThanOrEqual(20);
    expect(drawn).toBeLessThanOrEqual(24);

    // A hidden tab draws nothing, and the field is drawn again once it shows.
    const tab = (hidden: boolean) =>
      page.evaluate((value) => {
        Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
        document.dispatchEvent(new Event("visibilitychange"));
      }, hidden);
    await tab(true);
    await advance(page, 100);
    const held = await frames(page);
    await advance(page, 2000);
    expect(await frames(page)).toBe(held);
    await tab(false);
    await advance(page, 1000);
    expect((await frames(page)) - held).toBeGreaterThanOrEqual(20);
  });

  test("is one still frame with FX off", async ({ page }) => {
    await storeFx(page, "off");
    await countFrames(page);
    await onHeldClock(page);
    const first = await frames(page);
    expect(first).toBeGreaterThanOrEqual(1);
    await advance(page, 3000);
    expect(await frames(page)).toBe(first);
    // And the one frame is lit: the field is there, not blank.
    expect((await brightest(page)).some((channel) => channel > 0)).toBe(true);
  });

  test("keeps the island's text at 4.5:1 or better against its brightest cell, in the hero, Projects, and Contacts", async ({ page }) => {
    await onHeldClock(page);
    const text = {
      White: await token(page, "white"),
      "Ink dim": await token(page, "ink-dim"),
      "Red text": await token(page, "red-text"),
    };
    for (const id of ["top", "projects", "contacts"] as const) {
      await showSection(page, id);
      const cell = await brightest(page);
      for (const [name, colour] of Object.entries(text)) {
        expect(contrast(colour, cell), `${name} on ${cell} in ${id}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test("is dimmer in the hero than in Projects, and lighter in Contacts", async ({ page }) => {
    await onHeldClock(page);
    const toneAt = async (id: "top" | "projects" | "contacts") => {
      await showSection(page, id);
      return brightest(page);
    };
    const hero = await toneAt("top");
    const projects = await toneAt("projects");
    const contacts = await toneAt("contacts");
    // Black moved 0.085 toward the mix in the hero, 0.115 in Projects (Red) and Contacts (Red light).
    expect(projects[0]).toBeGreaterThan(hero[0]);
    expect(contacts[1]).toBeGreaterThan(projects[1]);
    expect(contacts[0]).toBeGreaterThanOrEqual(projects[0] - 1);
  });

  test("is exactly the island's size, under its contents, and out of reach of the pointer and the keyboard", async ({ page }) => {
    await onHeldClock(page);
    const box = await page.locator("header .island-fill").boundingBox();
    const canvas = await field(page).boundingBox();
    expect(canvas!.width).toBeGreaterThanOrEqual(box!.width - 2);
    expect(canvas!.height).toBeGreaterThanOrEqual(box!.height - 2);
    await expect(field(page)).toHaveAttribute("aria-hidden", "true");
    await expect(field(page)).toHaveCSS("pointer-events", "none");
  });
});

import type { Page } from "@playwright/test";
import { advance, expect, onHeldClock, rect, storeFx, test } from "./support";

const island = (page: Page) => page.locator("header");
const line = (page: Page) => page.locator("header [data-live-line]");
const status = (page: Page) => page.locator("header [data-status]");
const isLaptop = (name: string) => name === "laptop";

/** What any part of the page does to raise a live activity: one event on the root. */
const raise = (page: Page, text: string, icon = false) =>
  page.evaluate(
    ([line, arrow]) => document.documentElement.dispatchEvent(new CustomEvent("piloo:live-activity", { detail: { text: line, icon: arrow } })),
    [text, icon] as const,
  );

/** The FX switch is a control of the full island: this presses it without moving the pointer, which a held clock cannot wait for. */
const pressSwitch = (page: Page) => page.getByRole("switch", { name: "FX animations" }).evaluate((button) => (button as HTMLButtonElement).click());

const opacity = (page: Page, selector: string) => page.locator(selector).first().evaluate((e) => Number(getComputedStyle(e).opacity));

test.describe("on a laptop", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(!isLaptop(testInfo.project.name), "the mini island is a laptop's");
  });

  test("reshapes the island for 1.6 s, repeats the line in the polite status line, and returns", async ({ page }) => {
    await onHeldClock(page);
    await raise(page, "Piloo v1.0.0");
    await expect(island(page)).toHaveAttribute("data-state", "live");
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await advance(page, 20);
    await expect(status(page)).toHaveText("Piloo v1.0.0");

    // On its springs it settles to the line's own width (60 px of logo, the text, 18 px) and 48 px tall, still 12 px from the top.
    await advance(page, 880);
    const box = await rect(page, "header");
    expect(box.height).toBe(48);
    expect(box.y).toBe(12);
    expect(box.width).toBeGreaterThan(120);
    expect(box.width).toBeLessThan(272);
    await expect(line(page)).toHaveText("Piloo v1.0.0");
    expect(await opacity(page, "header [data-live-line]")).toBe(1);
    // The mini label and the clock make way for it.
    expect(await opacity(page, "header [data-mini]")).toBe(0);
    expect(await opacity(page, "header time")).toBe(0);

    // 1.6 s after the event it is over, to the 20 ms it took to read it back.
    await advance(page, 680);
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await advance(page, 30);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await advance(page, 1500);
    const rest = await rect(page, "header");
    expect(rest.height).toBe(44);
    expect(rest.width).toBeGreaterThan(box.width);
    expect(rest.width).toBeLessThanOrEqual(276);
    expect(await opacity(page, "header [data-mini]")).toBe(1);
    expect(await opacity(page, "header [data-live-line]")).toBe(0);
  });

  test("shows the north-east arrow only for a line that carries it, and is wider for it", async ({ page }) => {
    await onHeldClock(page);
    const arrow = page.locator("header .live-arrow");
    await raise(page, "Opening piloo.site", true);
    await advance(page, 1000);
    await expect(arrow).toBeVisible();
    const withArrow = (await rect(page, "header")).width;
    await advance(page, 2500);
    await raise(page, "Opening piloo.site", false);
    await advance(page, 1000);
    await expect(arrow).toBeHidden();
    expect(withArrow).toBeGreaterThan((await rect(page, "header")).width);
  });

  test("replaces the line of an activity already showing, and the 1.6 s start again", async ({ page }) => {
    await onHeldClock(page);
    await raise(page, "FX on");
    await advance(page, 1000);
    await raise(page, "Piloo v1.0.0");
    await advance(page, 1000);
    // The first would have gone at 1.6 s: the second is 1.0 s old and holds the island.
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await expect(line(page)).toHaveText("Piloo v1.0.0");
    await advance(page, 700);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
  });

  test("waits while the island is open, and shows once it has shut", async ({ page }) => {
    await onHeldClock(page);
    await page.mouse.move(720, 30);
    await advance(page, 700);
    await expect(island(page)).toHaveAttribute("data-state", "full");

    await raise(page, "Piloo v1.0.0");
    await advance(page, 20);
    // The status line has said it; the island has not changed.
    await expect(status(page)).toHaveText("Piloo v1.0.0");
    await advance(page, 3000);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    expect((await rect(page, "header")).height).toBe(56);

    // The pointer leaves: the island shuts after 300 ms, and the activity shows 160 ms after that.
    await page.mouse.move(720, 400);
    await advance(page, 299);
    await expect(island(page)).toHaveAttribute("data-state", "full");
    await advance(page, 2);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    await advance(page, 170);
    await expect(island(page)).toHaveAttribute("data-state", "live");
    await expect(line(page)).toHaveText("Piloo v1.0.0");
    await advance(page, 1700);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
  });

  test("waits for keyboard focus to leave too", async ({ page }) => {
    await onHeldClock(page);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Piloo, back to top" })).toBeFocused();
    await raise(page, "Piloo v1.0.0");
    await advance(page, 3000);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    await page.keyboard.press("Shift+Tab");
    await advance(page, 500);
    await expect(island(page)).toHaveAttribute("data-activity", "");
  });

  test("gives up on an activity that waited more than 8 s, and shows one that waited less", async ({ page }) => {
    await onHeldClock(page);
    await page.mouse.move(720, 30);
    await advance(page, 700);
    await raise(page, "Piloo v1.0.0");
    await advance(page, 8500);
    await page.mouse.move(720, 400);
    await advance(page, 2500);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    await expect(island(page)).toHaveAttribute("data-state", "mini");

    await page.mouse.move(720, 30);
    await advance(page, 700);
    await raise(page, "FX on");
    await advance(page, 7000);
    await page.mouse.move(720, 400);
    await advance(page, 800);
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await expect(line(page)).toHaveText("FX on");
  });

  test("says FX off and FX on from the FX switch, which is reachable while the island is open", async ({ page }) => {
    await onHeldClock(page);
    await page.mouse.move(720, 30);
    await advance(page, 700);
    await pressSwitch(page);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await advance(page, 20);
    await expect(status(page)).toHaveText("FX off");

    await page.mouse.move(720, 400);
    await advance(page, 520);
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await expect(line(page)).toHaveText("FX off");
    // With motion off it shows in the mini island's own size, easing in over about 0.12 s.
    const box = await rect(page, "header");
    expect(box.height).toBe(44);
    expect(box.width).toBeGreaterThanOrEqual(268);
    expect(box.width).toBeLessThanOrEqual(276);
    await advance(page, 200);
    expect(await opacity(page, "header [data-live-line]")).toBe(1);
    expect(await rect(page, "header")).toMatchObject({ height: 44, width: box.width });
    await advance(page, 1500);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");

    await page.mouse.move(720, 30);
    await advance(page, 700);
    await pressSwitch(page);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await advance(page, 20);
    await expect(status(page)).toHaveText("FX on");
    await page.mouse.move(720, 400);
    await advance(page, 1400);
    await expect(line(page)).toHaveText("FX on");
    expect((await rect(page, "header")).height).toBe(48);
  });
});

test.describe("on a tablet and a phone", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(isLaptop(testInfo.project.name), "the live line under the full island is touch's");
  });

  test("extends the full island downward by a 28 px line, then retracts", async ({ page }) => {
    await onHeldClock(page);
    expect(await rect(page, "header")).toMatchObject({ height: 56, y: 8 });
    await raise(page, "Piloo v1.0.0");
    // On touch it shows at once, and the island stays full.
    await expect(island(page)).toHaveAttribute("data-state", "full");
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await advance(page, 1000);
    const box = await rect(page, "header");
    expect(box.height).toBe(84);
    expect(box.y).toBe(8);
    await expect(line(page)).toHaveText("Piloo v1.0.0");
    expect(await opacity(page, "header [data-live-line]")).toBe(1);
    const live = await rect(page, "header [data-live-line]");
    expect(live.height).toBeGreaterThanOrEqual(27);
    expect(live.height).toBeLessThanOrEqual(29);
    // It sits under the row of controls, inside the island's bottom border.
    expect(Math.abs(live.y + live.height - (box.y + box.height - 2))).toBeLessThanOrEqual(1);
    await expect(status(page)).toHaveText("Piloo v1.0.0");

    await advance(page, 700);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    await advance(page, 1200);
    expect(await rect(page, "header")).toMatchObject({ height: 56, y: 8 });
    expect(await opacity(page, "header [data-live-line]")).toBe(0);
  });

  test("says FX off from the switch at once, with the line under the island at its final size", async ({ page }) => {
    await onHeldClock(page);
    await pressSwitch(page);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await advance(page, 20);
    await expect(status(page)).toHaveText("FX off");
    await advance(page, 300);
    // With motion off the size swaps at once and only the line eases in.
    expect(await rect(page, "header")).toMatchObject({ height: 84 });
    await expect(line(page)).toHaveText("FX off");
    expect(await opacity(page, "header [data-live-line]")).toBe(1);
    await advance(page, 1500);
    expect((await rect(page, "header")).height).toBe(56);
  });
});

test("says FX off when the system's reduced-motion preference turns on in the middle of the page, and FX on when it turns off", async ({ page }) => {
  await onHeldClock(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await advance(page, 20);
  await expect(status(page)).toHaveText("FX off");
  await advance(page, 2000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  await advance(page, 20);
  await expect(status(page)).toHaveText("FX on");
});

test.describe("with motion off", () => {
  test("is at the mini island's own size, easing the line in over about 0.12 s", async ({ page }, testInfo) => {
    test.skip(!isLaptop(testInfo.project.name), "the mini island is a laptop's");
    await storeFx(page, "off");
    await onHeldClock(page);
    const before = await rect(page, "header");
    await raise(page, "Piloo v1.0.0");
    await advance(page, 16);
    const early = await opacity(page, "header [data-live-line]");
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThan(1);
    await advance(page, 200);
    expect(await opacity(page, "header [data-live-line]")).toBe(1);
    expect(await rect(page, "header")).toMatchObject({ width: before.width, height: 44 });
    await expect(line(page)).toHaveText("Piloo v1.0.0");
    await advance(page, 1600);
    await advance(page, 400);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    expect(await opacity(page, "header [data-live-line]")).toBe(0);
  });

  test.describe("under reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("shows the line in the mini island's own size, and the switch stays off", async ({ page }, testInfo) => {
      test.skip(!isLaptop(testInfo.project.name), "the mini island is a laptop's");
      await onHeldClock(page);
      const before = await rect(page, "header");
      await raise(page, "Piloo v1.0.0");
      await advance(page, 300);
      expect(await rect(page, "header")).toMatchObject({ width: before.width, height: 44 });
      expect(await opacity(page, "header [data-live-line]")).toBe(1);
    });
  });
});

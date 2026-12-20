import type { Page } from "@playwright/test";
import { advance, expect, onHeldClock, onTap, rect, storeFx, test } from "./support";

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

/** Opens the mini island by hand: a laptop's pointer comes in, a tablet's or a phone's mini island is tapped. */
async function openByHand(page: Page) {
  if (onTap(page)) {
    const box = (await page.locator("header [data-open]").boundingBox())!;
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  } else await page.mouse.move(720, 30);
}

/** Leaves the island by hand: a laptop's pointer goes away (the island shuts 300 ms later), a tap on the page outside shuts a tap-opened island at once. */
async function leaveByHand(page: Page) {
  if (onTap(page)) await page.touchscreen.tap(200, 500);
  else await page.mouse.move(720, 400);
}

test.describe("on a laptop, a tablet, and a phone", () => {
  /** How far the island sits from the top of the window. */
  const top = (page: Page) => (onTap(page) ? 8 : 12);

  test("reshapes the island for 1.6 s, repeats the line in the polite status line, and returns", async ({ page }) => {
    await onHeldClock(page);
    await raise(page, "piloo.site");
    await expect(island(page)).toHaveAttribute("data-state", "live");
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await advance(page, 20);
    await expect(status(page)).toHaveText("piloo.site");

    // On its springs it settles to the line's own width (60 px of logo, the text, 18 px) and the height it rests at, 44 px, still 12 px (8 on a tablet and a phone) from the top.
    await advance(page, 880);
    const box = await rect(page, "header");
    expect(box.height).toBe(44);
    expect(box.y).toBe(top(page));
    expect(box.width).toBeGreaterThan(120);
    expect(box.width).toBeLessThan(272);
    await expect(line(page)).toHaveText("piloo.site");
    expect(await opacity(page, "header [data-live-line]")).toBe(1);
    // The mini label and the clock make way for it.
    expect(await opacity(page, "header [data-mini]")).toBe(0);
    expect(await opacity(page, "header time")).toBe(0);
    // It is inside the island: nothing hangs under it.
    const inside = await rect(page, "header [data-live-line]");
    expect(inside.y).toBeGreaterThanOrEqual(box.y);
    expect(inside.y + inside.height).toBeLessThanOrEqual(box.y + box.height);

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
    expect(await opacity(page, "header time")).toBe(1);
    expect(await opacity(page, "header [data-live-line]")).toBe(0);
  });

  test("changes only the island's length for a live activity: its height and its top stay what they are at rest, at every sample, there and back", async ({ page }) => {
    await onHeldClock(page);
    const rest = await rect(page, "header");
    expect(rest.height).toBe(44);
    for (const [text, icon] of [
      ["piloo.site", false],
      ["Opening piloo.site", true],
    ] as const) {
      await raise(page, text, icon);
      const seen: { width: number; height: number; y: number }[] = [];
      // Every 20 ms from the event to well after the 1.6 s: the springs' whole way to the activity and back.
      for (let spent = 0; spent < 2800; spent += 20) {
        await advance(page, 20);
        seen.push(await rect(page, "header"));
      }
      expect(new Set(seen.map(({ height }) => height)), `the height through "${text}"`).toEqual(new Set([rest.height]));
      expect(new Set(seen.map(({ y }) => y)), `the top through "${text}"`).toEqual(new Set([rest.y]));
      // The length did change: shorter than the mini island, and back to it at the end.
      expect(Math.min(...seen.map(({ width }) => width)), `the length through "${text}"`).toBeLessThan(rest.width - 8);
      expect(Math.abs(seen.at(-1)!.width - rest.width)).toBeLessThanOrEqual(2);
      await expect(island(page)).toHaveAttribute("data-state", "mini");
    }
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
    await raise(page, "piloo.site");
    await advance(page, 1000);
    // The first would have gone at 1.6 s: the second is 1.0 s old and holds the island.
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await expect(line(page)).toHaveText("piloo.site");
    await advance(page, 700);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
  });

  test("waits while the island is open, and shows once it has shut", async ({ page }) => {
    await onHeldClock(page);
    await openByHand(page);
    await advance(page, 700);
    await expect(island(page)).toHaveAttribute("data-state", "full");

    await raise(page, "piloo.site");
    await advance(page, 20);
    // The status line has said it; the island has not changed.
    await expect(status(page)).toHaveText("piloo.site");
    await advance(page, 3000);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    expect((await rect(page, "header")).height).toBe(56);

    await leaveByHand(page);
    if (onTap(page)) {
      // A tap outside shuts a tap-opened island at once, and the activity shows 160 ms after that.
      await expect(island(page)).toHaveAttribute("data-state", "mini");
      await advance(page, 150);
      await expect(island(page)).not.toHaveAttribute("data-activity", "");
    } else {
      // The pointer leaves: the island shuts after 300 ms, and the activity shows 160 ms after that.
      await advance(page, 299);
      await expect(island(page)).toHaveAttribute("data-state", "full");
      await advance(page, 2);
      await expect(island(page)).toHaveAttribute("data-state", "mini");
      await expect(island(page)).not.toHaveAttribute("data-activity", "");
    }
    await advance(page, 170);
    await expect(island(page)).toHaveAttribute("data-state", "live");
    await expect(line(page)).toHaveText("piloo.site");
    await advance(page, 1700);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
  });

  test("waits for keyboard focus to leave too", async ({ page }) => {
    await onHeldClock(page);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    // A laptop's second stop is the logo; a tablet's and a phone's is the one control of the mini island.
    if (onTap(page)) await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
    else await expect(page.getByRole("link", { name: "Piloo, back to top" })).toBeFocused();
    await raise(page, "piloo.site");
    await advance(page, 3000);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    await page.keyboard.press("Shift+Tab");
    await advance(page, 500);
    await expect(island(page)).toHaveAttribute("data-activity", "");
  });

  test("gives up on an activity that waited more than 8 s, and shows one that waited less", async ({ page }) => {
    await onHeldClock(page);
    await openByHand(page);
    await advance(page, 700);
    await raise(page, "piloo.site");
    await advance(page, 8500);
    await leaveByHand(page);
    await advance(page, 2500);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    await expect(island(page)).toHaveAttribute("data-state", "mini");

    await openByHand(page);
    await advance(page, 700);
    await raise(page, "FX on");
    await advance(page, 7000);
    await leaveByHand(page);
    await advance(page, 800);
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await expect(line(page)).toHaveText("FX on");
  });

  test("says FX off and FX on from the FX switch, which is reachable while the island is open", async ({ page }, testInfo) => {
    test.skip(!isLaptop(testInfo.project.name), "a tap-opened island shuts on the switch, which the next test follows");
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
    expect((await rect(page, "header")).height).toBe(44);
  });

  test("shuts a tap-opened island on the FX switch and plays FX off, then FX on, in the island at once", async ({ page }, testInfo) => {
    test.skip(isLaptop(testInfo.project.name), "a laptop's island waits for the pointer to leave");
    await onHeldClock(page);
    await openByHand(page);
    await advance(page, 700);
    await pressSwitch(page);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(island(page)).toHaveAttribute("data-state", "live");
    await expect(island(page)).toHaveAttribute("data-activity", "");
    await advance(page, 20);
    await expect(status(page)).toHaveText("FX off");
    // With motion off it is the mini island's own size at once, the line easing in over about 0.12 s.
    await advance(page, 200);
    await expect(line(page)).toHaveText("FX off");
    expect(await rect(page, "header")).toMatchObject({ height: 44, y: 8 });
    expect(await opacity(page, "header [data-live-line]")).toBe(1);
    await advance(page, 1500);
    await expect(island(page)).toHaveAttribute("data-state", "mini");

    await openByHand(page);
    await advance(page, 700);
    await pressSwitch(page);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expect(island(page)).toHaveAttribute("data-state", "live");
    await advance(page, 20);
    await expect(status(page)).toHaveText("FX on");
    await advance(page, 1000);
    await expect(line(page)).toHaveText("FX on");
    expect(await rect(page, "header")).toMatchObject({ height: 44, y: 8 });
    await advance(page, 1000);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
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
  test("is at the island's own size, easing the line in over about 0.12 s", async ({ page }) => {
    await storeFx(page, "off");
    await onHeldClock(page);
    const before = await rect(page, "header");
    await raise(page, "piloo.site");
    // The line eases in, never at once: it is part-way at some frame, and whole within 0.2 s. GSAP's ticker sleeps when nothing else
    // draws, and the first frame it draws after waking is a longer one (about 33 ms), so no one frame is the one to read: each 4 ms is.
    const seen = [await opacity(page, "header [data-live-line]")];
    for (let spent = 0; spent < 200 && seen.at(-1)! < 1; spent += 4) {
      await advance(page, 4);
      seen.push(await opacity(page, "header [data-live-line]"));
    }
    expect(seen.some((value) => value > 0 && value < 1), "the line was part-way at some frame").toBe(true);
    expect(seen.at(-1)).toBe(1);
    expect(await rect(page, "header")).toMatchObject({ width: before.width, height: 44 });
    await expect(line(page)).toHaveText("piloo.site");
    await advance(page, 1600);
    await advance(page, 400);
    await expect(island(page)).not.toHaveAttribute("data-activity", "");
    expect(await opacity(page, "header [data-live-line]")).toBe(0);
  });

  test.describe("under reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("shows the line in the island's own size, and the switch stays off", async ({ page }) => {
      await onHeldClock(page);
      const before = await rect(page, "header");
      await raise(page, "piloo.site");
      await advance(page, 300);
      expect(await rect(page, "header")).toMatchObject({ width: before.width, height: 44 });
      expect(await opacity(page, "header [data-live-line]")).toBe(1);
    });
  });
});

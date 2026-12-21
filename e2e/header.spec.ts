import type { Page } from "@playwright/test";
import { advance, expect, islandAtRest, onHeldClock, onTap, openIsland, painted, rect, storeFx, test, whenSettled } from "./support";

const nav = [
  ["01 Projects", "projects"],
  ["02 Contacts", "contacts"],
] as const;

/** The full island's width on a touch layout: the window's less 16 px, at most 640 px, an even number of pixels. */
const touchWidth = (window: number) => 2 * Math.round(Math.floor(Math.min(window - 16, 640)) / 2);

const island = (page: Page) => page.locator("header");
const isLaptop = (name: string) => name === "laptop";

/** The mini island's width is measured from its text: about 272 px, within a few pixels of it. */
const MINI = { least: 268, most: 276 };

test.describe("the island at rest", () => {
  test("is the mini island in every window: a laptop's 12 px from the top, a tablet's and a phone's 8 px", async ({ page }, testInfo) => {
    await page.goto("/");
    await whenSettled(page);
    const box = await islandAtRest(page);

    expect(await island(page).evaluate((e) => getComputedStyle(e).position)).toBe("fixed");
    // Centred in the window, whatever its width: the window less the scrollbar's gutter on a laptop.
    const visible = await page.evaluate(() => document.documentElement.clientWidth);
    expect(Math.abs(box.x + box.width / 2 - visible / 2)).toBeLessThanOrEqual(1);

    expect(box.width).toBeGreaterThanOrEqual(MINI.least);
    expect(box.width).toBeLessThanOrEqual(MINI.most);
    expect([box.height, box.y]).toEqual([44, isLaptop(testInfo.project.name) ? 12 : 8]);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    // The mini island names the home position and tells the time in Jakarta.
    await expect(island(page).locator("[data-name] .scramble-out")).toHaveText("Home");
    await expect(island(page).locator("[data-digit]")).toHaveText(["0", "0"]);
    await expect(island(page).locator("time")).toHaveText(/^\d\d:\d\d WIB$/);
    await expect(island(page).locator("time")).toBeVisible();
    // Its full-size parts are out of sight and out of reach until it opens.
    await expect(island(page).locator("[data-stage]")).toHaveCSS("opacity", "0");
    await expect(island(page).locator("[data-tools]")).toHaveCSS("pointer-events", "none");
  });

  test("holds the logo at 16 px with its brand link in every state, and no Skills", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    expect(await rect(page, "header img")).toMatchObject({ width: 16, height: 16 });
    const brand = page.getByRole("link", { name: "Piloo, back to top" });
    await expect(brand).toHaveAttribute("href", "#top");
    // The logo keeps 12 px from the top and bottom edges of the island, in both states.
    const box = await islandAtRest(page);
    const logo = await rect(page, "header img");
    expect(logo.y - box.y).toBeGreaterThanOrEqual(12);
    expect(box.y + box.height - (logo.y + logo.height)).toBeGreaterThanOrEqual(12);
    await expect(page.getByText("Skills")).toHaveCount(0);
  });

  test("is the full island in the markup, so a page with no script shows it whole", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/");
    const box = await rect(page, "header");
    expect([box.width, box.height]).toEqual([640, 56]);
    for (const [name] of nav) await expect(page.getByRole("link", { name })).toBeVisible();
    await expect(page.getByRole("link", { name: "Piloo, back to top" })).toBeVisible();
    await expect(page.locator("header [data-wordmark]")).toBeVisible();
    await expect(page.locator("header [data-mini]")).toBeHidden();
    // The clock has no time to show and the switch nothing to switch.
    await expect(page.locator("header time")).toBeHidden();
    await expect(page.getByRole("switch")).toBeHidden();
    await context.close();
  });

  test("is the full island on a phone too with no script, and its one control for opening is not shown", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.goto("/");
    const box = await rect(page, "header");
    expect([box.width, box.height]).toEqual([touchWidth(390), 56]);
    for (const [name] of nav) await expect(page.getByRole("link", { name })).toBeVisible();
    await expect(page.getByRole("link", { name: "Piloo, back to top" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Open navigation" })).toBeHidden();
    await expect(page.locator("header [data-mini]")).toBeHidden();
    // The navigation fits between the logo and where the switch will be.
    const row = await page.evaluate(() => {
      const [brand, links] = [document.querySelector("header .brand")!.getBoundingClientRect(), [...document.querySelectorAll("header nav a")].map((a) => a.getBoundingClientRect())];
      return { brandRight: brand.right, first: links[0].left, last: links[links.length - 1].right, island: document.querySelector("header")!.getBoundingClientRect().right };
    });
    expect(row.first).toBeGreaterThanOrEqual(row.brandRight - 1);
    expect(row.last).toBeLessThanOrEqual(row.island);
    await context.close();
  });
});

test.describe("opening and shutting on a laptop", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(!isLaptop(testInfo.project.name), "only a laptop has a mini island that opens");
  });

  test("opens 100 ms after the pointer comes in and shuts 300 ms after it has gone", async ({ page }) => {
    await onHeldClock(page);
    await page.mouse.move(720, 30);
    await advance(page, 99);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await advance(page, 2);
    await expect(island(page)).toHaveAttribute("data-state", "full");
    // The springs settle on 640 x 56 and the island keeps its 12 px from the top.
    await advance(page, 2000);
    expect(await rect(page, "header")).toMatchObject({ width: 640, height: 56, y: 12 });

    await page.mouse.move(720, 400);
    await advance(page, 299);
    await expect(island(page)).toHaveAttribute("data-state", "full");
    await advance(page, 2);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await advance(page, 2000);
    const box = await rect(page, "header");
    expect(box.width).toBeGreaterThanOrEqual(MINI.least);
    expect(box.width).toBeLessThanOrEqual(MINI.most);
    expect(box.height).toBe(44);
  });

  test("does not shut while the pointer comes back inside the 300 ms, nor open for a pass of less than 100 ms", async ({ page }) => {
    await onHeldClock(page);
    await page.mouse.move(720, 30);
    await advance(page, 60);
    await page.mouse.move(720, 400);
    await advance(page, 500);
    await expect(island(page)).toHaveAttribute("data-state", "mini");

    await page.mouse.move(720, 30);
    await advance(page, 150);
    await page.mouse.move(720, 400);
    await advance(page, 200);
    await page.mouse.move(720, 30);
    await advance(page, 400);
    await expect(island(page)).toHaveAttribute("data-state", "full");
  });

  test("takes the pointer 10 px beyond its box: inside at 8 px above it, outside at 11 px", async ({ page }) => {
    await onHeldClock(page);
    // The mini island's top edge is at 12 px: 11 px above it is y = 1.
    await page.mouse.move(720, 1);
    await advance(page, 500);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await page.mouse.move(720, 4);
    await advance(page, 150);
    await expect(island(page)).toHaveAttribute("data-state", "full");
  });

  test("opens when keyboard focus comes inside, and shuts 300 ms after it has left", async ({ page }) => {
    await onHeldClock(page);
    // The Skip to content link is the first stop and lies outside the island.
    await page.keyboard.press("Tab");
    await advance(page, 500);
    await expect(island(page)).toHaveAttribute("data-state", "mini");

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Piloo, back to top" })).toBeFocused();
    await expect(island(page)).toHaveAttribute("data-state", "full");
    await advance(page, 2000);
    expect(await rect(page, "header")).toMatchObject({ width: 640, height: 56 });

    // It stays open while focus moves inside it, to the last control.
    for (let stop = 0; stop < 3; stop++) await page.keyboard.press("Tab");
    await expect(page.getByRole("switch", { name: "FX animations" })).toBeFocused();
    await advance(page, 1000);
    await expect(island(page)).toHaveAttribute("data-state", "full");

    // Back to the first stop, outside it: it shuts after 300 ms.
    for (let stop = 0; stop < 4; stop++) await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await advance(page, 299);
    await expect(island(page)).toHaveAttribute("data-state", "full");
    await advance(page, 2);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
  });

  test("is at its final size at once with FX off, and only its contents ease", async ({ page }) => {
    await storeFx(page, "off");
    await onHeldClock(page);
    await page.mouse.move(720, 30);
    await advance(page, 130);
    // 30 ms after it opened: on springs it would be a little wider than the mini island.
    expect(await rect(page, "header")).toMatchObject({ width: 640, height: 56 });
    await page.mouse.move(720, 400);
    await advance(page, 340);
    expect((await rect(page, "header")).height).toBe(44);
  });
});

test.describe("under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the island is at its final size at once", async ({ page }, testInfo) => {
    await onHeldClock(page);
    if (onTap(page)) {
      const box = (await page.locator("header [data-open]").boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    } else await page.mouse.move(720, 30);
    await advance(page, 130);
    const visible = await page.evaluate(() => document.documentElement.clientWidth);
    expect(await rect(page, "header")).toMatchObject({ width: isLaptop(testInfo.project.name) ? 640 : touchWidth(visible), height: 56 });
  });
});

test.describe("opening and shutting by a tap, on a tablet and on a phone", () => {
  test.beforeEach(({ page }, testInfo) => {
    test.skip(isLaptop(testInfo.project.name), "a laptop's mouse opens the island by a hover");
    expect(onTap(page)).toBe(true);
  });

  /** The full island's width in this window. */
  const openWidth = (page: Page) => page.evaluate(() => document.documentElement.clientWidth).then(touchWidth);

  const opener = (page: Page) => page.getByRole("button", { name: "Open navigation" });
  const centre = async (page: Page, selector: string) => {
    const box = (await page.locator(selector).first().boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  /** A tap that does not wait on actionability, which a held clock cannot give it. */
  const tapAt = async (page: Page, selector: string) => {
    const { x, y } = await centre(page, selector);
    await page.touchscreen.tap(x, y);
  };

  test("is one button named Open navigation, which a tap anywhere on the mini island presses", async ({ page }) => {
    await onHeldClock(page);
    await expect(opener(page)).toHaveAttribute("aria-expanded", "false");
    // It covers the whole mini island, 44 px tall at least.
    const box = await rect(page, "header");
    const button = await rect(page, "header [data-open]");
    expect(button.height).toBeGreaterThanOrEqual(40);
    expect(button.width).toBeGreaterThanOrEqual(box.width - 6);
    expect(await rect(page, "header")).toMatchObject({ height: 44, y: 8 });

    // On the logo, which is no target of its own while the island is mini: it opens the island and goes nowhere.
    await tapAt(page, "header img");
    await expect(island(page)).toHaveAttribute("data-state", "full");
    await expect(opener(page)).toHaveAttribute("aria-expanded", "true");
    expect(new URL(page.url()).hash).toBe("");
    await advance(page, 2000);
    expect(await rect(page, "header")).toMatchObject({ width: await openWidth(page), height: 56, y: 8 });
    await expect(page.getByRole("link", { name: "Piloo, back to top" })).toBeVisible();
  });

  for (const selector of ["header time", "header [data-name]", "header [data-open]"]) {
    test(`opens from a tap on ${selector.replace("header ", "")}`, async ({ page }) => {
      await onHeldClock(page);
      await tapAt(page, selector);
      await expect(island(page)).toHaveAttribute("data-state", "full");
    });
  }

  test("takes the brand link in the full island, and shuts after it", async ({ page }) => {
    await onHeldClock(page);
    await tapAt(page, "header [data-open]");
    await advance(page, 1500);
    await tapAt(page, "header .brand");
    await expect(page).toHaveURL(/#top$/);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
  });

  test("shuts after a section is chosen", async ({ page }) => {
    await onHeldClock(page);
    await tapAt(page, "header [data-open]");
    await advance(page, 1500);
    await tapAt(page, "header nav a[href='#projects']");
    await expect(page).toHaveURL(/#projects$/);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await advance(page, 2000);
    expect(await rect(page, "header")).toMatchObject({ height: 44, y: 8 });
    await expect(opener(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("shuts after a tap outside it, and a tap inside its empty space keeps it open", async ({ page }) => {
    await onHeldClock(page);
    await tapAt(page, "header [data-open]");
    await advance(page, 1500);
    // The full island's empty space, between the logo (and the wordmark, where there is room for it) and the navigation, is not outside it.
    const box = await rect(page, "header");
    const [brand, links] = [await rect(page, "header .brand"), await rect(page, "header nav a")];
    await page.touchscreen.tap((brand.x + brand.width + links.x) / 2, box.y + box.height / 2);
    await advance(page, 400);
    await expect(island(page)).toHaveAttribute("data-state", "full");
    await page.touchscreen.tap(200, 500);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await advance(page, 2000);
    expect((await rect(page, "header")).height).toBe(44);
    // A tap outside a shut island does nothing.
    await page.touchscreen.tap(200, 500);
    await advance(page, 300);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
  });

  test("shuts on Escape, and keeps the focus on the one control without opening again", async ({ page }) => {
    await onHeldClock(page);
    await tapAt(page, "header [data-open]");
    await advance(page, 1500);
    await page.getByRole("link", { name: "Piloo, back to top" }).focus();
    await page.keyboard.press("Escape");
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await expect(opener(page)).toBeFocused();
    await advance(page, 2000);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    expect((await rect(page, "header")).height).toBe(44);
  });

  test("shuts at once on a tap on the FX switch, and the switch's own line plays in the island straight away", async ({ page }) => {
    await onHeldClock(page);
    await tapAt(page, "header [data-open]");
    await advance(page, 1500);
    await tapAt(page, "header [data-tools] button");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(island(page)).not.toHaveAttribute("data-state", "full");
    await advance(page, 300);
    await expect(island(page)).toHaveAttribute("data-state", "live");
    await expect(page.locator("header [data-live-line]")).toHaveText("FX off");
    // With motion off the island is at the mini island's own size at once, and the line is in it.
    expect(await rect(page, "header")).toMatchObject({ height: 44, y: 8 });
  });

  test("opens when keyboard focus comes inside, and shuts 300 ms after it has left", async ({ page }) => {
    await onHeldClock(page);
    await page.keyboard.press("Tab");
    await advance(page, 500);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await page.keyboard.press("Tab");
    await expect(opener(page)).toBeFocused();
    await expect(island(page)).toHaveAttribute("data-state", "full");
    await expect(opener(page)).toHaveAttribute("aria-expanded", "true");
    // It stays open as focus moves inside it: the logo, the two sections, the switch.
    for (let stop = 0; stop < 4; stop++) await page.keyboard.press("Tab");
    await expect(page.getByRole("switch", { name: "FX animations" })).toBeFocused();
    await advance(page, 1000);
    await expect(island(page)).toHaveAttribute("data-state", "full");
    for (let stop = 0; stop < 5; stop++) await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await advance(page, 299);
    await expect(island(page)).toHaveAttribute("data-state", "full");
    await advance(page, 2);
    await expect(island(page)).toHaveAttribute("data-state", "mini");
  });

  test("is at its final size at once with FX off, and only its contents ease", async ({ page }) => {
    await storeFx(page, "off");
    await onHeldClock(page);
    await tapAt(page, "header [data-open]");
    await advance(page, 60);
    expect(await rect(page, "header")).toMatchObject({ width: await openWidth(page), height: 56 });
    await page.touchscreen.tap(200, 500);
    await advance(page, 60);
    expect((await rect(page, "header")).height).toBe(44);
  });

  test("is the mini island at every width, 820 px and 390 px alike, and keeps its one control", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    for (const width of [820, 390, 820]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(island(page), `${width} px`).toHaveAttribute("data-state", "mini");
      await expect(opener(page), `${width} px`).toBeVisible();
      const box = await islandAtRest(page);
      expect(box.width, `${width} px`).toBeGreaterThanOrEqual(MINI.least);
      expect(box.width, `${width} px`).toBeLessThanOrEqual(MINI.most);
    }
  });
});

const opacity = (page: Page, selector: string) => page.locator(selector).first().evaluate((e) => Number(getComputedStyle(e).opacity));

/** Shuts the open island by hand: a tap window's Escape, a mouse's leaving, and waits for the mini island. */
async function shut(page: Page) {
  if (onTap(page)) await page.keyboard.press("Escape");
  else await page.mouse.move(5, 500);
  await expect(island(page)).toHaveAttribute("data-state", "mini");
}

test.describe("the touch layouts", () => {
  test("rest the island as the mini island from 768 to 1023 px, and show the clock in the open island from 900 px and the wordmark from 480 px", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    for (const [width, clock, wordmark] of [
      [1023, true, true],
      [900, true, true],
      [899, false, true],
      [768, false, true],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await expect(island(page), `${width} px`).toHaveAttribute("data-state", "mini");
      // The island is sized on the window's own resize, which a read right after the resize can beat.
      await expect
        .poll(async () => {
          const { width: now, height, y } = await rect(page, "header");
          return now >= MINI.least && now <= MINI.most && height === 44 && y === 8;
        }, `${width} px`)
        .toBe(true);
      await islandAtRest(page);
      // The mini island has the clock at every width.
      expect(await opacity(page, "header time"), `${width} px, at rest`).toBe(1);

      const open = await openIsland(page);
      expect(open.height, `${width} px`).toBe(56);
      // `min(100% - 16px, 640px)` of the window less the scrollbar's gutter, which this window, a laptop's, has.
      const visible = await page.evaluate(() => document.documentElement.clientWidth);
      expect(open.width, `${width} px`).toBe(touchWidth(visible));
      expect(await opacity(page, "header time"), `${width} px, open`).toBe(clock ? 1 : 0);
      if (wordmark) await expect(island(page).locator("[data-wordmark]"), `${width} px`).toBeVisible();
      else await expect(island(page).locator("[data-wordmark]"), `${width} px`).toBeHidden();
      await shut(page);
    }
  });

  test("rest the island as the mini island, with its clock, down to 320 px, and show the wordmark from 480 px once it is open", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    for (const [width, wordmark] of [
      [767, true],
      [560, true],
      [480, true],
      [479, false],
      [390, false],
      [360, false],
      [320, false],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await expect(island(page), `${width} px`).toHaveAttribute("data-state", "mini");
      const visible = await page.evaluate(() => document.documentElement.clientWidth);
      await expect
        .poll(async () => {
          const { width: now, height } = await rect(page, "header");
          return now >= MINI.least && now <= MINI.most && height === 44 && now <= visible - 16;
        }, `${width} px`)
        .toBe(true);
      await islandAtRest(page);
      // The clock shows its whole time, WIB included, inside the island.
      const inside = await page.evaluate(() => {
        const clock = document.querySelector("header time")!.getBoundingClientRect();
        const label = document.querySelector("header [data-mini]")!.getBoundingClientRect();
        const box = document.querySelector("header")!.getBoundingClientRect();
        return { room: clock.left - label.right, edge: box.right - clock.right };
      });
      await expect(island(page).locator("time"), `${width} px`).toHaveText(/^\d\d:\d\d WIB$/);
      expect(inside.room, `${width} px`).toBeGreaterThanOrEqual(8);
      expect(inside.edge, `${width} px`).toBeGreaterThanOrEqual(12);

      await openIsland(page);
      if (wordmark) await expect(island(page).locator("[data-wordmark]"), `${width} px`).toBeVisible();
      else await expect(island(page).locator("[data-wordmark]"), `${width} px`).toBeHidden();
      // Nothing of the open island leaves it: the navigation sits between the logo and the switch.
      const row = await page.evaluate(() => {
        const rects = (selector: string) => [...document.querySelectorAll(selector)].map((e) => e.getBoundingClientRect());
        const [box] = rects("header");
        const links = rects("header nav a");
        const [tools] = rects("header .island-tools");
        const [brand] = rects("header .brand");
        return { box, first: links[0], last: links[links.length - 1], tools, brand };
      });
      expect(row.first.left, `${width} px: the navigation starts inside the island`).toBeGreaterThanOrEqual(row.box.left);
      expect(row.last.right, `${width} px: the navigation ends before the switch's text`).toBeLessThanOrEqual(row.tools.left + 16);
      expect(row.tools.right, `${width} px`).toBeLessThanOrEqual(row.box.right);
      expect(row.brand.right, `${width} px`).toBeLessThanOrEqual(row.first.left + 16);
      // No two texts of the open island touch: at least 8 px of air from the last letter of one (a link's number and label count as one) to the first of the next.
      const gaps = await page.evaluate(() => {
        const texts = [...document.querySelectorAll("header :is(nav a, .fx-label, [data-wordmark])")]
          .filter((element) => element.getBoundingClientRect().width > 0 && getComputedStyle(element).visibility !== "hidden")
          .map((element) => {
            const range = document.createRange();
            range.selectNodeContents(element);
            const rects = [...range.getClientRects()].filter((box) => box.width > 0 && box.height > 0);
            return {
              text: element.textContent!.trim(),
              left: Math.min(...rects.map((box) => box.left)),
              right: Math.max(...rects.map((box) => box.right)),
            };
          })
          .sort((a, b) => a.left - b.left);
        return texts.slice(1).map((next, i) => ({ between: `${texts[i].text} and ${next.text}`, air: next.left - texts[i].right }));
      });
      expect(gaps.length, `${width} px: the texts counted`).toBeGreaterThanOrEqual(2);
      // A desktop window with a classic scrollbar is 15 px narrower than a phone of that width: its texts sit 2 px apart at 320 px, still apart.
      const least = visible === width ? 8 : 2;
      for (const { between, air } of gaps) expect(air, `${width} px: ${between}`).toBeGreaterThanOrEqual(least);
      // Shut again for the next width.
      await page.getByRole("button", { name: "Open navigation" }).evaluate((button) => (button as HTMLButtonElement).click());
      await expect(island(page), `${width} px`).toHaveAttribute("data-state", "mini");
    }
  });

  test("keep both navigation labels in view at 390 px, in every section", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await whenSettled(page);
    await openIsland(page);
    for (const id of ["top", "projects", "contacts"]) {
      await page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: "instant" }), id);
      for (const [name] of nav) {
        await expect(page.getByRole("link", { name }), `${name} at ${id}`).toBeInViewport({ ratio: 1 });
      }
    }
  });

  test("keeps the mini island at rest as a laptop's window narrows and grows again, and opens it by the mouse at 800 px", async ({ page }, testInfo) => {
    test.skip(!isLaptop(testInfo.project.name), "the laptop project's mouse is the only one that opens the island by a hover in a narrow window");
    await page.goto("/");
    await whenSettled(page);
    await page.setViewportSize({ width: 800, height: 900 });
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    await expect(page.locator("header [data-open]")).toBeHidden();
    const narrow = await openIsland(page);
    expect(narrow).toMatchObject({ width: touchWidth(await page.evaluate(() => document.documentElement.clientWidth)), height: 56, y: 8 });
    await shut(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(island(page)).toHaveAttribute("data-state", "mini");
    const box = await islandAtRest(page);
    expect(box.width).toBeGreaterThanOrEqual(MINI.least);
    expect(box.width).toBeLessThanOrEqual(MINI.most);
    expect([box.height, box.y]).toEqual([44, 12]);
  });
});

test("gives every control of the island a target of 44 px on touch, and 32 px on a laptop for the navigation and the switch", async ({ page }, testInfo) => {
  await page.goto("/");
  await whenSettled(page);
  await openIsland(page);
  const laptop = isLaptop(testInfo.project.name);
  const targets = await page.locator("header a, header button").evaluateAll((all) =>
    all
      .filter((e) => !e.closest("[aria-hidden='true']") && e.getClientRects().length > 0)
      .map((e) => {
        const { width, height } = e.getBoundingClientRect();
        return { name: e.getAttribute("aria-label") ?? e.getAttribute("href")!, width, height };
      }),
  );
  // The one control for opening the mini island, where a tap opens it, is a control too, and stays behind the others once open.
  const names = ["Piloo, back to top", "#projects", "#contacts", "FX animations"];
  expect(targets.map(({ name }) => name)).toEqual(onTap(page) ? ["Open navigation", ...names] : names);
  for (const { name, width, height } of targets) {
    const least = laptop ? (name === "Piloo, back to top" ? 16 : 32) : 44;
    expect(Math.min(width, height), name).toBeGreaterThanOrEqual(least);
  }
});

test("centres the open navigation in the free space between the logo group and the clock group, not in the island", async ({ page }, testInfo) => {
  await page.goto("/");
  await openIsland(page);
  const gaps = await page.evaluate(() => {
    const shown = (selector: string) => {
      const element = document.querySelector(selector)!;
      const style = getComputedStyle(element);
      // A phone's clock is in its mini island and goes as it opens: it is no part of the full island.
      return style.display === "none" || Number(style.opacity) < 0.5 ? null : element.getBoundingClientRect();
    };
    const [header, brand, nav, tools, clock] = ["header", "header .brand", "header nav", "header .island-tools", "header time"].map((selector) => (selector === "header time" ? shown(selector) : shown(selector)));
    // The right group begins at the clock where the clock shows, else at the FX switch.
    const right = Math.min(tools!.left, clock ? clock.left : Infinity);
    return { before: nav!.left - brand!.right, after: right - nav!.right, off: (nav!.left + nav!.right) / 2 - (header!.left + header!.right) / 2 };
  });
  // Equal room each side, to a device pixel.
  expect(Math.abs(gaps.before - gaps.after)).toBeLessThanOrEqual(1.5);
  // On a laptop the clock and the wordmark are of different widths, so that is not the island's own centre.
  if (isLaptop(testInfo.project.name)) expect(Math.abs(gaps.off)).toBeGreaterThan(20);
});

test("never scrolls sideways, from 320 px wide up, and keeps the island inside the window", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 360, 390, 767, 768, 820, 1023, 1024, 1180, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${width} px`).toBeLessThanOrEqual(0);
    // It is sized on the window's own resize, which a read right after the resize can beat.
    await expect
      .poll(async () => {
        const box = await rect(page, "header");
        return box.x >= 0 && box.x + box.width <= width;
      }, `${width} px`)
      .toBe(true);
  }
});

test.describe("navigation", () => {
  for (const [name, id] of nav) {
    test(`moves to its section from ${name}`, async ({ page }) => {
      await page.goto("/");
      await whenSettled(page);
      await openIsland(page);
      await page.getByRole("link", { name }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      // The page scrolls smoothly, so wait for the section's top to reach the window's top, or for the
      // page to end first: the last section and the footer are shorter than a tall window.
      await expect
        .poll(() =>
          page.locator(`section#${id}`).evaluate((e) => {
            const left = document.documentElement.scrollHeight - innerHeight - scrollY;
            return left <= 1 ? 0 : Math.abs(e.getBoundingClientRect().top);
          }),
        )
        .toBeLessThanOrEqual(1);
      await expect(page.locator(`#${id}-title`)).toBeInViewport({ ratio: 1 });
    });
  }

  test("goes back to the top from the brand link", async ({ page }) => {
    await page.goto("/#contacts");
    await whenSettled(page);
    await openIsland(page);
    await page.getByRole("link", { name: "Piloo, back to top" }).click();
    await expect(page).toHaveURL(/#top$/);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThanOrEqual(1);
  });

  test("has a Skip to content link that is the first stop and moves focus past the island", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    // Its ring shows at once and the link sits in the window.
    expect((await rect(page, "a[href='#main']")).y).toBeGreaterThanOrEqual(0);
    await expect(skip).toBeInViewport({ ratio: 1 });

    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("main");
    expect(await page.evaluate(() => !!document.activeElement?.closest("header"))).toBe(false);
  });

  test("is reached in reading order: skip link, (where a tap opens the mini island, the control that opens it,) logo, the two links, the FX switch", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    const stops: string[] = [];
    for (let i = 0; i < (onTap(page) ? 6 : 5); i++) {
      await page.keyboard.press("Tab");
      stops.push(
        await page.evaluate(() => {
          const e = document.activeElement!;
          return e.getAttribute("aria-label") ?? e.getAttribute("href") ?? e.textContent!.trim();
        }),
      );
    }
    const reading = ["#main", "Piloo, back to top", "#projects", "#contacts", "FX animations"];
    expect(stops).toEqual(onTap(page) ? [reading[0], "Open navigation", ...reading.slice(1)] : reading);
  });
});

test.describe("clock", () => {
  for (const timezoneId of ["Pacific/Honolulu", "Asia/Kolkata", "Asia/Jakarta"]) {
    test.describe(timezoneId, () => {
      test.use({ timezoneId });

      test("shows the time in Jakarta, HH:MM WIB, and changes with the minute", async ({ page }) => {
        await storeFx(page, "off");
        await page.clock.install({ time: new Date("2026-03-04T07:05:30Z") });
        await page.goto("/");
        const clock = page.locator("header time");

        await expect(clock).toHaveText("14:05 WIB");
        await expect(clock).toHaveAttribute("aria-label", "Time in Jakarta");
        await expect(clock).toHaveAttribute("datetime", "14:05");
        await page.clock.runFor(20_000);
        await expect(clock).toHaveText("14:05 WIB");
        await page.clock.runFor(10_000);
        await expect(clock).toHaveText("14:06 WIB");
        await page.clock.runFor(60_000);
        await expect(clock).toHaveText("14:07 WIB");
      });
    });
  }

  test("blinks its colon with FX on, and holds it still with FX off", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    const colon = page.locator("header .clock-colon");
    expect(await colon.evaluate((e) => getComputedStyle(e).animationName)).toBe("blink");
    await openIsland(page);
    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    expect(await colon.evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
  });
});

test.describe("the section in view", () => {
  const status = (page: Page) => page.locator("header [data-status]");
  const digits = (page: Page) => page.locator("header [data-digit]");
  const name = (page: Page) => page.locator("header [data-name] .scramble-out");
  const go = (page: Page, id: string) =>
    page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: "instant" }), id);

  test("rolls the digits, scrambles the name in, and says it in a polite status line", async ({ page }) => {
    await onHeldClock(page);
    await expect(island(page).locator("[data-status]")).toHaveAttribute("aria-live", "polite");
    await expect(island(page).locator("[data-status]")).toHaveAttribute("role", "status");

    await go(page, "projects");
    // The observer reports the section, then the status line is set on the next frame, which waits for the held clock.
    await expect(island(page).locator("[data-name] .sr-only")).toHaveText("Projects");
    await advance(page, 20);
    await expect(status(page)).toHaveText("01 Projects");
    // Only the digit that changed rolls: the old one and the new one are both there until it is done.
    await expect(digits(page).nth(0).locator("span")).toHaveCount(1);
    await expect(digits(page).nth(1).locator("span")).toHaveCount(2);
    await advance(page, 400);
    await expect(digits(page).nth(1).locator("span")).toHaveCount(1);
    await expect(digits(page).nth(1)).toHaveText("1");
    // The name shows its real text for assistive technology at once, and its glyphs resolve in 0.42 s.
    await expect(island(page).locator("[data-name] .sr-only")).toHaveText("Projects");
    await advance(page, 600);
    await expect(name(page)).toHaveText("Projects");

    await go(page, "contacts");
    await expect(island(page).locator("[data-name] .sr-only")).toHaveText("Contacts");
    await advance(page, 20);
    await expect(status(page)).toHaveText("02 Contacts");
    await advance(page, 1000);
    await expect(digits(page)).toHaveText(["0", "2"]);
    await expect(name(page)).toHaveText("Contacts");

    await go(page, "top");
    await expect(island(page).locator("[data-name] .sr-only")).toHaveText("Home");
    await advance(page, 20);
    await expect(status(page)).toHaveText("00 Home");
    await advance(page, 1000);
    await expect(digits(page)).toHaveText(["0", "0"]);
    await expect(name(page)).toHaveText("Home");
  });

  test("says it at once with FX off", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await go(page, "projects");
    await expect(status(page)).toHaveText("01 Projects");
    await expect(digits(page)).toHaveText(["0", "1"]);
    await expect(name(page)).toHaveText("Projects");
    await expect(digits(page).nth(1).locator("span")).toHaveCount(1);
  });

  test("puts the Red block on the item of the section in view, none at home", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await openIsland(page);
    const block = page.locator("header .highlight");
    await expect(block).toBeHidden();
    await expect(page.locator("header nav a[aria-current]")).toHaveCount(0);

    for (const [label, id] of nav) {
      await go(page, id);
      await expect(page.getByRole("link", { name: label })).toHaveAttribute("aria-current", "location");
      await expect(block).toBeVisible();
      const geometry = await page.evaluate((link) => {
        const item = [...document.querySelectorAll<HTMLElement>("header nav a")].find((a) => a.getAttribute("href") === `#${link}`)!;
        const number = item.querySelector("[data-nav-number]")!.getBoundingClientRect();
        const label = item.querySelector("[data-nav-label]")!;
        const text = label.getBoundingClientRect();
        // The label's box carries the letter-spacing after its last character, which is not text.
        const spacing = parseFloat(getComputedStyle(label).letterSpacing) || 0;
        const highlight = document.querySelector("header .highlight")!.getBoundingClientRect();
        return { left: number.left, right: text.right - spacing, block: { left: highlight.left, right: highlight.right, height: highlight.height } };
      }, id);
      // 10 px of room each side of the text, to a device pixel, and 23 px tall.
      expect(geometry.left - geometry.block.left).toBeGreaterThanOrEqual(9);
      expect(geometry.left - geometry.block.left).toBeLessThanOrEqual(11);
      expect(geometry.block.right - geometry.right).toBeGreaterThanOrEqual(9);
      expect(geometry.block.right - geometry.right).toBeLessThanOrEqual(11);
      expect(Math.abs(geometry.block.height - 23)).toBeLessThanOrEqual(0.5);
    }
    await go(page, "top");
    await expect(block).toBeHidden();
    await expect(page.locator("header nav a[aria-current]")).toHaveCount(0);
  });

  test("draws the dark text on the block from an aria-hidden, inert copy clipped to the block", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await openIsland(page);
    await go(page, "contacts");
    await expect(page.locator("header .highlight")).toBeVisible();

    const layer = page.locator("header .highlight-copy");
    await expect(layer).toHaveAttribute("aria-hidden", "true");
    await expect(layer).toHaveJSProperty("inert", true);
    const clip = await page.evaluate(() => {
      const copy = document.querySelector<HTMLElement>("header .highlight-copy")!;
      const stage = copy.parentElement!.getBoundingClientRect();
      const block = document.querySelector("header .highlight")!.getBoundingClientRect();
      const numbers = /inset\(([\d.]+)px calc\(100% - ([\d.]+)px\) calc\(100% - ([\d.]+)px\) ([\d.]+)px\)/.exec(copy.style.clipPath)!.slice(1).map(Number);
      const text = getComputedStyle(copy.querySelector("[data-nav-label]")!).color;
      return { numbers, stage: { left: stage.left, top: stage.top }, block: { left: block.left, right: block.right, top: block.top, bottom: block.bottom }, text };
    });
    const [top, right, bottom, left] = clip.numbers;
    // The copy's clip is the block's rectangle, to a pixel.
    expect(Math.abs(clip.stage.left + left - clip.block.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(clip.stage.left + right - clip.block.right)).toBeLessThanOrEqual(1);
    expect(Math.abs(clip.stage.top + top - clip.block.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(clip.stage.top + bottom - clip.block.bottom)).toBeLessThanOrEqual(1);
    // Dark text: Black, on the Red the layer is filled with.
    expect(await painted(page, clip.text)).toBe("rgb(18, 14, 12)");
    await expect(layer.locator("a").first()).not.toHaveAttribute("href", /.*/);
    // The real navigation stays in its own colours: it never relies on the copy to be read.
    const real = await page.locator("header nav a[href='#contacts'] [data-nav-label]").first().evaluate((e) => getComputedStyle(e).color);
    expect(await painted(page, real)).not.toBe("rgb(18, 14, 12)");
  });
});

/** The island and the two headings as the stylesheet shows them with no start state in force. */
async function expectWholeShell(page: Page) {
  await expect(page.locator("html")).not.toHaveAttribute("data-motion", /.*/);
  await expect(page.locator("header")).toBeVisible();
  for (const [name] of nav) await expect(page.getByRole("link", { name })).toBeVisible();
  await expect(page.getByRole("link", { name: "Piloo, back to top" })).toBeVisible();
  for (const [title, id] of [["Projects", "projects"], ["Contacts", "contacts"]]) {
    const heading = page.getByRole("heading", { level: 2, name: title });
    await expect(heading).toBeVisible();
    expect(await heading.evaluate((h) => getComputedStyle(h).opacity)).toBe("1");
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  await expect(page.getByRole("switch")).toBeHidden();
  await expect(page.locator("header time")).toBeHidden();
  await expect(page.locator("header [data-mini]")).toBeHidden();
}

test("keeps the navigation and the FX switch out of the keyboard's reach until the island is measured, and shows them after 3 s if it never is", async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  // The island is hidden until its droplet has landed, so a script that never comes shows nothing of it before the 3 s are up.
  await expect(island(page)).toHaveCSS("visibility", "hidden");
  await expect(island(page)).not.toHaveAttribute("data-ready", /.*/);

  const controls = island(page).locator("[data-stage] a, [data-tools] button");
  expect(await controls.count()).toBe(3);
  /** Whether each control takes focus when asked to. */
  const focusable = () =>
    controls.evaluateAll((elements) =>
      elements.map((element) => {
        (element as HTMLElement).focus();
        return document.activeElement === element;
      }),
    );
  expect(await focusable()).toEqual([false, false, false]);
  for (let press = 0; press < 4; press++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("[data-stage], [data-tools]")), `Tab ${press + 1}`).toBe(false);
  }

  // A script that never comes: the full header shows at 3 s, and its controls take the keyboard.
  await expect(island(page)).toBeVisible({ timeout: 6000 });
  await expect(controls.first()).toHaveCSS("visibility", "visible");
  expect(await focusable()).toEqual([true, true, true]);
  release();
});

test.describe("when the page's scripts fail to load", () => {
  test("shows the full island and the two headings, as with no script", async ({ page }) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/");
    await expectWholeShell(page);
    expect(await page.locator("html").getAttribute("data-fx")).toBe("on");
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the full island and the two headings", async ({ page }) => {
    await page.goto("/");
    await expectWholeShell(page);
  });
});

test("draws the scroll progress by scaling a line as wide as the island, to whole cells of 4 px", async ({ page }) => {
  await page.goto("/");
  await whenSettled(page);
  const line = page.locator("[data-progress]");
  const read = () =>
    line.evaluate((element) => ({
      shown: element.getBoundingClientRect().width,
      laidOut: (element as HTMLElement).offsetWidth,
      full: element.parentElement!.getBoundingClientRect().width,
      width: (element as HTMLElement).style.width,
      transform: getComputedStyle(element).transform,
    }));
  expect((await read()).shown).toBe(0);

  await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2));
  await expect.poll(async () => (await read()).shown).toBeGreaterThan(0);
  const middle = await read();
  // The line keeps the island's inner width and is scaled: no width is ever written to it.
  expect(middle.width).toBe("");
  expect(Math.abs(middle.laidOut - middle.full)).toBeLessThanOrEqual(0.5);
  expect(middle.transform).toMatch(/^matrix\(/);
  expect(middle.shown % 4).toBeCloseTo(0, 3);
  expect(middle.shown / middle.full).toBeCloseTo(0.5, 1);

  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(async () => Math.abs((await read()).shown - (await read()).full)).toBeLessThanOrEqual(2.001);
});

test("keeps the page from shifting while it loads: cumulative layout shift below 0.05", async ({ page }) => {
  await page.addInitScript(() => {
    const state = { value: 0 };
    (window as unknown as { __cls: typeof state }).__cls = state;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
        if (!entry.hadRecentInput) state.value += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await whenSettled(page);
  await page.waitForTimeout(1500);

  const cls = await page.evaluate(() => (window as unknown as { __cls: { value: number } }).__cls.value);
  expect(cls).toBeLessThan(0.05);
});

for (const scale of [1.25, 1.5]) {
  test.describe(`at ${scale * 100}% display scaling`, () => {
    test.use({ deviceScaleFactor: scale });

    test("keeps the island's box, its logo's cells, and its rows on whole device pixels, and clips no text", async ({ page }) => {
      // The island is centred, so its edges are whole device pixels only in a window of an even
      // number of them: no tablet or phone has 1025 or 585 (the window at 125% or 150% here).
      const device = page.viewportSize()!.width * scale;
      test.skip(device % 2 !== 0, `a window of ${device} device pixels has no whole centre`);
      await storeFx(page, "off");
      await page.goto("/");
      await whenSettled(page);
      // A box's size comes back in 1/64 CSS pixels, so a whole device pixel is read to within 0.05 of one.
      const whole = (value: number) => Math.abs(value * scale - Math.round(value * scale)) < 0.05;

      for (const state of ["rest", "open"] as const) {
        const box = state === "rest" ? await islandAtRest(page) : await openIsland(page);
        expect(whole(box.width) && whole(box.height) && whole(box.y), `the island's box, ${state}`).toBe(true);
        const logo = await rect(page, "header img");
        // The logo is four cells wide, so a whole number of device pixels per cell is a whole logo.
        expect(whole(logo.width / 4), `a cell of the logo, ${state}`).toBe(true);
        expect(whole(logo.x) && whole(logo.y), `the logo's corner, ${state}`).toBe(true);
      }

      const clipped = await page.locator("header :is(a, button, time, span):not(.sr-only)").evaluateAll((all) =>
        all.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.className),
      );
      expect(clipped).toEqual([]);
    });
  });
}

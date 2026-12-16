import { expect, recordEntrances, rect, storeFx, test, whenSettled } from "./support";

const nav = [
  ["01 Projects", "projects"],
  ["02 Skills", "skills"],
  ["03 Contacts", "contacts"],
] as const;

test.describe("layout of the header", () => {
  test("is the row, the two rows, or the padded two rows of its device", async ({ page }, testInfo) => {
    await page.goto("/");
    await whenSettled(page);
    const device = testInfo.project.name;
    const header = await rect(page, "header");

    expect(header).toMatchObject({ x: 0, y: 0, width: page.viewportSize()!.width });
    expect(await page.locator("header").evaluate((e) => getComputedStyle(e).position)).toBe("fixed");

    const brand = await rect(page, "header a[aria-label='Piloo, back to top']");
    // The logo is 32 px: its cells of 8 px stay whole at 100%, 125%, and 150% display scaling.
    expect(await rect(page, "header img")).toMatchObject({ width: 32, height: 32 });
    const links = await page.locator("header nav a").evaluateAll((all) =>
      all.map((a) => {
        const { x, y, width, height } = a.getBoundingClientRect();
        return { x, y, width, height, fontSize: getComputedStyle(a).fontSize };
      }),
    );
    const fxSwitch = await rect(page, "header button[role='switch']");

    if (device === "laptop") {
      // One row, 56 px tall, with the navigation at the true centre of the window.
      expect(header.height).toBe(56);
      const first = links[0];
      const last = links[links.length - 1];
      const centre = (first.x + last.x + last.width) / 2;
      expect(Math.abs(centre - page.viewportSize()!.width / 2)).toBeLessThanOrEqual(1);
      for (const part of [brand, ...links, fxSwitch]) {
        expect(part.y).toBeGreaterThanOrEqual(0);
        expect(part.y + part.height).toBeLessThanOrEqual(56);
      }
      // The three parts keep their sides: logo left of the navigation, FX switch right of it.
      expect(brand.x + brand.width).toBeLessThan(first.x);
      expect(fxSwitch.x).toBeGreaterThan(last.x + last.width);
    } else {
      // Two rows, 96 px in all: logo and FX switch on the first, the navigation on the second.
      expect(header.height).toBe(96);
      for (const link of links) expect(link.y).toBeGreaterThanOrEqual(brand.y + brand.height);
      expect(fxSwitch.y + fxSwitch.height).toBeLessThanOrEqual(links[0].y);
      expect(links[0].x).toBeLessThan(brand.x + brand.width + 40);
      // The navigation spreads across the row.
      expect(links[links.length - 1].x + links[links.length - 1].width).toBeGreaterThan(
        page.viewportSize()!.width * 0.7,
      );
    }

    if (device === "phone") {
      expect(await page.locator("header").evaluate((e) => getComputedStyle(e).paddingInline)).toBe("14px");
      expect(links.map((link) => link.fontSize)).toEqual(["11px", "11px", "11px"]);
      expect(brand.x).toBe(14);
    } else {
      expect(links.map((link) => link.fontSize)).toEqual(["13px", "13px", "13px"]);
    }
  });

  test("shows the clock from 1180 px wide, and never on the tablet or the phone", async ({ page }, testInfo) => {
    await storeFx(page, "off");
    await page.goto("/");
    const clock = page.locator("header time");
    const onLaptop = testInfo.project.name === "laptop";
    if (onLaptop) await expect(clock).toBeVisible();
    else await expect(clock).toBeHidden();

    for (const [width, shown] of [
      [1179, false],
      [1180, true],
      [1024, false],
      [820, false],
      [390, false],
      [1440, true],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      if (testInfo.project.name !== "laptop" && width >= 1024) continue;
      if (shown) await expect(clock, `${width} px`).toBeVisible();
      else await expect(clock, `${width} px`).toBeHidden();
    }
  });
});

test("gives every control of the header a target of at least 44 px on the touch layouts and 32 px on the laptop", async ({ page }, testInfo) => {
  await page.goto("/");
  await whenSettled(page);
  const least = testInfo.project.name === "laptop" ? 32 : 44;
  const targets = await page.locator("header a, header button").evaluateAll((all) =>
    all.map((e) => {
      const { width, height } = e.getBoundingClientRect();
      return { name: e.getAttribute("aria-label") ?? e.textContent, width, height };
    }),
  );
  expect(targets).toHaveLength(5);
  for (const { name, width, height } of targets) {
    expect(Math.min(width, height), name ?? "").toBeGreaterThanOrEqual(least);
  }
});

test("never scrolls sideways, from 360 px wide up", async ({ page }) => {
  await page.goto("/");
  for (const width of [360, 390, 768, 820, 1023, 1024, 1180, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${width} px`).toBeLessThanOrEqual(0);
    const header = await rect(page, "header");
    expect(header.width, `${width} px`).toBe(width);
  }
});

test.describe("navigation", () => {
  for (const [name, id] of nav) {
    test(`moves to its section from ${name}`, async ({ page }) => {
      await page.goto("/");
      await page.getByRole("link", { name }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      // The page scrolls smoothly, so wait for the section's top to reach the window's top.
      await expect
        .poll(() => page.locator(`section#${id}`).evaluate((e) => Math.abs(e.getBoundingClientRect().top)))
        .toBeLessThanOrEqual(1);
      await expect(page.locator(`#${id}-title`)).toBeInViewport({ ratio: 1 });
    });
  }

  test("has a Skip to content link that is the first stop and moves focus past the header", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    // Its ring shows at once and the link sits above the header.
    expect((await rect(page, "a[href='#main']")).y).toBeGreaterThanOrEqual(0);
    await expect(skip).toBeInViewport({ ratio: 1 });

    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("main");
    expect(await page.evaluate(() => !!document.activeElement?.closest("header"))).toBe(false);
  });

  test("is reached in reading order: skip link, logo, the three links, the FX switch", async ({ page }) => {
    await page.goto("/");
    const stops: string[] = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      stops.push(
        await page.evaluate(() => {
          const e = document.activeElement!;
          // A scrambling label keeps a copy for the eye, which is hidden from assistive technology.
          const read = e.cloneNode(true) as Element;
          read.querySelectorAll("[aria-hidden='true']").forEach((hidden) => hidden.remove());
          return e.getAttribute("aria-label") ?? read.textContent!.trim();
        }),
      );
    }
    expect(stops).toEqual([
      "Skip to content",
      "Piloo, back to top",
      "01 Projects",
      "02 Skills",
      "03 Contacts",
      "FX animations",
    ]);
  });
});

test.describe("clock", () => {
  test.use({ timezoneId: "Asia/Jakarta" });

  test("shows the visitor's local time with the GMT offset and changes with the minute", async ({ page }) => {
    await storeFx(page, "off");
    await page.clock.install({ time: new Date("2026-03-04T07:05:30Z") });
    await page.goto("/");
    const clock = page.locator("header time");

    await expect(clock).toHaveText("14:05 · GMT+7");
    await page.clock.runFor(20_000);
    await expect(clock).toHaveText("14:05 · GMT+7");
    await page.clock.runFor(10_000);
    await expect(clock).toHaveText("14:06 · GMT+7");
    await page.clock.runFor(60_000);
    await expect(clock).toHaveText("14:07 · GMT+7");
  });
});

test.describe("the room the clock keeps", () => {
  test("is the same in the zones with the longest labels, so the text never moves the switch", async ({ browser }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "the clock shows from 1180 px wide");
    const boxes: Record<string, { width: number; switchX: number; text: string }> = {};
    for (const timezoneId of ["UTC", "Asia/Kolkata", "Australia/Adelaide", "Pacific/Chatham", "Pacific/Kiritimati", "America/St_Johns"]) {
      const context = await browser.newContext({ timezoneId, viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await storeFx(page, "off");
      await page.clock.install({ time: new Date("2026-01-15T12:05:30Z") });
      await page.goto("/");
      await expect(page.locator("header time")).toHaveText(/GMT/);
      const clock = await rect(page, "header time");
      const toggle = await rect(page, "header button[role='switch']");
      boxes[timezoneId] = { width: clock.width, switchX: toggle.x, text: (await page.locator("header time").textContent()) ?? "" };
      await context.close();
    }
    // The longest of them are GMT+10:30 / GMT+13:45 / GMT-3:30, written out in full.
    expect(boxes["Australia/Adelaide"].text).toContain("GMT+10:30");
    expect(boxes["Pacific/Chatham"].text).toContain("GMT+13:45");
    expect(new Set(Object.values(boxes).map((box) => box.width)).size).toBe(1);
    expect(new Set(Object.values(boxes).map((box) => box.switchX)).size).toBe(1);
  });
});

test.describe("clock in other timezones", () => {
  for (const [timezoneId, text] of [
    ["Asia/Kolkata", "12:35 · GMT+5:30"],
    ["America/New_York", "02:05 · GMT-5"],
    ["UTC", "07:05 · GMT+0"],
  ] as const) {
    test.describe(timezoneId, () => {
      test.use({ timezoneId });
      test(`shows ${text}`, async ({ page }) => {
        await storeFx(page, "off");
        await page.clock.install({ time: new Date("2026-01-15T07:05:30Z") });
        await page.goto("/");
        await expect(page.locator("header time")).toHaveText(text);
      });
    });
  }
});

test.describe("entrance", () => {
  test("draws the rule, drops the navigation items, and rolls the clock's digits when the page opens", async ({ page }, testInfo) => {
    await recordEntrances(page);
    await page.addInitScript(() => {
      type Sample = { rule: number; drop: number[]; fade: number[]; clock: string; clockFade: number };
      const samples: Sample[] = [];
      (window as unknown as { __samples: Sample[] }).__samples = samples;
      const sample = () => {
        const rule = document.querySelector(".head-rule");
        const items = document.querySelectorAll("header nav a");
        if (rule && items.length) {
          const clock = document.querySelector("header time");
          samples.push({
            clockFade: clock ? Number(getComputedStyle(clock).opacity) : 0,
            rule: new DOMMatrix(getComputedStyle(rule).transform).a,
            drop: [...items].map((item) => new DOMMatrix(getComputedStyle(item).transform).f),
            fade: [...items].map((item) => Number(getComputedStyle(item).opacity)),
            clock: document.querySelector("header time")?.textContent ?? "",
          });
        }
        if (performance.now() < 4000) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.goto("/");
    await whenSettled(page);

    const samples = await page.evaluate(
      () =>
        (window as unknown as { __samples: { rule: number; drop: number[]; fade: number[]; clock: string; clockFade: number }[] })
          .__samples,
    );
    // The rule draws from nothing to the whole width.
    expect(Math.min(...samples.map((s) => s.rule))).toBeLessThan(0.3);
    expect(samples.at(-1)!.rule).toBe(1);
    // Every item drops from above, one after the other, and ends in place and visible.
    for (let item = 0; item < 3; item++) {
      expect(Math.min(...samples.map((s) => s.drop[item]))).toBeLessThan(-6);
      expect(samples.at(-1)!.drop[item]).toBe(0);
      expect(samples.at(-1)!.fade[item]).toBe(1);
    }
    const first = (item: number) => samples.findIndex((s) => s.fade[item] > 0.05);
    expect(first(0)).toBeLessThanOrEqual(first(1));
    expect(first(1)).toBeLessThanOrEqual(first(2));
    // The clock settles on the real time after showing other digits.
    if (testInfo.project.name === "laptop") {
      const final = samples.at(-1)!.clock;
      expect(final).toMatch(/^\d\d:\d\d · GMT[+-]\d/);
      const rolled = samples.filter((s) => s.clock !== final && /^\d\d:\d\d · GMT/.test(s.clock));
      expect(rolled.length).toBeGreaterThan(2);
      // The clock fades in from nothing to whole (its timing is held by a unit test of the fade).
      expect(Math.min(...samples.map((s) => s.clockFade))).toBe(0);
      expect(samples.at(-1)!.clockFade).toBe(1);
    }
    expect((await page.evaluate(() => (window as unknown as { __entrances: Record<string, string[]> }).__entrances)).header).toEqual(["run", "done"]);
  });
});

/** The header and the three headings as the stylesheet shows them with no start state in force. */
async function expectWholeShell(page: import("@playwright/test").Page) {
  await expect(page.locator("html")).not.toHaveAttribute("data-motion", /.*/);
  await expect(page.locator("header")).toBeVisible();
  for (const [name] of nav) await expect(page.getByRole("link", { name })).toBeVisible();
  await expect(page.getByRole("link", { name: "Piloo, back to top" })).toBeVisible();
  for (const [title, id] of [["Projects", "projects"], ["Skills", "skills"], ["Contacts", "contacts"]]) {
    const heading = page.getByRole("heading", { level: 2, name: title });
    await expect(heading).toBeVisible();
    expect(await heading.evaluate((h) => getComputedStyle(h).opacity)).toBe("1");
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  for (const item of await page.locator("header nav a").all()) {
    expect(await item.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  }
  expect(await page.locator(".head-rule").evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a)).toBe(1);
  await expect(page.getByRole("switch")).toBeHidden();
  await expect(page.locator("header time")).toBeHidden();
}

test.describe("when the page's scripts fail to load", () => {
  test("shows the header and the three headings, as with no script", async ({ page }) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/");
    await expectWholeShell(page);
    expect(await page.locator("html").getAttribute("data-fx")).toBe("on");
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the header and the three headings", async ({ page }) => {
    await page.goto("/");
    await expectWholeShell(page);
  });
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

    test("keeps the logo's cells and the header's rows on whole device pixels, and clips no text", async ({ page }, testInfo) => {
      // The phone's 14 px padding is 17.5 device pixels at 125%, a scaling only a desktop display has.
      test.skip(testInfo.project.name === "phone" && scale === 1.25, "no phone runs at 125%");
      await storeFx(page, "off");
      await page.goto("/");
      const whole = (value: number) => Math.abs(value * scale - Math.round(value * scale)) < 1e-6;

      const logo = await rect(page, "header img");
      // The logo is four cells wide, so a whole number of device pixels per cell is a whole logo.
      expect(whole(logo.width / 4), "a cell of the logo").toBe(true);
      expect(whole(logo.x) && whole(logo.y), "the logo's corner").toBe(true);
      expect(whole((await rect(page, "header")).height), "the header's height").toBe(true);

      const clipped = await page.locator("header :is(a, button, time, span)").evaluateAll((all) =>
        all.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.className),
      );
      expect(clipped).toEqual([]);
    });
  });
}

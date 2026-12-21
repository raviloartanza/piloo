import type { Page } from "@playwright/test";
import { entrances, expect, painted, placeHeading, recordEntrances, scrollGently, storeFx, test, titleOpacity, whenSettled } from "./support";

const sections = [
  { id: "projects", title: "Projects", number: "01" },
  { id: "contacts", title: "Contacts", number: "02" },
] as const;

const scrollHeadingTo = (page: Page, id: string, ratio: number) => placeHeading(page, id, "top", ratio);

const unitStates = async (page: Page, id: string) => (await entrances(page))[id] ?? [];

test("has the Projects and Contacts sections after the hero, each under its numbered heading", async ({ page }) => {
  await page.goto("/");
  for (const { id, title, number } of sections) {
    const section = page.locator(`main > section#${id}`);
    await expect(section).toBeAttached();
    await expect(section).toHaveAttribute("aria-labelledby", `${id}-title`);
    await expect(section.getByRole("heading", { level: 2, name: title })).toHaveAttribute("id", `${id}-title`);
    // The number is real text next to the heading.
    await expect(section.locator("[data-block-reveal]")).toContainText(number);
  }
  // The hero is the first place of the page, and the island's "00 Home".
  await expect(page.locator("main > section").first()).toHaveAttribute("id", "top");
  await expect(page.locator("main > section")).toHaveCount(3);
  await expect(page.locator("main")).toHaveAttribute("id", "main");
  await expect(page.locator("main")).toHaveAttribute("tabindex", "-1");
});

test("sets the section title in Pixelify Sans 700, the number in a Red badge", async ({ page }, testInfo) => {
  await page.goto("/");
  const title = await page.locator("#projects-title").evaluate((e) => {
    const style = getComputedStyle(e);
    return { size: style.fontSize, weight: style.fontWeight, lineHeight: style.lineHeight, family: style.fontFamily };
  });
  // `vw` is the window less the scrollbar's gutter, which a laptop's window has.
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  expect(title.weight).toBe("700");
  expect(title.family).toMatch(/pixelify/i);
  // clamp(44px, 5.2vw, 76px); 44 px on the phone.
  const expected = testInfo.project.name === "phone" ? 44 : Math.min(76, Math.max(44, width * 0.052));
  expect(parseFloat(title.size)).toBeCloseTo(expected, 1);
  expect(title.lineHeight).toBe(title.size);

  const badge = await page.locator("#projects .section-badge").evaluate((e) => {
    const style = getComputedStyle(e);
    return { background: style.backgroundColor, color: style.color, family: style.fontFamily };
  });
  expect(badge.family).toMatch(/departure/i);
  expect(await painted(page, badge.color)).toBe("rgb(18, 14, 12)");
  expect(badge.background).not.toBe("rgba(0, 0, 0, 0)");
});

/**
 * The boxes the section headings are drawn in, as fixed values read with Playwright at each width with FX off and the
 * scrollbars of a laptop drawn, so `vw` is 1425 px there and the title is 74.1 px. Offsets are from the heading's left and top edges.
 * `badge` is the number's paragraph (the flex item), `chip` the Red box painted inside it.
 */
const reference = {
  laptop: { size: 74.1, badge: { w: 39.2, h: 25, top: 24.55 }, chip: { w: 39.2, h: 24 }, titleLeft: 59.2, titleWidth: { projects: 347.05, contacts: 361.05 } },
  tablet: { size: 44, badge: { w: 39.2, h: 25, top: 9.5 }, chip: { w: 39.2, h: 24 }, titleLeft: 59.2, titleWidth: { projects: 208.25, contacts: 215.25 } },
  phone: { size: 44, badge: { w: 39.2, h: 25, top: 9.5 }, chip: { w: 39.2, h: 24 }, titleLeft: 59.2, titleWidth: { projects: 208.25, contacts: 215.25 } },
} as const;

for (const fx of ["off", "on"] as const) {
  test(`sets each heading's badge and title in the boxes the reference gives, with FX ${fx}`, async ({ page }, testInfo) => {
    await storeFx(page, fx);
    await page.goto("/");
    await whenSettled(page);
    const expected = reference[testInfo.project.name as keyof typeof reference];
    for (const { id } of sections) {
      // After the entrance: one jump to the heading shows its final state, with FX on as with FX off.
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await expect(page.locator(`#${id} [data-block-reveal]`)).toHaveAttribute("data-entrance", "done");
      const read = await page.locator(`#${id} [data-block-reveal]`).evaluate((host) => {
        const box = (element: Element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          return { x, y, w: width, h: height };
        };
        const head = box(host);
        const rel = (element: Element) => {
          const { x, y, w, h } = box(element);
          return { x: x - head.x, y: y - head.y, w, h };
        };
        return {
          size: parseFloat(getComputedStyle(host.querySelector("h2")!).fontSize),
          badge: rel(host.querySelector("[data-badge]")!),
          chip: rel(host.querySelector("[data-badge] > span")!),
          title: rel(host.querySelector("h2")!),
        };
      });
      const at = (value: number, want: number, what: string) => expect(Math.abs(value - want), `${id} ${what}: ${value} against ${want}`).toBeLessThanOrEqual(0.5);
      at(read.size, expected.size, "title size");
      at(read.badge.w, expected.badge.w, "badge width");
      at(read.badge.h, expected.badge.h, "badge height");
      at(read.badge.x, 0, "badge left");
      at(read.badge.y, expected.badge.top, "badge top");
      at(read.chip.w, expected.chip.w, "painted badge width");
      at(read.chip.h, expected.chip.h, "painted badge height");
      at(read.chip.y, expected.badge.top, "painted badge top");
      at(read.title.x, expected.titleLeft, "title left");
      at(read.title.w, expected.titleWidth[id], "title width");
    }
  });
}

test.describe("Block Reveal", () => {
  test("plays for each heading, when its top reaches 88% of the viewport, with the number counting up", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    // The hero fills the first screen, so nothing has played.
    expect(await unitStates(page, "projects")).toEqual([]);

    // Projects waits while its top is below 88% of the viewport.
    await scrollHeadingTo(page, "projects", 0.92);
    await page.waitForTimeout(500);
    expect(await unitStates(page, "projects")).toEqual([]);
    expect(await page.locator("#projects-title").evaluate((e) => getComputedStyle(e).opacity)).toBe("0");

    // At 88% it plays: the Red block covers the heading and goes, and the number counts.
    await page.evaluate(() => {
      const numbers: string[] = [];
      const bar = document.querySelector("#projects [data-block]")!;
      const count = document.querySelector("#projects [data-count]")!;
      let blockSeen = false;
      const watch = () => {
        blockSeen ||= getComputedStyle(bar).visibility === "visible" && new DOMMatrix(getComputedStyle(bar).transform).a > 0.5;
        if (numbers.at(-1) !== count.textContent) numbers.push(count.textContent!);
        requestAnimationFrame(watch);
      };
      watch();
      Object.assign(window, { __watch: () => ({ numbers, blockSeen }) });
    });
    await scrollGently(page, 0.08);
    await expect.poll(() => unitStates(page, "projects")).toEqual(["run", "done"]);
    const seen = await page.evaluate(() => (window as unknown as { __watch: () => { numbers: string[]; blockSeen: boolean } }).__watch());
    expect(seen.blockSeen).toBe(true);
    expect(seen.numbers).toContain("00");
    expect(seen.numbers.at(-1)).toBe("01");
    expect(await page.locator("#projects-title").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    expect(await page.locator("#projects [data-block]").evaluate((e) => getComputedStyle(e).visibility)).toBe("hidden");
  });

  test("takes about 0.8 s: the block grows over 0.36 s and retracts over 0.46 s", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await scrollHeadingTo(page, "contacts", 0.95);
    await page.waitForTimeout(300);
    const started = await page.evaluate(() => {
      const host = document.querySelector("#contacts [data-block-reveal]")!;
      return new Promise<number>((resolve) => {
        let begin = 0;
        new MutationObserver(() => {
          const state = host.getAttribute("data-entrance");
          if (state === "run") begin = performance.now();
          if (state === "done") resolve(performance.now() - begin);
        }).observe(host, { attributes: true, attributeFilter: ["data-entrance"] });
        // A hand on a wheel: 0.2 of a screen in five steps.
        [0, 1, 2, 3, 4].forEach((step) => setTimeout(() => scrollBy({ top: innerHeight * 0.04, behavior: "instant" }), step * 50));
      });
    });
    // 0.36 + 0.46 s of tweens, plus frames; the upper bound leaves room for a loaded runner.
    expect(started).toBeGreaterThan(700);
    expect(started).toBeLessThan(1800);
  });

  test("shows the final state of a heading scrolled past quickly", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    // One jump from the hero to the Contacts heading (the end of the page is the footer, and on a phone the heading is above it).
    await placeHeading(page, "contacts", "top", 0.3);
    // Contacts is in view at the end of the jump: its final state, with no entrance played.
    await expect.poll(() => unitStates(page, "contacts")).toEqual(["done"]);
    expect(await titleOpacity(page, "contacts")).toBe("1");
    await expect(page.locator("#contacts [data-count]")).toHaveText("02");
    // Projects was passed and is wholly out of view: at its start state, never played.
    await expect.poll(() => titleOpacity(page, "projects")).toBe("0");
    expect((await unitStates(page, "projects")).includes("run")).toBe(false);
    // And a jump back to it shows it whole, again without playing.
    await placeHeading(page, "projects", "top", 0.5);
    await expect.poll(() => unitStates(page, "projects")).toEqual(["done"]);
    expect(await titleOpacity(page, "projects")).toBe("1");
  });

  test("fetches the scroll plugin only once the first screen has played and the visitor scrolls", async ({ page }) => {
    const plugin: string[] = [];
    page.on("response", async (response) => {
      if (response.request().resourceType() !== "script") return;
      if ((await response.text()).includes("scrollerProxy")) plugin.push(response.url());
    });
    await page.goto("/");
    await whenSettled(page);
    expect(plugin).toEqual([]);
    await page.evaluate(() => scrollBy({ top: 40, behavior: "instant" }));
    await expect.poll(() => plugin.length).toBe(1);
  });

  test("shows the final state of every heading when the scroll plugin fails to load", async ({ page }) => {
    await recordEntrances(page);
    await page.route("**/_next/static/**/*.js", async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes("scrollerProxy")) await route.abort();
      else await route.fulfill({ response, body });
    });
    await page.goto("/");
    await whenSettled(page);
    await page.evaluate(() => scrollBy({ top: 40, behavior: "instant" }));
    for (const { id, number } of sections) {
      await expect(page.locator(`#${id} [data-block-reveal]`)).toHaveAttribute("data-entrance", "done");
      expect(await page.locator(`#${id}-title`).evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
      await expect(page.locator(`#${id} [data-count]`)).toHaveText(number);
    }
    // The switch and the clock stay: the page's engine is running, only a lazy plugin failed.
    await expect(page.getByRole("switch")).toBeVisible();
  });
});

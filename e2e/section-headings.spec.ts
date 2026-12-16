import { expect, test, type Page } from "@playwright/test";
import { entrances, placeHeading, recordEntrances, scrollByViewport, scrollGently, titleOpacity } from "./support";

const sections = [
  { id: "projects", title: "Projects", number: "01" },
  { id: "skills", title: "Skills", number: "02" },
  { id: "contacts", title: "Contacts", number: "03" },
] as const;

const scrollHeadingTo = (page: Page, id: string, ratio: number) => placeHeading(page, id, "top", ratio);

const unitStates = async (page: Page, id: string) => (await entrances(page))[id] ?? [];

test("has the Projects, Skills, and Contacts sections, each under its numbered heading", async ({ page }) => {
  await page.goto("/");
  for (const { id, title, number } of sections) {
    const section = page.locator(`main > section#${id}`);
    await expect(section).toBeAttached();
    await expect(section).toHaveAttribute("aria-labelledby", `${id}-title`);
    await expect(section.getByRole("heading", { level: 2, name: title })).toHaveAttribute("id", `${id}-title`);
    // The number is real text next to the heading.
    await expect(section.locator("[data-block-reveal]")).toContainText(number);
  }
  await expect(page.locator("main")).toHaveAttribute("id", "main");
  await expect(page.locator("main")).toHaveAttribute("tabindex", "-1");
});

test("sets the section title in Pixelify Sans 700, the number in a Red badge", async ({ page }, testInfo) => {
  await page.goto("/");
  const title = await page.locator("#projects-title").evaluate((e) => {
    const style = getComputedStyle(e);
    return { size: style.fontSize, weight: style.fontWeight, lineHeight: style.lineHeight, family: style.fontFamily };
  });
  const width = page.viewportSize()!.width;
  expect(title.weight).toBe("700");
  expect(title.family).toMatch(/pixelify/i);
  // clamp(44px, 5.2vw, 76px); 44 px on the phone.
  const expected = testInfo.project.name === "phone" ? 44 : Math.min(76, Math.max(44, width * 0.052));
  expect(parseFloat(title.size)).toBeCloseTo(expected, 1);
  expect(title.lineHeight).toBe(title.size);

  const badge = await page.locator("#projects [data-badge]").evaluate((e) => {
    const style = getComputedStyle(e);
    return { background: style.backgroundColor, color: style.color, family: style.fontFamily };
  });
  expect(badge.family).toMatch(/departure/i);
  expect(badge.color).toBe("rgb(18, 14, 12)");
  expect(badge.background).not.toBe("rgba(0, 0, 0, 0)");
});

test.describe("Block Reveal", () => {
  test("plays for each heading, when its top reaches 88% of the viewport, with the number counting up", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    // Projects is in view when the page opens, so it plays at once.
    await expect.poll(() => unitStates(page, "projects")).toEqual(["run", "done"]);

    // Skills waits while its top is below 88% of the viewport.
    expect(await unitStates(page, "skills")).toEqual([]);
    await scrollHeadingTo(page, "skills", 0.92);
    await page.waitForTimeout(500);
    expect(await unitStates(page, "skills")).toEqual([]);
    expect(await page.locator("#skills-title").evaluate((e) => getComputedStyle(e).opacity)).toBe("0");

    // At 88% it plays: the Red block covers the heading and goes, and the number counts.
    await page.evaluate(() => {
      const numbers: string[] = [];
      const bar = document.querySelector("#skills [data-block]")!;
      const count = document.querySelector("#skills [data-count]")!;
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
    await expect.poll(() => unitStates(page, "skills")).toEqual(["run", "done"]);
    const seen = await page.evaluate(() => (window as unknown as { __watch: () => { numbers: string[]; blockSeen: boolean } }).__watch());
    expect(seen.blockSeen).toBe(true);
    expect(seen.numbers).toContain("00");
    expect(seen.numbers.at(-1)).toBe("02");
    expect(await page.locator("#skills-title").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    expect(await page.locator("#skills [data-block]").evaluate((e) => getComputedStyle(e).visibility)).toBe("hidden");
  });

  test("takes about 0.8 s: the block grows over 0.36 s and retracts over 0.46 s", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await expect.poll(() => unitStates(page, "projects")).toEqual(["run", "done"]);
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
    await expect.poll(() => unitStates(page, "projects")).toEqual(["run", "done"]);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    // Contacts is in view at the end of the jump: its final state, with no entrance played.
    await expect.poll(() => unitStates(page, "contacts")).toEqual(["done"]);
    expect(await titleOpacity(page, "contacts")).toBe("1");
    await expect(page.locator("#contacts [data-count]")).toHaveText("03");
    // Skills was passed and is wholly out of view: back at its start state, never played.
    await expect.poll(() => titleOpacity(page, "skills")).toBe("0");
    expect((await unitStates(page, "skills")).includes("run")).toBe(false);
    // And a jump back to it shows it whole, again without playing.
    await scrollByViewport(page, -1);
    await expect.poll(() => unitStates(page, "skills")).toEqual(["done"]);
    expect(await titleOpacity(page, "skills")).toBe("1");
  });

  test("fetches the scroll plugin only once the first screen has played and the visitor scrolls", async ({ page }) => {
    const plugin: string[] = [];
    page.on("response", async (response) => {
      if (response.request().resourceType() !== "script") return;
      // A script that arrives as the test ends (the background's scene is one) has no body left to read.
      const body = await response.text().catch(() => "");
      if (body.includes("scrollerProxy")) plugin.push(response.url());
    });
    await page.goto("/");
    await expect(page.locator("header")).toHaveAttribute("data-entrance", "done");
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
    await expect(page.locator("header")).toHaveAttribute("data-entrance", "done");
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

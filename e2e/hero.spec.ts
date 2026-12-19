import type { Page } from "@playwright/test";
import { LOADER_KEY } from "../src/effects/pre-paint.ts";
import { entrances, expect, recordEntrances, scrollGently, storeFx, test, withoutWebgl } from "./support";

// The hero (DESIGN.md, Typography, Interface Components, Effects, Motion). The entrance's timing is
// read from its timeline in a unit test, never sampled here (CLAUDE.md, Timing in tests); these tests
// check what the page shows and the states the entrance goes through.

const ROLES = ["UI/UX Designer", "Site Reliability Engineer", "Post Sales Engineer"];

const hero = (page: Page) => page.locator("section#top");
const explore = (page: Page) => hero(page).getByRole("link", { name: "Explore" });
const start = (page: Page) => hero(page).getByRole("link", { name: "Start a project" });
const settled = (page: Page) => expect(hero(page)).toHaveAttribute("data-entrance", "done");
const states = async (page: Page) => (await entrances(page)).hero ?? [];
const touch = (testInfo: { project: { use: { hasTouch?: boolean } } }) => Boolean(testInfo.project.use.hasTouch);

test.describe("what the hero shows", () => {
  test("names the page Piloo and lists all three roles to a screen reader", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await expect(page.getByRole("heading", { level: 1, name: "Piloo" })).toBeVisible();
    await expect(hero(page).locator(".sr-only")).toHaveText(`Roles: ${ROLES.join(", ")}.`);
    await expect(hero(page).getByText("From idea to production, turning concepts into meaningful digital experiences.")).toBeVisible();
  });

  test("shows the name, the role bubble, the tagline, and both buttons on the first screen, with no scrolling", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const viewport = page.viewportSize()!;
    expect(await page.evaluate(() => scrollY)).toBe(0);
    for (const part of [page.locator(".hero-name"), page.locator("[data-bubble] .bubble-box"), page.locator("[data-tagline]"), explore(page), start(page)]) {
      const box = (await part.boundingBox())!;
      expect(box.y, `${await part.evaluate((e) => e.className || e.tagName)} top`).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    }
  });

  test("keeps one column on a tablet and a phone and two on a laptop, the right one left for the cat", async ({ page }, testInfo) => {
    await page.goto("/");
    await settled(page);
    const columns = await page.locator(".hero-grid").evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(touch(testInfo) ? 1 : 2);
    expect(await page.locator(".cat-anchor").evaluate((e) => getComputedStyle(e).display === "none")).toBe(touch(testInfo));
  });

  test("sets the name at the size DESIGN.md gives, the larger one on a tablet and a phone", async ({ page }, testInfo) => {
    await page.goto("/");
    await settled(page);
    // `vw` is the window less the scrollbar's gutter, which a laptop's window has.
    const width = await page.evaluate(() => document.documentElement.clientWidth);
    const size = await page.locator(".hero-name").evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const expected = touch(testInfo) ? Math.min(420, Math.max(96, width * 0.39)) : Math.min(268, Math.max(104, width * 0.174));
    expect(size).toBeCloseTo(expected, 0);
  });
});

test.describe("the buttons", () => {
  test("are 54 px tall with a hard shadow, and Explore carries the down arrow of Pixel Icons", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    for (const button of [explore(page), start(page)]) {
      expect((await button.boundingBox())!.height).toBe(54);
      // Once the last of the entrance's frames has settled (a 0.1 s transition at most), the shadow is 4 px right and down, with no blur.
      await expect.poll(() => button.evaluate((e) => getComputedStyle(e).boxShadow)).toMatch(/ 4px 4px 0px/);
    }
    await expect(explore(page).locator("use")).toHaveAttribute("href", "#i-down");
    await expect(start(page).locator("svg")).toHaveCount(0);
  });

  test("Explore scrolls to Projects", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await explore(page).click();
    await expect(page).toHaveURL(/#projects$/);
    await expect.poll(() => page.evaluate(() => document.getElementById("projects")!.getBoundingClientRect().top)).toBeLessThan(120);
  });

  test("Start a project scrolls to Contacts", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await start(page).click();
    await expect(page).toHaveURL(/#contacts$/);
    await expect.poll(() => page.evaluate(() => document.getElementById("contacts")!.getBoundingClientRect().top)).toBeLessThan(120);
  });

  test("lifts 2 px up and left in two steps over 0.1 s on hover, as the reference does", async ({ page }, testInfo) => {
    test.skip(touch(testInfo), "a touch screen has no hover");
    await page.goto("/");
    await settled(page);
    expect(await explore(page).evaluate((e) => getComputedStyle(e).transition)).toBe(
      "translate 0.1s steps(2), box-shadow 0.1s steps(2), background-color 0.1s steps(2)",
    );
    const box = (await explore(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect.poll(() => explore(page).evaluate((e) => getComputedStyle(e).translate)).toBe("-2px -2px");
  });
});

test.describe("a fine pointer", () => {
  test.beforeEach(({}, testInfo) => test.skip(touch(testInfo), "a touch device has no pointer to pull the buttons or to fill them"));

  test("pulls a button toward the pointer when it comes near", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const box = (await explore(page).boundingBox())!;
    await page.mouse.move(box.x + box.width + 30, box.y + box.height / 2, { steps: 4 });
    await expect.poll(() => explore(page).evaluate((e) => parseFloat(e.style.getPropertyValue("--mx")))).toBeGreaterThan(1);
  });

  test("fills a button with Orange pixels when the pointer is on it", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const box = (await explore(page).boundingBox())!;
    await expect(explore(page)).toHaveAttribute("data-fill-ready", "");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
    // The token is a CSS colour of any notation; a one-pixel canvas turns it into the numbers the fill's pixels hold.
    const orange = await page.evaluate(() => {
      const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--color-orange");
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    });
    await expect
      .poll(() =>
        explore(page).locator("canvas.px").evaluate((canvas: HTMLCanvasElement) => {
          // The cell grid is only drawn once the fill has covered the whole button: the corner farthest from its start.
          const context = canvas.getContext("2d")!;
          return [...context.getImageData(canvas.width - 6, 6, 1, 1).data.slice(0, 3)];
        }),
      )
      .toEqual(orange);
  });
});

test.describe("a touch screen", () => {
  test.beforeEach(({}, testInfo) => test.skip(!touch(testInfo), "a laptop has the pointer"));

  test("keeps plain buttons: no fill canvas and no pull", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await page.waitForTimeout(500);
    await expect(page.locator(".btn canvas.px")).toHaveCount(0);
    expect(await explore(page).evaluate((e) => e.style.getPropertyValue("--mx"))).toBe("");
    await expect(explore(page)).not.toHaveAttribute("data-fill-ready", /.*/);
  });
});

test.describe("the entrance", () => {
  test("plays once as the page opens: wait, run, done", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await expect.poll(() => states(page)).toEqual(["run", "done"]);
    // The unit's pieces show: the name is split into letters and the buttons are built.
    await expect(page.locator(".hero-name [data-letter]")).toHaveCount(5);
    await expect(page.locator(".hero-name")).toHaveAttribute("aria-label", "Piloo");
  });

  test("replays when the hero comes back into view, after it was wholly out of view", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await expect.poll(() => states(page)).toEqual(["run", "done"]);
    await page.waitForTimeout(300);

    // Wholly out of view above: back at its hidden start state.
    await page.evaluate(() => {
      const box = document.getElementById("top")!.getBoundingClientRect();
      scrollTo({ top: scrollY + box.bottom + 60, behavior: "instant" });
    });
    await expect.poll(() => states(page)).toEqual(["run", "done", "wait"]);
    expect(await page.locator(".hero-name").evaluate((e) => getComputedStyle(e).opacity)).toBe("0");
    await page.waitForTimeout(300);

    // Back in view, scrolling gently: it plays again.
    await scrollGently(page, -0.5);
    await expect.poll(() => states(page)).toEqual(["run", "done", "wait", "run", "done"]);
    expect(await page.locator(".hero-name").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  });

  test("does not move the name after it has risen, at 100, 125, and 150% device pixels", async ({ browser, baseURL }, testInfo) => {
    test.skip(touch(testInfo), "the zoom levels are a laptop's");
    for (const deviceScaleFactor of [1, 1.25, 1.5]) {
      const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 }, deviceScaleFactor });
      await context.addInitScript((key) => sessionStorage.setItem(key, "seen"), LOADER_KEY);
      await withoutWebgl(context);
      const page = await context.newPage();
      await page.goto("/");
      await settled(page);
      const name = page.locator(".name-wrap");
      // Hide what keeps moving by itself (the bubble types, its cursor pulses), so only the name is compared.
      await page.addStyleTag({ content: "[data-bubble]{visibility:hidden!important}" });
      const letters = () => page.locator("[data-letter]").evaluateAll((all) => all.map((e) => JSON.stringify(e.getBoundingClientRect())));
      const before = { letters: await letters(), image: await name.screenshot() };
      await page.waitForTimeout(1200);
      expect(await letters(), `letters at ${deviceScaleFactor}`).toEqual(before.letters);
      expect((await name.screenshot()).equals(before.image), `name at ${deviceScaleFactor}`).toBe(true);
      await context.close();
    }
  });
});

test.describe("with motion off", () => {
  for (const [how, set] of [
    ["the FX switch off", (page: Page) => storeFx(page, "off")],
    ["reduced motion asked for", (page: Page) => page.emulateMedia({ reducedMotion: "reduce" })],
  ] as const) {
    test(`shows every part in its final state at once, with ${how}`, async ({ page }) => {
      await set(page);
      await recordEntrances(page);
      await page.goto("/");
      await settled(page);
      // Never played: the only state it went through is done.
      expect(await states(page)).toEqual(["done"]);
      await expect(page.locator(".hero-name")).toHaveCSS("opacity", "1");
      await expect(page.locator("[data-tagline]")).toHaveCSS("opacity", "1");
      await expect(page.locator("[data-bubble] [data-role]")).toHaveText("UI/UX Designer");
      await expect(page.locator(".bubble-cursor")).toBeHidden();
      await expect(explore(page)).toBeVisible();
      await expect(start(page)).toBeVisible();
      await page.waitForTimeout(500);
      await expect(page.locator("[data-bubble] [data-role]")).toHaveText("UI/UX Designer");
    });
  }
});

test.describe("the role bubble", () => {
  test("types each of the three roles in turn, on a clock the test moves", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
    await page.goto("/");
    const role = page.locator("[data-bubble] [data-role]");
    // Moves the clock until the entrance is done, a tenth of a second at a time.
    for (let spent = 0; spent < 6000 && (await hero(page).getAttribute("data-entrance")) !== "done"; spent += 100) {
      await page.clock.runFor(100);
      await page.waitForTimeout(10);
    }
    await expect(hero(page)).toHaveAttribute("data-entrance", "done");

    const typed: string[] = [];
    for (let spent = 0; spent < 60_000 && typed.length < 4; spent += 100) {
      await page.clock.runFor(100);
      const text = (await role.textContent()) ?? "";
      if (ROLES.includes(text) && typed.at(-1) !== text) typed.push(text);
    }
    // Each role is typed out in full, in order, and the list then starts over.
    expect(typed.slice(0, 4)).toEqual([...ROLES, ROLES[0]]);
  });
});

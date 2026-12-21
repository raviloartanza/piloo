import type { Locator, Page } from "@playwright/test";
import { siteVersion } from "../scripts/site-version.ts";
import { entrances, expect, painted, recordEntrances, rect, scrollGently, storeFx, test, whenSettled } from "./support";

// The footer (DESIGN.md: Interface Components, Effects): the logo and the wordmark, the Sections
// and Contacts columns, and the note with the year and the version.

const footer = (page: Page) => page.locator("footer[data-footer]");
const states = async (page: Page) => (await entrances(page)).footer ?? [];
/** The text of each link's label, whether or not the hover scramble has split it into its real and animated copies. */
const labels = (links: Locator) =>
  links.evaluateAll((all) =>
    all.map((link) => {
      const label = link.querySelector("[data-scramble]")!;
      return (label.querySelector(".sr-only") ?? label).textContent;
    }),
  );
const column = (page: Page, title: string) =>
  footer(page).locator("[data-footer-column]").filter({ has: page.getByRole("heading", { name: title, level: 4, exact: true }) });

/** Scrolls, without animation, so that the footer's top sits at `ratio` of the viewport's height. */
const placeFooter = (page: Page, ratio: number) =>
  page.evaluate((at) => {
    const box = document.querySelector("footer[data-footer]")!.getBoundingClientRect();
    scrollTo({ top: scrollY + box.top - innerHeight * at, behavior: "instant" });
  }, ratio);

test("shows the logo at 40 px with the wordmark Piloo, its capitals 25 px high, in Antonio", async ({ page }) => {
  await page.goto("/");
  await whenSettled(page);
  await expect(footer(page).locator(".foot-mark img")).toHaveAttribute("src", /piloo_white\.svg/);
  const logo = await rect(page, "footer .foot-mark img");
  expect([logo.width, logo.height]).toEqual([40, 40]);
  const name = await footer(page).locator(".foot-name").evaluate((e) => {
    const style = getComputedStyle(e);
    return { text: e.textContent, family: style.fontFamily, weight: style.fontWeight, size: parseFloat(style.fontSize) };
  });
  expect(name.text).toBe("Piloo");
  expect(name.family).toMatch(/antonio/i);
  expect(name.weight).toBe("700");
  // The cap height is 25 px: 0.859375 of the size.
  expect(name.size * 0.859375).toBeCloseTo(25, 0);
});

test("has the columns Sections (Projects, Contacts) and Contacts (Email, WhatsApp, Instagram)", async ({ page }) => {
  await page.goto("/");
  await whenSettled(page);
  await expect(footer(page).getByRole("navigation", { name: "Footer" })).toBeVisible();
  const sections = column(page, "Sections").locator("a");
  expect(await labels(sections)).toEqual(["Projects", "Contacts"]);
  await expect(sections.nth(0)).toHaveAttribute("href", "#projects");
  await expect(sections.nth(1)).toHaveAttribute("href", "#contacts");
  expect(await labels(column(page, "Contacts").locator("a"))).toEqual(["Email", "WhatsApp", "Instagram"]);
});

test("opens each contact channel like the Contacts rows: the email here, WhatsApp and Instagram in a new tab", async ({ page }) => {
  await page.goto("/");
  await whenSettled(page);
  const links = column(page, "Contacts").locator("a");
  await expect(links.nth(0)).toHaveAttribute("href", /^mailto:[\w.+-]+@[\w-]+\.[\w.-]+$/);
  await expect(links.nth(0)).not.toHaveAttribute("target", /.*/);
  await expect(links.nth(1)).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+$/);
  await expect(links.nth(2)).toHaveAttribute("href", /^https:\/\/instagram\.com\/[\w.]+$/);
  for (const index of [1, 2]) {
    await expect(links.nth(index)).toHaveAttribute("target", "_blank");
    await expect(links.nth(index)).toHaveAttribute("rel", "noopener noreferrer");
  }
  // Each carries the north-east arrow.
  await expect(column(page, "Contacts").locator("a svg")).toHaveCount(3);
});

test("ends with the note: the year of the build, Piloo, the version of the release tag, and the rights", async ({ page }) => {
  await page.goto("/");
  const note = footer(page).locator("[data-note-text]");
  await expect(note).toHaveText(`© ${new Date().getFullYear()} Piloo · ${siteVersion()} · All rights reserved.`);
  expect(siteVersion()).toMatch(/^v\d+\.\d+\.\d+$/);
});

test("sets the note's dots in Red light and the column titles in Red", async ({ page }) => {
  await page.goto("/");
  const dots = await footer(page).locator(".foot-note b").evaluateAll((all) => all.map((e) => getComputedStyle(e).color));
  expect(dots).toHaveLength(2);
  expect(new Set(dots).size).toBe(1);
  const redLight = await page.evaluate(() => {
    const probe = document.createElement("i");
    probe.style.color = "var(--color-red-light)";
    document.body.append(probe);
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  });
  expect(dots[0]).toBe(redLight);
});

test("switches its layout at the widths of the reference: one column at 1100 px and below, a closer gap between the columns at 560 px and below", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "laptop", "sets its own widths");
  await page.goto("/");
  await whenSettled(page);
  const columns = () => footer(page).locator(".foot-top").evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
  const gap = () => footer(page).locator(".foot-cols").evaluate((e) => getComputedStyle(e).rowGap);
  for (const [width, count] of [[1101, 2], [1100, 1], [900, 1]] as const) {
    await page.setViewportSize({ width, height: 900 });
    expect(await columns(), `${width} px`).toBe(count);
  }
  for (const [width, rowGap] of [[561, "28px"], [560, "22px"]] as const) {
    await page.setViewportSize({ width, height: 900 });
    expect(await gap(), `${width} px`).toBe(rowGap);
  }
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("shows every column and link as readable text", async ({ page }) => {
    await page.goto("/");
    await expect(column(page, "Sections")).toContainText("Projects");
    await expect(column(page, "Contacts")).toContainText("Email");
    await expect(column(page, "Contacts")).toContainText("WhatsApp");
    await expect(column(page, "Contacts")).toContainText("Instagram");
    await expect(footer(page).locator("[data-note-text]")).toContainText("All rights reserved.");
  });
});

test.describe("the hover", () => {
  test("scrambles a link's label and resolves it to the same text, on a fine pointer", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a hover effect for a hovering pointer");
    await page.goto("/");
    await whenSettled(page);
    await placeFooter(page, 0.3);
    const link = column(page, "Sections").locator("a").first();
    await link.hover();
    await expect(link.locator(".scramble-out")).toHaveCount(1);
    await expect(link.locator(".scramble-out")).toHaveText("Projects");
    // The real text stays for assistive technology.
    await expect(link.locator(".sr-only")).toHaveText("Projects");
    await expect(link.locator(".scramble-out")).toHaveAttribute("aria-hidden", "true");
  });

  test("turns the link White with a Red line under it", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a hover effect for a hovering pointer");
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await placeFooter(page, 0.3);
    const link = column(page, "Sections").locator("a").nth(1);
    const before = await link.evaluate((e) => getComputedStyle(e).color);
    await link.hover();
    const after = await link.evaluate((e) => {
      const style = getComputedStyle(e);
      return { color: style.color, line: style.borderBottomColor };
    });
    expect(after.color).not.toBe(before);
    expect(await painted(page, after.color)).toBe("rgb(235, 231, 223)");
    expect(after.line).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("scrambles nothing on a touch screen", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "laptop", "a touch screen has no hover");
    await page.goto("/");
    await whenSettled(page);
    await expect(footer(page).locator(".scramble-out")).toHaveCount(0);
  });
});

test.describe("the entrance", () => {
  test("waits at its start state below the fold and plays when it reaches 88% of the viewport", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    expect(await states(page)).toEqual([]);
    expect(await footer(page).locator("[data-note-text]").evaluate((e) => getComputedStyle(e).opacity)).toBe("0");

    await placeFooter(page, 0.95);
    await page.waitForTimeout(300);
    expect(await states(page)).toEqual([]);
    await scrollGently(page, 0.1);
    await expect.poll(async () => (await states(page)).at(-1), { timeout: 10000 }).toBe("done");
    expect(await states(page)).toEqual(["run", "done"]);
    for (const selector of ["[data-note-text]", "[data-footer-column]", "[data-footer-brand]"]) {
      expect(await footer(page).locator(selector).first().evaluate((e) => getComputedStyle(e).opacity), selector).toBe("1");
    }
  });

  test("plays nothing with FX off", async ({ page }) => {
    await recordEntrances(page);
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    expect(await states(page)).toEqual(["done"]);
    expect(await footer(page).locator("[data-note-text]").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  });
});

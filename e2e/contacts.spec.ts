import type { Page } from "@playwright/test";
import { buttonLog, entrances, expect, painted, recordButtons, recordEntrances, rect, scrollGently, storeFx, test, whenSettled } from "./support";

// Contacts (DESIGN.md: Layout and Spacing, Interface Components, Effects): the statement, its
// paragraph, the large Start a project button, and a row for each contact channel on the dithered
// panel. The addresses are the ones of `content/contacts.json`.

const PARAGRAPH =
  "Websites, web apps and full-stack apps, from idea to production. Tell me what you need designed, built or run.";
const panel = (page: Page) => page.locator("[data-contacts]");
const row = (page: Page, kind: string) => page.locator(`[data-contacts] a[data-channel="${kind}"]`);
const states = async (page: Page) => (await entrances(page))["contacts-panel"] ?? [];

/** Scrolls, without animation, so that the panel's `edge` sits at `ratio` of the viewport's height. */
const placePanel = (page: Page, edge: "top" | "bottom", ratio: number) =>
  page.evaluate(
    ([side, at]) => {
      const box = document.querySelector("[data-contacts]")!.getBoundingClientRect();
      scrollTo({ top: scrollY + (side === "top" ? box.top : box.bottom) - innerHeight * at, behavior: "instant" });
    },
    [edge, ratio] as const,
  );

const opacity = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((element) => getComputedStyle(element).opacity);

test.describe("the content", () => {
  test("states Open for new projects, with the paragraph and the large Start a project button", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-statement]")).toHaveText("Open for new projects");
    await expect(page.locator("[data-lead]")).toHaveText(PARAGRAPH);
    const start = panel(page).locator("a.btn");
    await expect(start).toHaveText("Start a project");
    const box = await rect(page, "[data-contacts] a.btn");
    // The large button of DESIGN.md: 60 px high.
    expect(box.height).toBeCloseTo(60, 0);
  });

  test("lists Email, WhatsApp, and Instagram, each with its address", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await expect(panel(page).locator("[data-row] a")).toHaveCount(3);
    await expect(row(page, "email").locator(".contact-label")).toHaveText("Email");
    await expect(row(page, "email").locator(".contact-address")).toHaveText(/^[\w.+-]+@[\w-]+\.[\w.-]+$/);
    await expect(row(page, "whatsapp").locator(".contact-label")).toHaveText("WhatsApp");
    await expect(row(page, "whatsapp").locator(".contact-address")).toHaveText(/^\+\d{1,3}( \d+)+$/);
    await expect(row(page, "instagram").locator(".contact-label")).toHaveText("Instagram");
    await expect(row(page, "instagram").locator(".contact-address")).toHaveText(/^@[\w.]+$/);
  });
});

test.describe("the links", () => {
  test("open each channel: the email in this tab, WhatsApp and Instagram in a new one", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    const address = (await row(page, "email").locator(".contact-address").innerText()).trim();
    await expect(row(page, "email")).toHaveAttribute("href", `mailto:${address}`);
    await expect(row(page, "email")).not.toHaveAttribute("target", /.*/);

    const digits = (await row(page, "whatsapp").locator(".contact-address").innerText()).replace(/\D/g, "");
    await expect(row(page, "whatsapp")).toHaveAttribute("href", `https://wa.me/${digits}`);
    const handle = (await row(page, "instagram").locator(".contact-address").innerText()).replace("@", "");
    await expect(row(page, "instagram")).toHaveAttribute("href", `https://instagram.com/${handle}`);
    for (const kind of ["whatsapp", "instagram"]) {
      await expect(row(page, kind)).toHaveAttribute("target", "_blank");
      await expect(row(page, kind)).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  test("the Start a project button writes to the email address", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    const href = await row(page, "email").getAttribute("href");
    await expect(panel(page).locator("a.btn")).toHaveAttribute("href", href!);
  });

  test("none of them is in the page's source: not a whole address, a mailto link, or a WhatsApp link", async ({ request }) => {
    const html = await (await request.get("/")).text();
    expect(html).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.-]+/);
    expect(html).not.toContain("mailto:");
    expect(html).not.toContain("wa.me");
    expect(html).not.toContain("instagram.com");
  });
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("every channel is readable text: the email with its at sign spelled out, the others as they are", async ({ page }) => {
    await page.goto("/");
    await expect(row(page, "email").locator(".contact-address")).toHaveText(/^[\w.+-]+ at [\w-]+\.[\w.-]+$/);
    await expect(row(page, "whatsapp").locator(".contact-address")).toHaveText(/^\+\d{1,3}( \d+)+$/);
    await expect(row(page, "instagram").locator(".contact-address")).toHaveText(/^@[\w.]+$/);
    await expect(page.locator("[data-statement]")).toHaveText("Open for new projects");
    await expect(page.locator("[data-lead]")).toHaveText(PARAGRAPH);
  });
});

test.describe("the layout", () => {
  test("stacks each row's label over its address with the icon on the right on the phone, and sets them side by side elsewhere", async ({ page }, testInfo) => {
    await page.goto("/");
    await whenSettled(page);
    const label = await row(page, "whatsapp").locator(".contact-label").evaluate((e) => e.getBoundingClientRect().toJSON());
    const address = await row(page, "whatsapp").locator(".contact-address").evaluate((e) => e.getBoundingClientRect().toJSON());
    const icon = await row(page, "whatsapp").locator("svg").evaluate((e) => e.getBoundingClientRect().toJSON());
    if (testInfo.project.name === "phone") {
      expect(label.bottom).toBeLessThanOrEqual(address.top + 1);
      expect(Math.abs(label.left - address.left)).toBeLessThan(1);
      expect(icon.left).toBeGreaterThan(address.right - 1);
      // Between the two lines, on the right.
      expect(icon.top).toBeGreaterThan(label.top - 4);
      expect(icon.bottom).toBeLessThan(address.bottom + 4);
    } else {
      expect(Math.abs(label.top + label.height / 2 - (address.top + address.height / 2))).toBeLessThan(4);
      expect(address.left).toBeGreaterThan(label.right);
      expect(icon.left).toBeGreaterThan(address.right - 1);
    }
  });

  test("puts the rows beside the statement on a laptop and under it below 1100 px", async ({ page }, testInfo) => {
    await page.goto("/");
    const main = await rect(page, ".contacts-main");
    const rows = await rect(page, ".contact-rows");
    if (testInfo.project.name === "laptop") {
      expect(rows.x).toBeGreaterThan(main.x + main.width - 1);
    } else {
      expect(rows.y).toBeGreaterThan(main.y + main.height - 1);
    }
  });

  test("is a panel with a 1 px frame, over a canvas of 4 px cells", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    const border = await panel(page).evaluate((e) => {
      const style = getComputedStyle(e);
      return [style.borderTopWidth, style.borderTopStyle];
    });
    expect(border).toEqual(["1px", "solid"]);
    const canvas = await page.locator("canvas[data-dither]").evaluate((e: HTMLCanvasElement) => ({
      cols: e.width,
      rows: e.height,
      width: e.getBoundingClientRect().width,
      height: e.getBoundingClientRect().height,
    }));
    const box = await rect(page, "[data-contacts]");
    expect(canvas.cols).toBe(Math.ceil(box.width / 4));
    expect(canvas.rows).toBe(Math.ceil(box.height / 4));
    // Each cell is 4 CSS pixels, or the nearest whole number of device pixels.
    expect(canvas.width / canvas.cols).toBeCloseTo(4, 0);
  });
});

test.describe("the breakpoints of the reference", () => {
  const stacked = (page: Page) =>
    page.evaluate(() => {
      const row = document.querySelector('[data-contacts] a[data-channel="whatsapp"]')!;
      const label = row.querySelector(".contact-label")!.getBoundingClientRect();
      const address = row.querySelector(".contact-address")!.getBoundingClientRect();
      return label.bottom <= address.top + 1;
    });
  const beside = (page: Page) =>
    page.evaluate(() => {
      const main = document.querySelector(".contacts-main")!.getBoundingClientRect();
      const rows = document.querySelector(".contact-rows")!.getBoundingClientRect();
      return rows.left >= main.right - 1;
    });

  test("stacks a row's label over its address at 560 px and below, and not at 561 px", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "sets its own widths");
    await page.goto("/");
    await whenSettled(page);
    for (const [width, expected] of [[767, false], [640, false], [561, false], [560, true], [390, true]] as const) {
      await page.setViewportSize({ width, height: 900 });
      expect(await stacked(page), `${width} px`).toBe(expected);
    }
  });

  test("puts the rows under the statement at 1100 px and below, and beside it at 1101 px", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "sets its own widths");
    await page.goto("/");
    await whenSettled(page);
    for (const [width, expected] of [[1101, true], [1100, false], [1000, false]] as const) {
      await page.setViewportSize({ width, height: 900 });
      expect(await beside(page), `${width} px`).toBe(expected);
    }
  });
});

test.describe("the dithered panel", () => {
  const lit = (page: Page) =>
    page.locator("canvas[data-dither]").evaluate((canvas: HTMLCanvasElement) => {
      const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
      let count = 0;
      let top = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] === 0) continue;
        count++;
        if (Math.floor(i / 4 / canvas.width) < canvas.height * 0.3) top++;
      }
      return { count, top };
    });

  test("holds one still frame when FX is off: lit cells in its lower part, none in its top, and no change over time", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await placePanel(page, "top", 0.1);
    await page.waitForTimeout(300);
    const first = await lit(page);
    expect(first.count).toBeGreaterThan(200);
    expect(first.top).toBe(0);
    await page.waitForTimeout(700);
    expect(await lit(page)).toEqual(first);
  });

  test("moves when FX is on and the panel is in view", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await placePanel(page, "top", 0.1);
    await expect(page.locator("[data-contacts]")).toHaveAttribute("data-entrance", "done", { timeout: 10000 });
    const snapshot = () =>
      page.locator("canvas[data-dither]").evaluate((canvas: HTMLCanvasElement) =>
        canvas.toDataURL().length + canvas.toDataURL().slice(-60));
    const first = await snapshot();
    await expect.poll(snapshot, { timeout: 8000 }).not.toBe(first);
  });
});

test.describe("the hover", () => {
  test("wipes a row White and shifts its arrow 3 px up and right, on a fine pointer, and back", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a hover effect for a hovering pointer");
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await placePanel(page, "top", 0.1);
    const link = row(page, "whatsapp");
    const arrow = link.locator(".contact-arrow svg").first();
    expect(await arrow.evaluate((e) => getComputedStyle(e).translate)).toBe("none");

    await link.hover();
    await expect(link).toHaveAttribute("data-wiped", "");
    await expect(link.locator("[data-wipe-layer]")).toHaveCount(1);
    await expect.poll(() => arrow.evaluate((e) => getComputedStyle(e).translate)).toBe("3px -3px");
    // The row's label moves 12 px to the right.
    await expect.poll(() => link.locator(".contact-label").first().evaluate((e) => getComputedStyle(e).translate)).toBe("12px");

    await page.mouse.move(2, 2);
    await expect(link).not.toHaveAttribute("data-wiped", /.*/);
    await expect.poll(() => arrow.evaluate((e) => getComputedStyle(e).translate)).toBe("none");
  });

  test("builds the wipe from 12 strips holding an inert dark copy of the row", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a hover effect for a hovering pointer");
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await placePanel(page, "top", 0.1);
    await row(page, "instagram").hover();
    const layer = row(page, "instagram").locator("[data-wipe-layer]");
    await expect(layer).toHaveCount(1);
    await expect(layer.locator("[data-wipe-strip]")).toHaveCount(12);
    await expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(await layer.evaluate((e) => e.hasAttribute("inert"))).toBe(true);
    // The copy holds the row's text but nothing a keyboard or a screen reader could reach.
    const copy = layer.locator("[data-wipe-copy]").first();
    expect(await copy.evaluate((e) => e.hasAttribute("href") || e.hasAttribute("tabindex"))).toBe(false);
    await expect(copy).toContainText("Instagram");
  });

  test("shows keyboard focus on a touch screen as the hover does: White fill, dark text, the content and the arrow shifted", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "laptop", "a touch screen has no hover");
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    const link = row(page, "whatsapp");
    const rest = await link.evaluate((e) => getComputedStyle(e).backgroundColor);
    await link.focus();
    expect(await link.evaluate((e) => e.matches(":focus-visible"))).toBe(true);
    const state = () =>
      link.evaluate((e) => {
        const style = (selector: string) => getComputedStyle(e.querySelector(selector)!);
        return {
          background: getComputedStyle(e).backgroundColor,
          label: style(".contact-label").color,
          address: style(".contact-address").color,
          shift: style(".contact-label").translate,
          addressShift: style(".contact-address").translate,
          arrow: style(".contact-arrow svg").translate,
        };
      });
    // White fill, Black text, the content 12 px to the right, the arrow 3 px up and right (once the 0.3 s step has run).
    await expect.poll(async () => (await state()).arrow).toBe("3px -3px");
    const now = await state();
    expect({
      ...now,
      background: await painted(page, now.background),
      label: await painted(page, now.label),
      address: await painted(page, now.address),
    }).toEqual({
      background: "rgb(235, 231, 223)",
      label: "rgb(18, 14, 12)",
      address: "rgb(18, 14, 12)",
      shift: "12px",
      addressShift: "12px",
      arrow: "3px -3px",
    });
    expect(await painted(page, rest)).not.toBe("rgb(235, 231, 223)");
    await expect(page.locator("[data-wipe-layer]")).toHaveCount(0);
    // And it goes when focus leaves.
    await page.locator("body").evaluate(() => (document.activeElement as HTMLElement).blur());
    await expect.poll(async () => (await state()).background).toBe(rest);
  });

  test("builds nothing on a touch screen: no wipe, no shifted arrow", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "laptop", "a touch screen has no hover");
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    await expect(page.locator("[data-wipe-layer]")).toHaveCount(0);
    expect(await row(page, "email").locator(".contact-arrow svg").evaluate((e) => getComputedStyle(e).translate)).toBe("none");
  });
});

test.describe("the entrance", () => {
  test("waits at its start state below the fold, plays when the panel's top reaches 88% of the viewport, and is final after", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    expect(await states(page)).toEqual([]);
    for (const selector of ["[data-statement]", "[data-lead]", ".contact-rows"]) expect(await opacity(page, selector), selector).toBe("0");
    await expect(panel(page)).not.toHaveAttribute("data-entrance", /.*/);

    await placePanel(page, "top", 0.95);
    await page.waitForTimeout(300);
    expect(await states(page)).toEqual([]);
    await scrollGently(page, 0.12);
    await expect.poll(async () => (await states(page)).at(-1), { timeout: 10000 }).toBe("done");
    expect(await states(page)).toEqual(["run", "done"]);
    for (const selector of ["[data-statement]", "[data-lead]", ".contact-rows", "[data-contacts] a.btn .btn-in"]) expect(await opacity(page, selector), selector).toBe("1");
    // The frame's strips are gone, and the real border is back.
    await expect(panel(page).locator(".frame-strip")).toHaveCount(0);
    expect(await panel(page).evaluate((e) => getComputedStyle(e).borderTopColor)).not.toBe("rgba(0, 0, 0, 0)");
    // The dividers between the rows are drawn.
    expect(await page.locator("[data-row]").nth(1).evaluate((e) => getComputedStyle(e).borderTopColor)).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("hands the button over to its own border, fill, and shadow when its build ends, starting no transition", async ({ page }) => {
    await recordEntrances(page);
    await recordButtons(page, "contacts-panel");
    await page.goto("/");
    await whenSettled(page);
    await placePanel(page, "top", 0.95);
    await page.waitForTimeout(300);
    await scrollGently(page, 0.12);
    await expect.poll(async () => (await states(page)).at(-1), { timeout: 10000 }).toBe("done");
    // A transition that the hand-over started would be reported by now: it runs 0.1 s.
    await page.waitForTimeout(400);
    expect(await buttonLog(page)).toEqual(["built:Start a project", "done:contacts-panel"]);
  });

  test("draws the 1 px frame in strips while it plays", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await placePanel(page, "top", 0.95);
    await page.waitForTimeout(300);
    await scrollGently(page, 0.12);
    await expect(panel(page)).toHaveAttribute("data-entrance", "run");
    await expect(panel(page).locator(".frame-strip")).toHaveCount(4);
  });

  test("returns to its start state once wholly out of view, and plays again when it comes back", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await placePanel(page, "top", 0.95);
    await page.waitForTimeout(300);
    await scrollGently(page, 0.12);
    await expect.poll(async () => (await states(page)).at(-1), { timeout: 10000 }).toBe("done");

    // The page ends soon after the panel, so it leaves the viewport by the top of the page: wholly below.
    await placePanel(page, "top", 1.1);
    await expect.poll(() => states(page)).toEqual(["run", "done", "wait"]);
    expect(await opacity(page, "[data-statement]")).toBe("0");
    await page.waitForTimeout(300);

    await scrollGently(page, 0.3);
    await expect.poll(async () => (await states(page)).at(-1), { timeout: 10000 }).toBe("done");
    expect(await states(page)).toEqual(["run", "done", "wait", "run", "done"]);
  });

  test("shows its final state at once when a link inside gets keyboard focus, with no entrance played", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await row(page, "email").focus();
    // The browser scrolls the focused link into view.
    await expect(row(page, "email")).toBeInViewport();
    await expect(panel(page)).toHaveAttribute("data-entrance", "done");
    expect(await states(page)).not.toContain("run");
    expect(await opacity(page, "[data-statement]")).toBe("1");
    expect(await opacity(page, ".contact-rows")).toBe("1");
  });

  test("plays nothing with FX off: every part is final at once", async ({ page }) => {
    await recordEntrances(page);
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    expect(await states(page)).toEqual(["done"]);
    for (const selector of ["[data-statement]", "[data-lead]", ".contact-rows", "[data-contacts] a.btn .btn-in"]) expect(await opacity(page, selector), selector).toBe("1");
    await expect(panel(page).locator(".frame-strip")).toHaveCount(0);
  });
});

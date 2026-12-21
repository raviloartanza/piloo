import type { Locator, Page } from "@playwright/test";
import { expect, openIsland, painted, placeHeading, scrollGently, storeFx, test, whenSettled } from "./support";

// The Thinking Orb Cursor (DESIGN.md, Effects): on a fine pointer the pointer is a small orb of
// particles, and over anything clickable a ring with a word beside it. What the particles do each
// frame is read from `orb-particles.ts` in unit tests, never sampled here (CLAUDE.md, Timing in
// tests); these tests check what the page shows of it and what it asks of the browser.

const orb = (page: Page) => page.locator(".thinking-orb");
const word = (page: Page) => orb(page).locator(".orb-label");
const loops = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-frame-loops") ?? "");
const orbLoop = async (page: Page) => (await loops(page)).split(" ").includes("thinking-orb-cursor");
/** The canvas as an image, so two looks can be compared. */
const picture = (page: Page) => orb(page).locator("canvas").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

/** A test of the laptop's pointer; the tablet and the phone have a touch screen and no orb. */
function onLaptop(name: string, body: (page: Page) => Promise<void>) {
  test(name, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a mouse is the laptop's");
    await body(page);
  });
}

/** Opens the page and waits for the orb to take over the cursor. */
async function open(page: Page) {
  await page.goto("/");
  await whenSettled(page);
  await expect(page.locator("html")).toHaveAttribute("data-orb", "");
}

/** The pointer comes over `target`, and the orb shows `label` in a ring. */
async function expectWord(page: Page, target: Locator, label: string) {
  await target.hover();
  await expect(orb(page)).toHaveAttribute("data-mode", "ring");
  await expect(orb(page)).toHaveAttribute("data-label", "");
  await expect(word(page)).toHaveText(label);
}

/** Scrolls, in small steps, until the Projects section's top is the top of the view, and waits for the ring's entrance. */
async function showRing(page: Page) {
  await placeHeading(page, "projects", "top", 0.95);
  await page.waitForTimeout(300);
  await scrollGently(page, 0.7);
  await expect(page.locator("[data-projects]")).toHaveAttribute("data-entrance", "done");
}

/** Scrolls to the bottom of the page, in small steps, and waits for the footer to show whole. */
async function showEnd(page: Page) {
  await showRing(page);
  await scrollGently(page, 2.4);
  await expect(page.locator("[data-contacts]")).toHaveAttribute("data-entrance", "done");
  await scrollGently(page, 2);
  await expect(page.locator("footer")).toHaveAttribute("data-entrance", "done");
}

test.describe("the orb replaces the pointer", () => {
  onLaptop("sits on the mouse, 96 px square, and takes the system cursor away", async (page) => {
    await open(page);
    await expect(orb(page)).toHaveCSS("opacity", "0");
    await page.mouse.move(700, 450);
    await expect(orb(page)).toHaveCSS("opacity", "1");
    const box = (await orb(page).boundingBox())!;
    expect([box.width, box.height]).toEqual([96, 96]);
    // The orb's centre is the pointer, with no delay, and a canvas of 96 device pixels at a scaling of 1.
    expect([box.x + box.width / 2, box.y + box.height / 2]).toEqual([700, 450]);
    expect(await orb(page).locator("canvas").evaluate((c: HTMLCanvasElement) => [c.width, c.height])).toEqual([96, 96]);
    for (const element of ["html", "body", "a.btn"]) await expect(page.locator(element).first()).toHaveCSS("cursor", "none");
    // It is the top layer's: above the loader's cover and every z-index.
    expect(await orb(page).evaluate((e) => e.matches(":popover-open"))).toBe(true);
    // It is hidden from assistive technology.
    await expect(orb(page)).toHaveAttribute("aria-hidden", "true");
    await page.mouse.move(701, 450);
    expect((await orb(page).boundingBox())!.x + 48).toBe(701);
  });

  onLaptop("is hidden when the pointer leaves the window or a touch or pen pointer appears, and comes back with the mouse", async (page) => {
    await open(page);
    await page.mouse.move(700, 450);
    await expect(orb(page)).toHaveCSS("opacity", "1");
    await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent("pointerleave")));
    await expect(orb(page)).toHaveCSS("opacity", "0");
    await page.mouse.move(720, 450);
    await expect(orb(page)).toHaveCSS("opacity", "1");
    await page.evaluate(() => dispatchEvent(new PointerEvent("pointermove", { pointerType: "pen", clientX: 100, clientY: 100 })));
    await expect(orb(page)).toHaveCSS("opacity", "0");
    await page.mouse.move(740, 450);
    await expect(orb(page)).toHaveCSS("opacity", "1");
  });

  onLaptop("puts its label on the left of the ring near the window's right edge, so it stays in view", async (page) => {
    await open(page);
    const width = await page.evaluate(() => document.documentElement.clientWidth);
    await page.mouse.move(width / 2, 450);
    await expect(orb(page)).not.toHaveAttribute("data-flip", "");
    await page.mouse.move(width - 40, 450);
    await expect(orb(page)).toHaveAttribute("data-flip", "");
  });
});

test.describe("the label", () => {
  onLaptop("is a White box with Black Departure Mono 11 px uppercase text, beside the ring", async (page) => {
    await open(page);
    await openIsland(page);
    await expectWord(page, page.getByRole("link", { name: "Piloo, back to top" }), "Go");
    const style = await word(page).evaluate((element) => {
      const css = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      const around = element.parentElement!.getBoundingClientRect();
      return {
        background: css.backgroundColor,
        color: css.color,
        size: css.fontSize,
        family: css.fontFamily,
        transform: css.textTransform,
        weight: css.fontWeight,
        opacity: css.opacity,
        // Beside the ring: to the right of the orb's centre, over the ring's right edge (22 px), a little below the centre.
        beside: [box.left - (around.left + around.width / 2), box.top + box.height / 2 - (around.top + around.height / 2)],
      };
    });
    expect(await painted(page, style.background)).toBe("rgb(235, 231, 223)");
    expect(await painted(page, style.color)).toBe("rgb(18, 14, 12)");
    expect(style).toMatchObject({ size: "11px", transform: "uppercase", weight: "400", opacity: "1" });
    expect(style.family).toMatch(/departure/i);
    expect(style.beside[0]).toBeGreaterThanOrEqual(22);
    expect(style.beside[0]).toBeLessThan(30);
  });

  onLaptop("is Go on the brand and the navigation, and Press on the FX switch", async (page) => {
    await open(page);
    await openIsland(page);
    await expectWord(page, page.getByRole("link", { name: "Piloo, back to top" }), "Go");
    await expectWord(page, page.getByRole("navigation", { name: "Sections" }).getByRole("link").nth(0), "Go");
    await expectWord(page, page.getByRole("navigation", { name: "Sections" }).getByRole("link").nth(1), "Go");
    await expectWord(page, page.getByRole("switch", { name: "FX animations" }), "Press");
  });

  onLaptop("is not carried by the island's dark copy of the navigation, which is inert", async (page) => {
    await open(page);
    await expect(page.locator(".highlight-copy a")).toHaveCount(2);
    await expect(page.locator(".highlight-copy [data-cursor]")).toHaveCount(0);
  });

  onLaptop("is Go on Explore, and Write on both Start a project buttons", async (page) => {
    await open(page);
    await expect(page.locator('[data-unit="hero"]')).toHaveAttribute("data-entrance", "done");
    await expectWord(page, page.getByRole("link", { name: "Explore" }), "Go");
    await expectWord(page, page.getByRole("link", { name: "Start a project" }).first(), "Write");
    await showRing(page);
    await scrollGently(page, 1.4);
    await expect(page.locator("[data-contacts]")).toHaveAttribute("data-entrance", "done");
    await expectWord(page, page.locator("[data-contacts] a.btn"), "Write");
  });

  onLaptop("is Email, Chat, and Follow on the contact rows and the footer's contact links, and Go on its section links", async (page) => {
    await open(page);
    await showEnd(page);
    const rows = page.locator("[data-contacts] a[data-channel]");
    await expectWord(page, rows.nth(0), "Email");
    await expectWord(page, rows.nth(1), "Chat");
    await expectWord(page, rows.nth(2), "Follow");
    const footer = page.getByRole("navigation", { name: "Footer" });
    await expectWord(page, footer.getByRole("link", { name: "Projects" }), "Go");
    await expectWord(page, footer.getByRole("link", { name: "Contacts" }), "Go");
    await expectWord(page, footer.getByRole("link", { name: "Email" }), "Email");
    await expectWord(page, footer.getByRole("link", { name: "WhatsApp" }), "Chat");
    await expectWord(page, footer.getByRole("link", { name: "Instagram" }), "Follow");
  });

  onLaptop("is Go on the front project card, Press on the others, and Drag over the row, the only word when the front slot is empty", async (page) => {
    await open(page);
    await showRing(page);
    const slots = page.locator("[data-slot]");
    const cardOf = (slot: number) => slots.nth(slot).locator(".card");
    // The front card holds the project: Go. The second slot's card is at the side: Press.
    await expectWord(page, cardOf(0), "Go");
    await expectWord(page, cardOf(1), "Press");
    // The row between the cards, above them, is the ring's: Drag.
    const stage = (await page.locator("[data-ring-stage]").boundingBox())!;
    await page.mouse.move(stage.x + stage.width / 2, stage.y + 8);
    await expect(word(page)).toHaveText("Drag");
    await expect(orb(page)).toHaveAttribute("data-mode", "ring");
    // The ring turns to the second slot, which is empty: it has no word of its own, and the first card is at the side.
    await page.locator("[data-ring-stage]").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("[data-count-current]")).toHaveText("02");
    await expect(cardOf(1)).not.toHaveAttribute("data-cursor", /.*/);
    await expect(cardOf(0)).toHaveAttribute("data-cursor", "Press");
    await expect(cardOf(2)).toHaveAttribute("data-cursor", "Press");
    await page.mouse.move(stage.x + stage.width / 2, stage.y + stage.height / 2 + 1);
    await expect(word(page)).toHaveText("Drag");
    await expectWord(page, cardOf(0), "Press");
  });

  onLaptop("is a few particles over text, and the globe over anything else", async (page) => {
    await open(page);
    await expect(page.locator('[data-unit="hero"]')).toHaveAttribute("data-entrance", "done");
    await page.locator(".hero-tagline").hover();
    await expect(orb(page)).toHaveAttribute("data-mode", "text");
    await expect(orb(page)).not.toHaveAttribute("data-label", "");
    await page.mouse.move(40, 300);
    await expect(orb(page)).toHaveAttribute("data-mode", "globe");
  });
});

test.describe("the cat", () => {
  test.use({ webgl: "on", viewport: { width: 1100, height: 720 } });

  onLaptop("says Press, over its button", async (page) => {
    test.slow();
    await page.goto("/");
    await expect(page.locator("[data-cat-hit]")).toBeVisible({ timeout: 45_000 });
    await expectWord(page, page.locator("[data-cat-hit]"), "Press");
  });
});

test.describe("what the orb asks of the browser", () => {
  /** Reads the text of every script and every stylesheet the page loads. */
  function recordFiles(page: Page) {
    const files: { kind: string; text: Promise<string> }[] = [];
    page.on("response", (response) => {
      const kind = response.request().resourceType();
      if (kind === "script" || kind === "stylesheet") files.push({ kind, text: response.text().catch(() => "") });
    });
    return async (kind: string, needle: string) =>
      (await Promise.all(files.filter((f) => f.kind === kind).map((f) => f.text))).some((text) => text.includes(needle));
  }

  test("loads its code and its styles only under a fine hovering pointer: a mouse has them, a touch screen has none", async ({ page }, testInfo) => {
    const has = recordFiles(page);
    await page.goto("/");
    await whenSettled(page);
    // The page's other work has settled, so a module that was going to load has loaded.
    await page.waitForLoadState("networkidle");
    const laptop = testInfo.project.name === "laptop";
    if (laptop) await expect(page.locator("html")).toHaveAttribute("data-orb", "");
    else await expect(page.locator("html")).not.toHaveAttribute("data-orb", /.*/);
    expect(await has("script", "thinking-orb-cursor"), "the orb's script").toBe(laptop);
    expect(await has("stylesheet", ".thinking-orb"), "the orb's styles").toBe(laptop);
    await expect(orb(page)).toHaveCount(laptop ? 1 : 0);
    expect(await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)).toBe(laptop);
  });

  onLaptop("asks for frames only while the orb is shown, and none while it is not", async (page) => {
    await open(page);
    expect(await orbLoop(page)).toBe(false);
    await page.mouse.move(700, 450);
    await expect.poll(() => orbLoop(page)).toBe(true);
    await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent("pointerleave")));
    await expect.poll(() => orbLoop(page)).toBe(false);
  });
});

test.describe("with FX off", () => {
  onLaptop("keeps the orb, with no swirl and no burst, and asks for no frame once its particles have settled", async (page) => {
    await storeFx(page, "off");
    await open(page);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await page.mouse.move(700, 450);
    await expect(orb(page)).toHaveCSS("opacity", "1");
    // Over a link the particles tighten into the ring and the loop rests.
    await expectWord(page, page.getByRole("link", { name: "Explore" }), "Go");
    await expect.poll(() => orbLoop(page)).toBe(false);
    const ring = await picture(page);
    await page.waitForTimeout(700);
    expect(await picture(page)).toBe(ring);
    // Back over the page, the globe settles and stands still, and a click throws nothing and wakes nothing.
    await page.mouse.move(40, 300);
    await expect(orb(page)).toHaveAttribute("data-mode", "globe");
    await expect.poll(() => orbLoop(page)).toBe(false);
    const globe = await picture(page);
    expect(globe).not.toBe(ring);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(700);
    expect(await orbLoop(page)).toBe(false);
    expect(await picture(page)).toBe(globe);
  });

  onLaptop("swirls with FX on, and winds down when the FX switch goes off", async (page) => {
    await open(page);
    await page.mouse.move(40, 300);
    await expect(orb(page)).toHaveCSS("opacity", "1");
    const before = await picture(page);
    await expect.poll(() => picture(page)).not.toBe(before);
    await openIsland(page);
    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await page.mouse.move(40, 300);
    await expect.poll(() => orbLoop(page)).toBe(false);
  });
});

test.describe("under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  onLaptop("gives the native cursor back, and the orb stays out of sight", async (page) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-engine", "");
    // The module has loaded: it made the orb, which stays hidden.
    await expect(orb(page)).toHaveCount(1);
    await expect(page.locator("html")).not.toHaveAttribute("data-orb", /.*/);
    await page.mouse.move(700, 450);
    await expect(orb(page)).toBeHidden();
    await expect(page.locator("body")).not.toHaveCSS("cursor", "none");
    await expect(page.locator("a.btn").first()).not.toHaveCSS("cursor", "none");
    expect(await orbLoop(page)).toBe(false);
  });

  onLaptop("takes the pointer back when the preference is turned off", async (page) => {
    await page.goto("/");
    await expect(orb(page)).toHaveCount(1);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator("html")).toHaveAttribute("data-orb", "");
    await page.mouse.move(700, 450);
    await expect(orb(page)).toHaveCSS("opacity", "1");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("html")).not.toHaveAttribute("data-orb", /.*/);
    await expect(orb(page)).toBeHidden();
  });
});

test.describe("under forced colours", () => {
  onLaptop("gives the native cursor back, as the system's colours may hide the orb", async (page) => {
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/");
    await expect(orb(page)).toHaveCount(1);
    await expect(page.locator("html")).not.toHaveAttribute("data-orb", /.*/);
    await page.mouse.move(700, 450);
    await expect(orb(page)).toBeHidden();
    await expect(page.locator("body")).not.toHaveCSS("cursor", "none");
    await page.emulateMedia({ forcedColors: "none" });
    await expect(page.locator("html")).toHaveAttribute("data-orb", "");
  });
});

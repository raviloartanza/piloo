import type { Page } from "@playwright/test";
import { FX_KEY } from "../src/effects/pre-paint.ts";
import { expect, openIsland, painted, storeFx, test, whenSettled } from "./support";

const stored = (page: Page) =>
  page.evaluate((key) => localStorage.getItem(key), FX_KEY);

test.describe("FX switch", () => {
  test("is a switch named FX animations, on at a first visit", async ({ page }, testInfo) => {
    await page.goto("/");
    const fxSwitch = page.getByRole("switch", { name: "FX animations" });
    await expect(fxSwitch).toBeVisible();
    await expect(fxSwitch).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    // The visible label is FX; its track is 22 by 10 px with a 6 px knob, and the switch is 32 px
    // tall on the laptop and 44 px on the touch layouts.
    await expect(fxSwitch).toContainText("FX");
    expect((await fxSwitch.boundingBox())!.height).toBe(testInfo.project.name === "laptop" ? 32 : 44);
    const track = await fxSwitch.locator("[data-fx-track]").boundingBox();
    expect([track!.width, track!.height]).toEqual([22, 10]);
    const knob = await fxSwitch.locator("[data-fx-track] i").boundingBox();
    expect([knob!.width, knob!.height]).toEqual([6, 6]);
    await expect(fxSwitch).toHaveAttribute("title", "Animations on/off");
  });

  test("toggles by click", async ({ page }) => {
    await page.goto("/");
    await openIsland(page);
    const fxSwitch = page.getByRole("switch", { name: "FX animations" });
    await fxSwitch.click();
    await expect(fxSwitch).toHaveAttribute("aria-checked", "false");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    // A phone's island shuts on the press: it is opened again for the next.
    await openIsland(page);
    await fxSwitch.click();
    await expect(fxSwitch).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  });

  test("toggles by tap", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "laptop", "the laptop has no touch");
    await page.goto("/");
    await openIsland(page);
    const fxSwitch = page.getByRole("switch", { name: "FX animations" });
    await fxSwitch.tap();
    await expect(fxSwitch).toHaveAttribute("aria-checked", "false");
    await openIsland(page);
    await fxSwitch.tap();
    await expect(fxSwitch).toHaveAttribute("aria-checked", "true");
  });

  for (const key of ["Space", "Enter"]) {
    test(`toggles by ${key}`, async ({ page }) => {
      await page.goto("/");
      const fxSwitch = page.getByRole("switch", { name: "FX animations" });
      await fxSwitch.focus();
      await page.keyboard.press(key);
      await expect(fxSwitch).toHaveAttribute("aria-checked", "false");
      await page.keyboard.press(key);
      await expect(fxSwitch).toHaveAttribute("aria-checked", "true");
    });
  }

  test("keeps the choice across a reload and in a new tab", async ({ page, context }) => {
    await page.goto("/");
    await openIsland(page);
    const fxSwitch = page.getByRole("switch", { name: "FX animations" });
    await fxSwitch.click();
    await expect(fxSwitch).toHaveAttribute("aria-checked", "false");
    expect(await stored(page)).toBe("off");

    await page.reload();
    await expect(page.getByRole("switch", { name: "FX animations" })).toHaveAttribute("aria-checked", "false");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");

    const other = await context.newPage();
    await other.goto("/");
    await expect(other.getByRole("switch", { name: "FX animations" })).toHaveAttribute("aria-checked", "false");
    await expect(other.locator("html")).toHaveAttribute("data-motion", "off");

    await openIsland(other);
    await other.getByRole("switch", { name: "FX animations" }).click();
    expect(await stored(other)).toBe("on");
    await page.reload();
    await expect(page.getByRole("switch", { name: "FX animations" })).toHaveAttribute("aria-checked", "true");
  });

  for (const value of ["maybe", "OFF", "0", "false", ""]) {
    test(`ignores the stored value ${JSON.stringify(value)}`, async ({ page }) => {
      await storeFx(page, value);
      await page.goto("/");
      await expect(page.getByRole("switch", { name: "FX animations" })).toHaveAttribute("aria-checked", "true");
      await expect(page.locator("html")).toHaveAttribute("data-fx", "on");
      await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    });
  }

  test("shows the focus outline of every control: 2 px solid Red light", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("switch", { name: "FX animations" }).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    const outline = await page
      .getByRole("switch", { name: "FX animations" })
      .evaluate((e) => ({ width: getComputedStyle(e).outlineWidth, style: getComputedStyle(e).outlineStyle, color: getComputedStyle(e).outlineColor }));
    expect(outline.width).toBe("2px");
    expect(outline.style).toBe("solid");
    expect(outline.color).not.toBe("rgba(0, 0, 0, 0)");
  });
});

// A state moves a colour's lightness only (STACK.md, Colour): the off switch's ring lightens from Ink mute to White, and the on switch's Red track keeps its Red.
test.describe("FX switch ring", () => {
  const fxSwitch = (page: Page) => page.getByRole("switch", { name: "FX animations" });
  /** The ring is the track's inset shadow: its colour, as painted. */
  const ring = async (page: Page) =>
    painted(
      page,
      await page.locator("[data-fx-track]").evaluate((track) => {
        const { boxShadow } = getComputedStyle(track);
        return boxShadow.slice(0, boxShadow.search(/\s-?[\d.]+px/));
      }),
    );
  /** The track's own transitions have ended, so a ring that was going to change has changed. */
  const transitions = (page: Page) =>
    page.locator("[data-fx-track]").evaluate((track) => Promise.all(track.getAnimations().map((animation) => animation.finished.catch(() => undefined))));
  const token = async (page: Page, name: string) =>
    painted(page, await page.evaluate((property) => getComputedStyle(document.documentElement).getPropertyValue(property).trim(), name));

  test("goes from Ink mute to White on hover when off", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a fine pointer is the laptop's");
    await storeFx(page, "off");
    await page.goto("/");
    await openIsland(page);
    await expect(fxSwitch(page)).toHaveAttribute("aria-checked", "false");
    expect(await ring(page)).toBe(await token(page, "--color-ink-mute"));
    await fxSwitch(page).hover();
    await expect.poll(() => ring(page)).toBe(await token(page, "--color-white"));
  });

  test("goes from Ink mute to White on keyboard focus when off", async ({ page }) => {
    await storeFx(page, "off");
    await page.goto("/");
    await whenSettled(page);
    expect(await ring(page)).toBe(await token(page, "--color-ink-mute"));
    await fxSwitch(page).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(fxSwitch(page)).toBeFocused();
    await expect.poll(() => ring(page)).toBe(await token(page, "--color-white"));
  });

  test("keeps the Red track on hover and on focus when on", async ({ page }, testInfo) => {
    await page.goto("/");
    await whenSettled(page);
    const red = await token(page, "--color-red");
    await expect.poll(() => ring(page)).toBe(red);
    if (testInfo.project.name === "laptop") {
      await openIsland(page);
      await fxSwitch(page).hover();
      await transitions(page);
      expect(await ring(page)).toBe(red);
    }
    await fxSwitch(page).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(fxSwitch(page)).toBeFocused();
    await transitions(page);
    expect(await ring(page)).toBe(red);
  });
});

test.describe("FX switch under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("shows off, cannot be turned on here, and keeps the stored choice", async ({ page }) => {
    await page.goto("/");
    await openIsland(page);
    const fxSwitch = page.getByRole("switch", { name: "FX animations" });
    await expect(fxSwitch).toHaveAttribute("aria-checked", "false");
    await expect(fxSwitch).toHaveAttribute("aria-disabled", "true");
    await expect(fxSwitch).toHaveAttribute("title", "Animations are off, set by your system. Cannot be turned on here.");
    // Playwright waits for an enabled control, so the click is forced to try the disabled one.
    await fxSwitch.click({ force: true });
    await expect(fxSwitch).toHaveAttribute("aria-checked", "false");
    expect(await stored(page)).toBeNull();
  });
});

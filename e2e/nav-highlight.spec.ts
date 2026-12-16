import type { Page } from "@playwright/test";
import sharp from "sharp";
import { expect, storeFx, test, whenSettled } from "./support";

const items = [
  ["projects", "01 Projects"],
  ["skills", "02 Skills"],
  ["contacts", "03 Contacts"],
] as const;

const block = (page: Page) => page.locator("header .nav-highlight");

/** The navigation links that carry `aria-current`, by their names: the text a screen reader reads. */
const current = (page: Page) =>
  page.locator("header nav a[aria-current]").evaluateAll((all) =>
    all.map((a) => {
      const copy = a.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("[aria-hidden='true']").forEach((hidden) => hidden.remove());
      return `${a.getAttribute("aria-current")}: ${copy.textContent!.replace(/\s+/g, " ").trim()}`;
    }),
  );

/** Scrolls, without animation, so that a section's top is the window's top. */
const goTo = (page: Page, id: string) =>
  page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: "instant" }), id);

/** Puts a screen-high element where the hero will be, ahead of the first section. */
const standInHero = (page: Page) =>
  page.evaluate(() => {
    const hero = document.createElement("section");
    hero.dataset.standIn = "hero";
    hero.style.height = "100dvh";
    document.getElementById("main")!.prepend(hero);
  });

/** The settled block, in CSS pixels. */
const blockBox = (page: Page) =>
  block(page).evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return { left, right, top, bottom };
  });

test.describe("the highlight follows the section in view", () => {
  test("is on Projects, Skills, and Contacts as they come into view, and on nothing while the hero is", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await standInHero(page);

    // The hero in view: no link is current and no block shows.
    await expect.poll(() => current(page)).toEqual([]);
    await expect(block(page)).not.toHaveAttribute("data-shown", /.*/);

    for (const [id, name] of items) {
      await goTo(page, id);
      await expect.poll(() => current(page), id).toEqual([`location: ${name}`]);
      await expect(block(page)).toHaveAttribute("data-shown", "");
    }

    // Back at the top: the highlight leaves, and the link stops being current at once.
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(() => current(page)).toEqual([]);
    await expect(block(page)).not.toHaveAttribute("data-shown", /.*/);
  });

  test("changes at the middle of the window: the next section takes it once its top passes there", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await standInHero(page);
    const height = page.viewportSize()!.height;

    // Skills' top just below the middle line: Projects holds it. Just above: Skills has it.
    for (const [offset, name] of [
      [height * 0.5 + 12, "01 Projects"],
      [height * 0.5 - 12, "02 Skills"],
      [height * 0.5 + 12, "01 Projects"],
    ] as const) {
      await page.evaluate(
        (by) => scrollTo({ top: document.getElementById("skills")!.offsetTop - by, behavior: "instant" }),
        offset,
      );
      await expect.poll(() => current(page)).toEqual([`location: ${name}`]);
    }
  });

  test("keeps Contacts at the bottom of the page", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect.poll(() => current(page)).toEqual(["location: 03 Contacts"]);
  });

  test("lays the block on the header's own row: the first row on the laptop, the second on the tablet and the phone", async ({ page }, testInfo) => {
    await page.goto("/");
    await whenSettled(page);
    await goTo(page, "skills");
    // The link is current as the move starts, so the block has left Projects once this passes.
    await expect(page.getByRole("link", { name: "02 Skills" })).toHaveAttribute("aria-current", "location");
    await expect(block(page)).toHaveAttribute("data-shown", "");
    await expect.poll(() => block(page).evaluate((e) => e.hasAttribute("data-moving"))).toBe(false);
    const box = await blockBox(page);
    const link = await page.getByRole("link", { name: "02 Skills" }).boundingBox();
    expect(box.bottom - box.top).toBeCloseTo(23, 0);
    expect(box.top).toBeGreaterThanOrEqual(testInfo.project.name === "laptop" ? 0 : 48);
    expect(box.bottom).toBeLessThanOrEqual(testInfo.project.name === "laptop" ? 56 : 96);
    // The block sits on its link, the link's centre inside it.
    expect(link!.y + link!.height / 2).toBeGreaterThan(box.top);
    expect(link!.y + link!.height / 2).toBeLessThan(box.bottom);
    expect(box.left).toBeLessThan(link!.x + link!.width / 2);
    expect(box.right).toBeGreaterThan(link!.x + link!.width / 2);
  });
});

test.describe("motion", () => {
  test("slides the block with FX on, a move at a time, and leaves it settled", async ({ page }) => {
    await page.addInitScript(() => {
      const moves: boolean[] = [];
      (window as unknown as { __moves: boolean[] }).__moves = moves;
      new MutationObserver((records) => {
        for (const record of records) {
          const element = record.target as Element;
          if (element.classList.contains("nav-highlight")) moves.push(element.hasAttribute("data-moving"));
        }
      }).observe(document, { attributes: true, attributeFilter: ["data-moving"], subtree: true });
    });
    await page.goto("/");
    await whenSettled(page);
    await standInHero(page);
    await goTo(page, "skills");
    await expect(page.getByRole("link", { name: "02 Skills" })).toHaveAttribute("aria-current", "location");
    await goTo(page, "contacts");
    await expect(page.getByRole("link", { name: "03 Contacts" })).toHaveAttribute("aria-current", "location");
    await expect.poll(() => block(page).evaluate((e) => e.hasAttribute("data-moving"))).toBe(false);

    // It moved (will-change was set), and will-change was cleared when each move ended.
    const moves = await page.evaluate(() => (window as unknown as { __moves: boolean[] }).__moves);
    expect(moves).toContain(true);
    expect(moves.at(-1)).toBe(false);
  });

  for (const [how, setup] of [
    ["FX off", async (page: Page) => storeFx(page, "off")],
    ["reduced motion", async (page: Page) => page.emulateMedia({ reducedMotion: "reduce" })],
  ] as const) {
    test(`places the block at once, with no move, under ${how}`, async ({ page }) => {
      await setup(page);
      await page.addInitScript(() => {
        const moves: string[] = [];
        (window as unknown as { __moves: string[] }).__moves = moves;
        new MutationObserver((records) => {
          for (const record of records) moves.push(`${record.attributeName}`);
        }).observe(document, { attributes: true, attributeFilter: ["data-moving"], subtree: true });
      });
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
      await standInHero(page);

      for (const [id, name] of items) {
        await goTo(page, id);
        await expect.poll(() => current(page), id).toEqual([`location: ${name}`]);
        // At once: the link and the block's place agree in the same breath, and no move ever began.
        const box = await blockBox(page);
        const link = await page.getByRole("link", { name }).boundingBox();
        expect(box.left).toBeLessThan(link!.x + link!.width / 2);
        expect(box.right).toBeGreaterThan(link!.x + link!.width / 2);
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await expect(block(page)).not.toHaveAttribute("data-shown", /.*/);
      expect(await page.evaluate(() => (window as unknown as { __moves: string[] }).__moves)).toEqual([]);
    });
  }

  test("keeps the highlight where it is when the FX switch is turned off and on", async ({ page }) => {
    await page.goto("/");
    await whenSettled(page);
    // The block is measured again when a font arrives, so it is read once the fonts are in.
    await page.evaluate(() => document.fonts.ready);
    await goTo(page, "skills");
    await expect(page.getByRole("link", { name: "02 Skills" })).toHaveAttribute("aria-current", "location");
    await expect.poll(() => block(page).evaluate((e) => e.hasAttribute("data-moving"))).toBe(false);
    const before = await blockBox(page);

    const toggle = page.getByRole("switch", { name: "FX animations" });
    for (const state of ["false", "true"]) {
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-checked", state);
      await expect(page.getByRole("link", { name: "02 Skills" })).toHaveAttribute("aria-current", "location");
      await expect.poll(() => blockBox(page)).toEqual(before);
    }
  });
});

test.describe("Text Scramble", () => {
  /** Records every text the animated copy of a label shows, from the moment this runs. */
  const record = (page: Page, selector: string) =>
    page.evaluate((target) => {
      const copy = document.querySelector(`${target} [aria-hidden="true"]`)!;
      const seen: string[] = [];
      (window as unknown as { __seen: string[] }).__seen = seen;
      new MutationObserver(() => seen.push(copy.textContent ?? "")).observe(copy, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }, selector);
  const seen = (page: Page) => page.evaluate(() => (window as unknown as { __seen: string[] }).__seen);
  const glyphs = /^[0-9<>/_=+*#%@[\]{}$&:;-]$/;

  for (const [hostName, host, label, text] of [
    ["a nav label", "header nav a[href='#skills']", "header nav a[href='#skills'] [data-scramble]", "Skills"],
    ["the FX label", "header button[role='switch']", "header button[role='switch'] [data-scramble]", "FX"],
  ] as const) {
    test(`scrambles ${hostName} on hover with a fine pointer, and it ends on its own text`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "laptop", "a fine pointer is the laptop's");
      await page.goto("/");
      await whenSettled(page);
      const copy = page.locator(`${label} [aria-hidden="true"]`);
      await expect(copy).toHaveText(text);
      await record(page, label);

      await page.locator(host).hover();
      await expect.poll(async () => (await seen(page)).some((shown) => shown !== text)).toBe(true);
      // The box keeps its size and the glyphs are the set's.
      for (const shown of await seen(page)) {
        expect(shown).toHaveLength(text.length);
        [...shown].forEach((char, index) => {
          if (char !== text[index]) expect(char).toMatch(glyphs);
        });
      }
      await expect(copy).toHaveText(text);
      await page.waitForTimeout(150);
      expect((await seen(page)).at(-1)).toBe(text);
    });
  }

  test("shows each frame of a scramble in the Black copy over the block too, so the text under the block never differs", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a fine pointer is the laptop's");
    await page.goto("/");
    await whenSettled(page);
    // Projects is the section in view at the top, so the block is over the label being hovered.
    await expect(page.getByRole("link", { name: "01 Projects" })).toHaveAttribute("aria-current", "location");
    await page.evaluate(() => {
      const animated = document.querySelector("header nav a[href='#projects'] [data-scramble] [aria-hidden='true']")!;
      const mirror = document.querySelector("header .nav-ink .nav-label")!;
      const frames: [string, string][] = [];
      (window as unknown as { __frames: typeof frames }).__frames = frames;
      const options = { childList: true, characterData: true, subtree: true };
      const note = () => frames.push([animated.textContent ?? "", mirror.textContent ?? ""]);
      new MutationObserver(note).observe(animated, options);
      new MutationObserver(note).observe(mirror, options);
    });
    await page.locator("header nav a[href='#projects']").hover();
    const frames = () => page.evaluate(() => (window as unknown as { __frames: [string, string][] }).__frames);
    await expect.poll(async () => (await frames()).some(([shown]) => shown !== "Projects")).toBe(true);
    await expect.poll(async () => (await frames()).at(-1)).toEqual(["Projects", "Projects"]);
    for (const [animated, mirror] of await frames()) expect(mirror).toBe(animated);
  });

  test("keeps the label's real text in the DOM for screen readers, and hides the animated copy", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a fine pointer is the laptop's");
    await page.goto("/");
    await whenSettled(page);
    const label = page.locator("header nav a[href='#skills'] [data-scramble]");
    await expect(label.locator("[aria-hidden='true']")).toHaveText("Skills");
    await expect(label.locator(".sr-only")).toHaveText("Skills");
    // The link keeps its name, during a scramble as well as before it.
    await page.locator("header nav a[href='#skills']").hover();
    await expect(page.getByRole("link", { name: "02 Skills" })).toBeVisible();
  });

  test("does not scramble with touch, and builds nothing for it", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "laptop", "the laptop has a fine pointer");
    await page.goto("/");
    await whenSettled(page);
    const label = page.locator("header nav a[href='#skills'] [data-scramble]");
    await label.evaluate((element) => {
      const seen: string[] = [];
      (window as unknown as { __seen: string[] }).__seen = seen;
      new MutationObserver(() => seen.push(element.textContent ?? "")).observe(element, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    });
    await page.locator("header nav a[href='#skills']").hover();
    await page.locator("header button[role='switch']").hover();
    await page.waitForTimeout(800);
    expect(await seen(page)).toEqual([]);
    await expect(label).toHaveText("Skills");
    expect(await label.evaluate((element) => element.children.length)).toBe(0);
  });

  for (const [how, setup] of [
    ["FX off", async (page: Page) => storeFx(page, "off")],
    ["reduced motion", async (page: Page) => page.emulateMedia({ reducedMotion: "reduce" })],
  ] as const) {
    test(`does not scramble under ${how}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "laptop", "a fine pointer is the laptop's");
      await setup(page);
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
      const label = page.locator("header nav a[href='#skills'] [data-scramble]");
      await label.evaluate((element) => {
        const seen: string[] = [];
        (window as unknown as { __seen: string[] }).__seen = seen;
        new MutationObserver(() => seen.push(element.textContent ?? "")).observe(element, {
          childList: true,
          characterData: true,
          subtree: true,
        });
      });
      await page.locator("header nav a[href='#skills']").hover();
      await page.locator("header button[role='switch']").hover({ force: true });
      await page.waitForTimeout(800);
      expect(await seen(page)).toEqual([]);
      expect(await label.evaluate((element) => element.children.length)).toBe(0);
    });
  }

  test("stops scrambling, and puts the label back as the server drew it, when the FX switch goes off", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "a fine pointer is the laptop's");
    await page.goto("/");
    await whenSettled(page);
    const label = page.locator("header nav a[href='#skills'] [data-scramble]");
    await expect(label.locator("[aria-hidden='true']")).toHaveCount(1);
    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(label.locator("[aria-hidden='true']")).toHaveCount(0);
    await expect(label).toHaveText("Skills");
    await page.getByRole("switch", { name: "FX animations" }).click();
    await expect(label.locator("[aria-hidden='true']")).toHaveCount(1);
  });
});

// ---- the block, pixel by pixel, at the display scalings the Quality bar names

type Pixels = { data: Buffer; width: number; height: number };
const read = async (png: Buffer): Promise<Pixels> => {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
};
const at = ({ data, width }: Pixels, x: number, y: number) => {
  const i = (y * width + x) * 3;
  return [data[i], data[i + 1], data[i + 2]] as const;
};
const distance = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** How far a colour is from the line between Black and `red`: a blend of the two is on it. */
function offTheBlend(pixel: readonly number[], black: readonly number[], red: readonly number[]) {
  const line = red.map((value, i) => value - black[i]);
  const along = [0, 1, 2].reduce((sum, i) => sum + (pixel[i] - black[i]) * line[i], 0) / [0, 1, 2].reduce((sum, i) => sum + line[i] ** 2, 0);
  const nearest = black.map((value, i) => value + Math.min(1, Math.max(0, along)) * line[i]);
  return distance(pixel, nearest);
}
// The page's Black, as the browser paints it (#120E0C).
const BLACK = [18, 14, 12] as const;

for (const scale of [1, 1.25, 1.5]) {
  test.describe(`at ${scale * 100}% display scaling`, () => {
    test.use({ deviceScaleFactor: scale });

    for (const [id, name] of items) {
      test(`covers ${name} fully with the Red block, its label in Black inside it, on whole device pixels`, async ({ page }, testInfo) => {
        // The phone's 14 px padding is 17.5 device pixels at 125%, a scaling only a desktop display has.
        test.skip(testInfo.project.name === "phone" && scale === 1.25, "no phone runs at 125%");
        await page.goto("/");
        await whenSettled(page);
        await goTo(page, id);
        await expect(page.getByRole("link", { name })).toHaveAttribute("aria-current", "location");
        await expect.poll(() => block(page).evaluate((e) => e.hasAttribute("data-moving"))).toBe(false);
        await expect(block(page)).toHaveAttribute("data-shown", "");

        const geometry = await page.evaluate(
          ([link]) => {
            const a = [...document.querySelectorAll<HTMLElement>("header nav a")].find((e) => e.textContent!.includes(link))!;
            const box = (e: Element) => {
              const { left, right, top, bottom } = e.getBoundingClientRect();
              return { left, right, top, bottom };
            };
            const label = a.querySelector(".nav-label")!;
            return {
              block: box(document.querySelector(".nav-highlight")!),
              number: box(a.querySelector(".nav-number")!),
              label: box(label),
              letterSpacing: parseFloat(getComputedStyle(label).letterSpacing),
            };
          },
          [name.slice(3)] as const,
        );
        const { block: b, number, label, letterSpacing } = geometry;

        // Every edge of the block is on a whole device pixel, to the 1/64 px the browser lays out in.
        for (const edge of [b.left, b.right, b.top, b.bottom]) {
          expect(Math.abs(edge * scale - Math.round(edge * scale)), `edge ${edge}`).toBeLessThan(0.03);
        }
        // Equal room on both sides: 10 px from the first character's box to the block's left edge
        // and from the last character's box to its right edge, to half a device pixel.
        const textRight = label.right - letterSpacing;
        expect(Math.abs(number.left - b.left - 10)).toBeLessThanOrEqual(0.5 / scale + 0.01);
        expect(Math.abs(b.right - textRight - 10)).toBeLessThanOrEqual(0.5 / scale + 0.01);

        const shot = await read(await page.screenshot());
        const x0 = Math.round(b.left * scale);
        const x1 = Math.round(b.right * scale);
        const y0 = Math.round(b.top * scale);
        const y1 = Math.round(b.bottom * scale);
        const red = at(shot, x0 + 1, y0 + 1);
        expect(red[0], "the block is Red").toBeGreaterThan(200);

        // Inside, every pixel is Red, Black, or a blend of the two: no label colour is left in it.
        let dark = 0;
        let inkLeft = x1;
        let inkRight = x0;
        let inkTop = y1;
        let inkBottom = y0;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const pixel = at(shot, x, y);
            if (offTheBlend(pixel, BLACK, red) > 14) throw new Error(`pixel ${x},${y} is ${pixel}, not Red, Black, or a blend`);
            if (distance(pixel, BLACK) < 60) {
              dark++;
              inkLeft = Math.min(inkLeft, x);
              inkRight = Math.max(inkRight, x);
              inkTop = Math.min(inkTop, y);
              inkBottom = Math.max(inkBottom, y);
            }
          }
        }
        expect(dark, "Black glyph pixels inside the block").toBeGreaterThan(40);

        // The label lies wholly inside the block, its glyphs well clear of every edge.
        expect(inkLeft - x0).toBeGreaterThan(6 * scale);
        expect(x1 - 1 - inkRight).toBeGreaterThan(6 * scale);
        expect(inkTop - y0).toBeGreaterThan(3 * scale);
        expect(y1 - 1 - inkBottom).toBeGreaterThan(3 * scale);
        // Equal room round the ink: sides within 2 px, above and below within 1 px (the font's own
        // side bearings are the difference).
        expect(Math.abs(inkLeft - x0 - (x1 - 1 - inkRight))).toBeLessThanOrEqual(2 * scale);
        expect(Math.abs(inkTop - y0 - (y1 - 1 - inkBottom))).toBeLessThanOrEqual(Math.ceil(scale) + 1);

        // The block's four edges are crisp: the outermost row and column are whole Red, and the
        // pixel just outside each is the header's own dark, never half Red.
        for (let y = y0; y < y1; y++) {
          expect(distance(at(shot, x0, y), red), `left edge at ${y}`).toBeLessThan(6);
          expect(distance(at(shot, x1 - 1, y), red), `right edge at ${y}`).toBeLessThan(6);
          expect(at(shot, x0 - 1, y)[0], `outside the left edge at ${y}`).toBeLessThan(60);
          expect(at(shot, x1, y)[0], `outside the right edge at ${y}`).toBeLessThan(60);
        }
        for (let x = x0; x < x1; x++) {
          expect(distance(at(shot, x, y0), red), `top edge at ${x}`).toBeLessThan(6);
          expect(distance(at(shot, x, y1 - 1), red), `bottom edge at ${x}`).toBeLessThan(6);
          expect(at(shot, x, y0 - 1)[0], `above the top edge at ${x}`).toBeLessThan(60);
          expect(at(shot, x, y1)[0], `below the bottom edge at ${x}`).toBeLessThan(60);
        }
      });
    }
  });
}

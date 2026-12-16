import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { entrances, recordEntrances, scrollGently, storeFx, whenSettled } from "./support";

// The address is written in pieces here too: the source holds no complete address.
const USER = "ravilo.divanil";
const DOMAIN = "gmail.com";
const CHAT = ["62", "811", "117", "791"];
const channels = [
  { label: "Email", href: `mailto:${USER}@${DOMAIN}`, text: `${USER}@${DOMAIN}`, spelled: `${USER} at ${DOMAIN}`, newTab: false },
  { label: "WhatsApp", href: `https://wa.me/${CHAT.join("")}`, text: "+62 811 117 791", spelled: "+62 811 117 791", newTab: true },
  { label: "Instagram", href: "https://instagram.com/raviloartanza", text: "@raviloartanza", spelled: "@raviloartanza", newTab: true },
];
const LEAD = "Have a product that needs designing, building or running? Tell me what you need.";

const panel = (page: Page) => page.locator("#contacts .contact-panel");
const button = (page: Page) => page.locator("#contacts .btn");
const rows = (page: Page) => page.locator("#contacts .contact-row");
const unitStates = async (page: Page) => (await entrances(page))["contacts-panel"] ?? [];

/** Jumps to the section, which shows the panel's final state at once, and waits for it. */
async function openContacts(page: Page) {
  await page.goto("/");
  await whenSettled(page);
  await page.evaluate(() => document.getElementById("contacts")!.scrollIntoView({ behavior: "instant" }));
  await expect(panel(page)).toHaveAttribute("data-entrance", "done");
  // The links are joined once the page has loaded.
  await expect(rows(page).first()).toHaveAttribute("href", /.+/);
}

/** Scrolls, without animation, so that the panel's top sits at `ratio` of the viewport's height. */
async function placePanel(page: Page, ratio: number) {
  await page.evaluate((at) => {
    const box = document.querySelector("#contacts .contact-panel")!.getBoundingClientRect();
    scrollTo({ top: scrollY + box.top - innerHeight * at, behavior: "instant" });
  }, ratio);
}

/**
 * The pixels of a screenshot. The page's Content Security Policy keeps it from decoding a PNG
 * itself, so a blank page of the same browser does it.
 */
async function decode(page: Page, png: Buffer) {
  const blank = await page.context().newPage();
  try {
    const image = await blank.evaluate(async (base64) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      const { data, width, height } = context.getImageData(0, 0, bitmap.width, bitmap.height);
      return { width, height, data: Array.from(data) };
    }, png.toString("base64"));
    return image;
  } finally {
    await blank.close();
  }
}

const css = (locator: Locator, property: string) => locator.evaluate((e, name) => getComputedStyle(e).getPropertyValue(name), property);

test.describe("the Contacts section", () => {
  test("shows the statement on two lines, the line to the visitor, the Start a project button, and a row for each channel", async ({ page }) => {
    await page.goto("/");
    await expect(panel(page).getByRole("heading", { level: 3 })).toHaveText("Open for new projects.");
    const lines = panel(page).locator(".contact-statement [data-line]");
    await expect(lines).toHaveText(["Open for", "new projects."]);
    const [first, second] = await lines.evaluateAll((all) => all.map((e) => e.getBoundingClientRect()));
    expect(second.top).toBeGreaterThanOrEqual(first.bottom - 1);
    await expect(panel(page).locator(".contact-lead")).toHaveText(LEAD);
    await expect(button(page)).toContainText("Start a project");
    await expect(rows(page)).toHaveCount(3);
    for (const [at, { label, text }] of channels.entries()) {
      await expect(rows(page).nth(at).locator(".row-label")).toHaveText(label);
      await expect(rows(page).nth(at).locator(".row-address")).toHaveText(text);
    }
  });

  test("points the rows and the button at the email, the WhatsApp chat, and the Instagram profile after the page loads", async ({ page }) => {
    await page.goto("/");
    for (const [at, { href }] of channels.entries()) await expect(rows(page).nth(at)).toHaveAttribute("href", href);
    await expect(button(page)).toHaveAttribute("href", channels[0].href);
    await expect(page.getByRole("link", { name: "Start a project" })).toHaveAttribute("href", channels[0].href);
  });

  test("opens WhatsApp and Instagram in a new tab with rel noopener noreferrer, and the email in the same tab", async ({ page }) => {
    await page.goto("/");
    for (const [at, { href, newTab }] of channels.entries()) {
      const row = rows(page).nth(at);
      await expect(row).toHaveAttribute("href", href);
      if (newTab) {
        await expect(row).toHaveAttribute("target", "_blank");
        await expect(row).toHaveAttribute("rel", "noopener noreferrer");
      } else {
        await expect(row).not.toHaveAttribute("target", /.*/);
      }
    }
    await expect(button(page)).not.toHaveAttribute("target", /.*/);
  });

  test("shows the three icons of the rows and the button's, hidden from screen readers", async ({ page }) => {
    await page.goto("/");
    const icons = page.locator("#contacts svg.pixel-icon");
    await expect(icons).toHaveCount(4);
    for (const icon of await icons.all()) {
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      await expect(icon).toHaveAttribute("data-icon", "ne");
    }
    // The sprite holds the four icons the design uses, and is hidden too.
    await expect(page.locator("svg.pixel-sprite")).toHaveAttribute("aria-hidden", "true");
    for (const name of ["down", "ne", "cross", "heart"]) await expect(page.locator(`symbol#pixel-icon-${name}`)).toBeAttached();
  });

  test("keeps every icon 1.05em square once the entrance has finished with the panel", async ({ page }) => {
    // The entrance clears the inline style of the parts it moved, so an icon's size cannot depend on one.
    await openContacts(page);
    for (const icon of await page.locator("#contacts svg.pixel-icon").all()) {
      const { width, height, size } = await icon.evaluate((e) => {
        const box = e.getBoundingClientRect();
        return { width: box.width, height: box.height, size: parseFloat(getComputedStyle(e).fontSize) };
      });
      expect(width).toBeCloseTo(size * 1.05, 1);
      expect(height).toBeCloseTo(size * 1.05, 1);
    }
  });

  test("stacks a row's label over its address with the icon on the right on the phone, and lays them side by side elsewhere", async ({ page }, testInfo) => {
    await openContacts(page);
    for (const row of await rows(page).all()) {
      const [label, address, icon, box] = await Promise.all(
        [".row-label", ".row-address", ".pixel-icon", ":scope"].map((selector) =>
          row.locator(selector).first().evaluate((e) => e.getBoundingClientRect().toJSON()),
        ),
      );
      expect(icon.left).toBeGreaterThan(address.left);
      expect(icon.right).toBeLessThanOrEqual(box.right);
      if (testInfo.project.name === "phone") {
        expect(address.top).toBeGreaterThanOrEqual(label.bottom - 1);
        expect(Math.abs(address.left - label.left)).toBeLessThan(1);
        // The icon is centred on the pair, on the right.
        expect(icon.left).toBeGreaterThan(address.left + 40);
        expect(Math.abs((icon.top + icon.bottom) / 2 - (label.top + address.bottom) / 2)).toBeLessThan(2);
      } else {
        expect(address.left).toBeGreaterThanOrEqual(label.right);
        expect(Math.abs((address.top + address.bottom) / 2 - (label.top + label.bottom) / 2)).toBeLessThan(6);
      }
    }
  });

  test("has no layout that spills out of the page", async ({ page }) => {
    await openContacts(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    // The rows that slide in from the right are clipped, so they never widen the page.
    expect(await css(panel(page), "overflow-x")).toBe("clip");
    const box = await panel(page).boundingBox();
    const view = page.viewportSize()!;
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(view.width);
  });
});

test.describe("the panel's typeface", () => {
  // JetBrains Mono is below the fold here: it is asked for once the page has loaded and settled, so
  // its two faces (44 kB) are not fetched with the first screen, whose LCP is near its bar.
  /** Timers of two seconds or more never fire, so a test sees the page before it settles. */
  const holdLongTimers = (page: Page) =>
    page.addInitScript(() => {
      const set = window.setTimeout.bind(window);
      window.setTimeout = ((handler: TimerHandler, delay?: number, ...rest: unknown[]) =>
        (delay ?? 0) >= 2000 ? 0 : set(handler, delay, ...rest)) as typeof window.setTimeout;
    });
  const statement = (page: Page) => panel(page).locator(".contact-statement");
  const family = (page: Page) => css(statement(page), "font-family");
  const jetbrains = (page: Page) =>
    page.evaluate(() => {
      const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      const faces = performance.getEntriesByType("resource").filter((entry) => /jetbrains/i.test(entry.name));
      return { loadStart: navigation.loadEventStart, starts: faces.map((face) => face.startTime) };
    });

  test("asks for JetBrains Mono only after the page has loaded and settled", async ({ page }) => {
    await page.goto("/");
    await expect(panel(page)).toHaveAttribute("data-fonts", "ready", { timeout: 10_000 });
    await expect.poll(async () => (await jetbrains(page)).starts.length).toBe(2);
    const { loadStart, starts } = await jetbrains(page);
    // A lower bound only: a slow runner asks later, never sooner.
    for (const start of starts) expect(start).toBeGreaterThanOrEqual(loadStart + 2400);
    expect(await family(page)).toMatch(/jetbrains/i);
  });

  test("waits in the system's monospace face until the page has settled or is scrolled, then switches", async ({ page }) => {
    await holdLongTimers(page);
    await page.goto("/");
    await whenSettled(page);
    await page.waitForTimeout(500);
    expect(await family(page)).not.toMatch(/jetbrains/i);
    expect((await jetbrains(page)).starts).toEqual([]);
    await expect(panel(page)).not.toHaveAttribute("data-fonts", /.*/);

    await scrollGently(page, 0.04);
    await expect(panel(page)).toHaveAttribute("data-fonts", "ready");
    expect(await family(page)).toMatch(/jetbrains/i);
    await expect.poll(async () => (await jetbrains(page)).starts.length).toBe(2);
  });

  test("uses JetBrains Mono at once when motion is off, because nothing hides the swap", async ({ page }) => {
    await storeFx(page, "off");
    await holdLongTimers(page);
    await page.goto("/");
    await whenSettled(page);
    expect(await family(page)).toMatch(/jetbrains/i);
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("uses JetBrains Mono", async ({ page }) => {
      await page.goto("/");
      expect(await family(page)).toMatch(/jetbrains/i);
    });
  });
});

test.describe("what the built site holds", () => {
  const needles = [`${USER}@${DOMAIN}`, `mailto:${USER}`, CHAT.join(""), `wa.me/${CHAT[0]}`];
  const files = (folder: string): string[] =>
    readdirSync(folder).flatMap((name) => {
      const path = join(folder, name);
      return statSync(path).isDirectory() ? files(path) : [path];
    });

  test("has no complete email address or WhatsApp link in its HTML, its scripts, or its content", async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== "laptop", "the build is the same for every device");
    const html = await (await request.get("/")).text();
    const built = ["server/app", "static"].flatMap((folder) => files(join(".next", folder))).filter((file) => /\.(html|rsc|js|json|txt)$/.test(file));
    expect(built.length).toBeGreaterThan(5);
    for (const needle of needles) {
      expect(html.includes(needle), `the page holds ${needle.slice(0, 8)}...`).toBe(false);
      for (const file of built) expect(readFileSync(file, "utf8").includes(needle), `${file} holds ${needle.slice(0, 8)}...`).toBe(false);
    }
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows each address as readable text, with the email's separator spelled out, and the whole section", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveAttribute("data-motion", /.*/);
    await expect(panel(page).getByRole("heading", { level: 3 })).toHaveText("Open for new projects.");
    await expect(panel(page).locator(".contact-lead")).toHaveText(LEAD);
    for (const [at, { label, spelled }] of channels.entries()) {
      const row = rows(page).nth(at);
      await expect(row).toBeVisible();
      await expect(row.locator(".row-label")).toHaveText(label);
      await expect(row.locator(".row-address")).toHaveText(spelled);
      await expect(row).not.toHaveAttribute("href", /.*/);
    }
    // Nothing waits hidden: every part of the panel is whole.
    for (const selector of ["[data-line]", "[data-row]", ".btn-label", ".btn .pixel-icon"]) {
      for (const part of await panel(page).locator(selector).all()) expect(await css(part, "opacity")).toBe("1");
    }
    expect(await css(button(page), "border-top-color")).not.toBe("rgba(0, 0, 0, 0)");
    expect(await css(button(page).locator(".btn-frame"), "display")).toBe("none");
    // The button leads to the list of readable addresses.
    await expect(button(page)).toHaveAttribute("href", "#contact-channels");
    await expect(page.locator("#contact-channels")).toBeVisible();
  });
});

test.describe("the Start a project button", () => {
  test("is a large primary button: 60 px tall, a 2 px frame, the Red fill, and a Black label in JetBrains Mono 700", async ({ page }) => {
    await openContacts(page);
    const style = await button(page).evaluate((e) => {
      const s = getComputedStyle(e);
      return { height: e.getBoundingClientRect().height, border: s.borderTopWidth, fill: s.backgroundColor, ink: s.color, font: s.fontFamily, size: s.fontSize, weight: s.fontWeight };
    });
    expect(style.height).toBe(60);
    expect(style.border).toBe("2px");
    expect(style.ink).toBe("rgb(18, 14, 12)");
    expect(style.weight).toBe("700");
    expect(style.font).toMatch(/jetbrains/i);
    // The fill is the Red token as the browser paints it.
    const red = await page.evaluate(() => {
      const probe = document.createElement("i");
      probe.style.backgroundColor = "var(--color-red)";
      document.body.append(probe);
      const value = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return value;
    });
    expect(style.fill).toBe(red);
  });

  test("moves down and right by 2 px, with no shadow, while it is pressed", async ({ page }) => {
    await openContacts(page);
    const box = (await button(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect.poll(() => css(button(page), "translate")).toBe("2px 2px");
    for (const layer of ["::before", "::after"]) {
      expect(await button(page).evaluate((e, pseudo) => getComputedStyle(e, pseudo).opacity, layer)).toBe("0");
    }
    await page.mouse.up();
  });

  test.describe("on a fine pointer", () => {
    test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== "laptop", "needs a hovering pointer"));

    const orange = (page: Page) => page.evaluate(() => {
      const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      context.fillStyle = "oklch(0.79 0.14 62)";
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data];
    });
    const sample = (page: Page, at: "start" | "middle" | "end") =>
      page.locator("#contacts .btn-pixels").evaluate((canvas: HTMLCanvasElement, where) => {
        const x = where === "start" ? 2 : where === "end" ? canvas.width - 3 : Math.floor(canvas.width / 2);
        const y = where === "start" ? 2 : where === "end" ? canvas.height - 3 : Math.floor(canvas.height / 2);
        return [...canvas.getContext("2d")!.getImageData(x, y, 1, 1).data];
      }, at);

    test("lifts 2 px up and left to a 6 px shadow, and fills with Orange cells, on hover", async ({ page }) => {
      await openContacts(page);
      await button(page).hover();
      await expect.poll(() => css(button(page), "translate")).toBe("-2px -2px");
      await expect.poll(() => button(page).evaluate((e) => getComputedStyle(e, "::after").opacity)).toBe("1");
      expect(await button(page).evaluate((e) => getComputedStyle(e, "::before").opacity)).toBe("0");
      // Every cell is in once the fill is done: the corners and the middle are Orange, all opaque.
      const [r, g, b] = await orange(page);
      for (const at of ["start", "middle", "end"] as const) {
        await expect.poll(() => sample(page, at)).toEqual([r, g, b, 255]);
      }
      // The label stays Black over the cells.
      expect(await css(button(page), "color")).toBe("rgb(18, 14, 12)");
      // Leaving clears them, and the shadow is 4 px again.
      await page.mouse.move(5, 5);
      await expect.poll(() => sample(page, "middle")).toEqual([0, 0, 0, 0]);
      await expect.poll(() => button(page).evaluate((e) => getComputedStyle(e, "::before").opacity)).toBe("1");
      await expect.poll(() => css(button(page), "translate")).toMatch(/^(none|0px)( 0px)?$/);
    });

    test("fills and lifts on keyboard focus as on hover, and shows the Orange focus outline", async ({ page }) => {
      await openContacts(page);
      await button(page).focus();
      await expect.poll(() => css(button(page), "translate")).toBe("-2px -2px");
      expect(await css(button(page), "outline-style")).toBe("solid");
      expect(await css(button(page), "outline-width")).toBe("2px");
      const [r, g, b] = await orange(page);
      await expect.poll(() => sample(page, "middle")).toEqual([r, g, b, 255]);
      await button(page).blur();
      await expect.poll(() => sample(page, "middle")).toEqual([0, 0, 0, 0]);
    });

    test("fills the outlined form with White cells under a Black copy of its label and icon", async ({ page }) => {
      await openContacts(page);
      await button(page).evaluate((e) => e.classList.replace("btn-primary", "btn-outlined"));
      await button(page).hover();
      const light = await page.evaluate(() => {
        const probe = document.createElement("i");
        probe.style.backgroundColor = "var(--color-white)";
        document.body.append(probe);
        const value = getComputedStyle(probe).backgroundColor.match(/\d+/g)!.map(Number);
        probe.remove();
        return value;
      });
      await expect.poll(() => sample(page, "start")).toEqual([...light, 255]);
      // The dark copy: Black pixels exist where the label and where the icon are, and nowhere else but there.
      const ink = await page.locator("#contacts .btn-pixels").evaluate((canvas: HTMLCanvasElement) => {
        const dpr = devicePixelRatio;
        const origin = canvas.getBoundingClientRect();
        const { data, width } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
        const inside = (selector: string) => {
          const r = document.querySelector(selector)!.getBoundingClientRect();
          return { x0: Math.floor((r.left - origin.left) * dpr), x1: Math.ceil((r.right - origin.left) * dpr), y0: Math.floor((r.top - origin.top) * dpr), y1: Math.ceil((r.bottom - origin.top) * dpr) };
        };
        const boxes = [inside("#contacts .btn-label"), inside("#contacts .btn .pixel-icon")];
        let dark = 0;
        let stray = 0;
        for (let y = 0; y < canvas.height; y++) {
          for (let x = 0; x < width; x++) {
            const at = (y * width + x) * 4;
            if (data[at] < 60 && data[at + 3] === 255) {
              dark++;
              if (!boxes.some((b) => x >= b.x0 - 1 && x <= b.x1 && y >= b.y0 - 1 && y <= b.y1)) stray++;
            }
          }
        }
        return { dark, stray, icon: boxes[1] };
      });
      expect(ink.dark).toBeGreaterThan(150);
      expect(ink.stray).toBe(0);
    });

    test("pulls toward the pointer while it is near, its label further than its body, and lets go when the pointer leaves", async ({ page }) => {
      await openContacts(page);
      await expect(button(page)).toHaveAttribute("data-magnetic", "");
      const box = (await button(page).boundingBox())!;
      const layoutBefore = await button(page).evaluate((e) => [(e as HTMLElement).offsetLeft, (e as HTMLElement).offsetTop]);
      // Near, off the centre to the right and below.
      await page.mouse.move(box.x + box.width + 30, box.y + box.height / 2 + 14);
      const pull = () => button(page).evaluate((e) => new DOMMatrix(getComputedStyle(e).transform));
      await expect.poll(async () => (await pull()).e).toBeGreaterThan(3);
      const body = await pull();
      expect(body.e).toBeLessThanOrEqual(12);
      expect(body.f).toBeGreaterThan(0);
      expect(body.f).toBeLessThanOrEqual(9);
      const label = await button(page).locator("[data-btn-in]").evaluate((e) => new DOMMatrix(getComputedStyle(e).transform));
      expect(label.e).toBeGreaterThan(0);
      // The layout box stays where it is: only the transform moved.
      expect(await button(page).evaluate((e) => [(e as HTMLElement).offsetLeft, (e as HTMLElement).offsetTop])).toEqual(layoutBefore);
      await page.mouse.move(5, 5);
      await expect.poll(async () => Math.abs((await pull()).e) + Math.abs((await pull()).f)).toBeLessThan(0.05);
    });

    test("never pulls when the pointer is beyond its reach", async ({ page }) => {
      await openContacts(page);
      const box = (await button(page).boundingBox())!;
      await page.mouse.move(box.x + box.width + 120, box.y + box.height / 2);
      await page.waitForTimeout(500);
      const at = await button(page).evaluate((e) => new DOMMatrix(getComputedStyle(e).transform));
      expect([at.e, at.f]).toEqual([0, 0]);
    });
  });

  test.describe("on a touch screen", () => {
    test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name === "laptop", "a laptop has a hovering pointer"));

    test("is a plain button: no pixel fill, no pull, and no module for them downloaded", async ({ page }) => {
      const loaded: string[] = [];
      page.on("response", async (response) => {
        if (response.request().resourceType() !== "script") return;
        const text = await response.text();
        if (text.includes("btn-pixels") || text.includes("wipe-strip")) loaded.push(response.url());
      });
      await openContacts(page);
      const box = (await button(page).boundingBox())!;
      await page.mouse.move(box.x + box.width + 20, box.y + box.height / 2 + 10);
      await page.waitForTimeout(600);
      await expect(page.locator("#contacts .btn-pixels")).toHaveCount(0);
      expect(await css(button(page), "transform")).toBe("none");
      expect(await css(button(page), "translate")).toMatch(/^(none|0px)( 0px)?$/);
      expect(loaded).toEqual([]);
    });
  });
});

test.describe("a contact row", () => {
  const wipe = (page: Page, at = 1) => rows(page).nth(at).locator(".wipe");
  const arrow = (page: Page, at = 1) => rows(page).nth(at).locator(":scope > .pixel-icon");

  test.describe("on a fine pointer", () => {
    test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== "laptop", "needs a hovering pointer"));

    test("is filled White by twelve strips, with a dark copy of its text, and its arrow shifts 3 px up and right, on hover", async ({ page }) => {
      await openContacts(page);
      await rows(page).nth(1).hover();
      await expect(wipe(page)).toHaveCSS("visibility", "visible");
      await expect(wipe(page).locator(".wipe-strip")).toHaveCount(12);
      // Every strip is in once the wipe is done.
      await expect
        .poll(() => wipe(page).locator(".wipe-wiper").evaluateAll((all) => all.every((e) => (e as HTMLElement).style.transform === "translateY(0%)")))
        .toBe(true);
      // The copy is out of the accessibility tree, out of the tab order, and dark.
      await expect(wipe(page)).toHaveAttribute("aria-hidden", "true");
      await expect(wipe(page)).toHaveJSProperty("inert", true);
      expect(await css(wipe(page).locator(".row-address").first(), "color")).toBe("rgb(18, 14, 12)");
      expect(await css(wipe(page).locator(".row-label").first(), "color")).toBe("rgb(18, 14, 12)");
      expect(await css(wipe(page).locator(".pixel-icon").first(), "color")).toBe("rgb(18, 14, 12)");
      await expect.poll(() => css(arrow(page), "translate")).toBe("3px -3px");
      // The label never moves: the real text is where it was.
      await page.mouse.move(5, 5);
      await expect(wipe(page)).toHaveCSS("visibility", "hidden");
      await expect.poll(() => css(arrow(page), "translate")).toMatch(/^(none|0px)( 0px)?$/);
    });

    test("is filled on keyboard focus as on hover", async ({ page }) => {
      await openContacts(page);
      await rows(page).nth(2).focus();
      await expect(wipe(page, 2)).toHaveCSS("visibility", "visible");
      await expect.poll(() => css(arrow(page, 2), "translate")).toBe("3px -3px");
      expect(await css(rows(page).nth(2), "outline-style")).toBe("solid");
      await rows(page).nth(2).blur();
      await expect(wipe(page, 2)).toHaveCSS("visibility", "hidden");
    });

    test("shows no seam between its strips at 125% and 150% display scaling", async ({ browser }) => {
      for (const scale of [1.25, 1.5]) {
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: scale });
        const page = await context.newPage();
        await storeFx(page, "off");
        await openContacts(page);
        await rows(page).nth(1).hover();
        await expect.poll(() => wipe(page).locator(".wipe-wiper").evaluateAll((all) => all.every((e) => (e as HTMLElement).style.transform === "translateY(0%)"))).toBe(true);
        // A full wipe is one White field behind a dark label: a hairline of the row's own dark
        // background between two strips would show as a column of dark pixels along the row's height.
        const shot = await rows(page).nth(1).screenshot();
        const { data, width, height } = await decode(page, shot);
        // The top and bottom 6 device pixels have no text: any dark pixel there is a gap.
        let darkColumns = 0;
        for (const rowsOfPixels of [[6, 14], [height - 14, height - 6]]) {
          for (let y = rowsOfPixels[0]; y < rowsOfPixels[1]; y++) for (let x = 6; x < width - 6; x++) if (data[(y * width + x) * 4] < 200) darkColumns++;
        }
        expect(darkColumns, `at ${scale * 100}%`).toBe(0);
        await context.close();
      }
    });
  });

  test.describe("on a touch screen", () => {
    test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name === "laptop", "a laptop has a hovering pointer"));

    test("keeps only its pressed state: White fill and Black text while pressed, no wipe, no arrow shift", async ({ page }) => {
      await openContacts(page);
      const box = (await rows(page).nth(1).boundingBox())!;
      await page.mouse.move(box.x + 40, box.y + box.height / 2);
      await page.waitForTimeout(400);
      await expect(page.locator("#contacts .wipe")).toHaveCount(0);
      expect(await css(arrow(page), "translate")).toMatch(/^(none|0px)( 0px)?$/);
      expect(await css(rows(page).nth(1), "background-color")).toBe("rgba(0, 0, 0, 0)");
      await page.mouse.down();
      await expect.poll(() => css(rows(page).nth(1), "background-color")).toBe("rgb(235, 231, 223)");
      expect(await css(rows(page).nth(1).locator(".row-address"), "color")).toBe("rgb(18, 14, 12)");
      expect(await css(rows(page).nth(1).locator(".row-label"), "color")).toBe("rgb(18, 14, 12)");
      await page.mouse.up();
    });
  });
});

for (const scale of [1, 1.25, 1.5]) {
  test.describe(`at ${scale * 100}% display scaling`, () => {
    test.use({ deviceScaleFactor: scale });

    test("draws every icon with crisp edges: only its own colour and its background, no blended pixel", async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === "phone" && scale === 1.25, "no phone runs at 125%");
      await storeFx(page, "off");
      await openContacts(page);
      const icons = page.locator("#contacts svg.pixel-icon");
      expect(await icons.count()).toBe(4);
      for (const icon of await icons.all()) {
        await expect(icon).toHaveAttribute("aria-hidden", "true");
        expect(await icon.evaluate((e) => getComputedStyle(e.querySelector("use")!.ownerSVGElement!).shapeRendering)).toBe("crispedges");
        const shot = await icon.screenshot();
        const { data } = await decode(page, shot);
        const seen = new Set<string>();
        for (let at = 0; at < data.length; at += 4) seen.add(`${data[at]},${data[at + 1]},${data[at + 2]}`);
        const colours = [...seen];
        expect(colours.length, `colours in an icon: ${colours.join(" | ")}`).toBeLessThanOrEqual(2);
      }
    });

    test("keeps the button's pixel cells on whole device pixels", async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "laptop", "needs a hovering pointer");
      await storeFx(page, "off");
      await openContacts(page);
      await button(page).hover();
      const canvas = page.locator("#contacts .btn-pixels");
      await expect(canvas).toHaveCount(1);
      const sizes = await canvas.evaluate((e: HTMLCanvasElement) => {
        const box = e.getBoundingClientRect();
        return { width: e.width, height: e.height, cssWidth: box.width * devicePixelRatio, cssHeight: box.height * devicePixelRatio };
      });
      // Drawn one to one: the canvas covers exactly as many device pixels as it has.
      // (Layout keeps sizes to 1/64 of a CSS pixel, so the match is to a small fraction of a device pixel.)
      expect(Math.abs(sizes.cssWidth - sizes.width)).toBeLessThan(0.05);
      expect(Math.abs(sizes.cssHeight - sizes.height)).toBeLessThan(0.05);
    });
  });
}

test.describe("the entrance of the panel", () => {
  test("waits at its start state below the first screen, then plays when its top reaches 88% of the viewport", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    expect(await unitStates(page)).toEqual([]);

    // Every part is at its hidden start state: no text, no row, no label, no border, no fill.
    for (const selector of ["[data-line]", "[data-row]", ".btn-label", ".btn .pixel-icon"]) {
      for (const part of await panel(page).locator(selector).all()) expect(await css(part, "opacity"), selector).toBe("0");
    }
    expect(await css(button(page), "border-top-color")).toBe("rgba(0, 0, 0, 0)");
    expect(await css(button(page).locator(".btn-fill"), "display")).toBe("block");

    // Just below the line: still waiting.
    await placePanel(page, 0.95);
    await page.waitForTimeout(300);
    expect(await unitStates(page)).toEqual([]);
    await scrollGently(page, 0.12);
    await expect.poll(() => unitStates(page)).toEqual(["run", "done"]);

    // Whole: the lines, the rows, the label, the Red border, and no stand-in layer.
    for (const selector of ["[data-line]", "[data-row]", ".btn-label", ".btn .pixel-icon"]) {
      for (const part of await panel(page).locator(selector).all()) expect(await css(part, "opacity"), selector).toBe("1");
    }
    expect(await css(button(page), "border-top-color")).not.toBe("rgba(0, 0, 0, 0)");
    expect(await css(button(page).locator(".btn-fill"), "display")).toBe("none");
    expect(await css(button(page).locator(".btn-frame"), "display")).toBe("none");
    // The unit leaves no inline style behind, so nothing of the entrance can fight a later state.
    expect(await panel(page).locator("[data-line], [data-row], .btn-label, .btn-fill, .btn-frame, .btn .pixel-icon").evaluateAll((all) => all.filter((e) => e.getAttribute("style")).length)).toBe(0);
    expect(await css(button(page), "--btn-shadow-in")).toBe("");
  });

  test("plays again each time the panel comes into view, and returns to its start state once wholly out of view", async ({ page }) => {
    // The section is the last of the page, so the panel leaves and returns across the viewport's bottom edge.
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await placePanel(page, 0.95);
    await page.waitForTimeout(300);
    await scrollGently(page, 0.12);
    await expect.poll(() => unitStates(page)).toEqual(["run", "done"]);

    // A sliver still in view at the bottom: it holds its final state.
    await scrollGently(page, -0.1);
    await page.waitForTimeout(500);
    expect(await unitStates(page)).toEqual(["run", "done"]);
    expect(await css(panel(page).locator("[data-line]").first(), "opacity")).toBe("1");

    // Wholly out of view below: back at its start state, hidden.
    await scrollGently(page, -0.12);
    await expect.poll(() => unitStates(page)).toEqual(["run", "done", "wait"]);
    expect(await css(panel(page).locator("[data-line]").first(), "opacity")).toBe("0");
    expect(await css(panel(page).locator("[data-row]").first(), "opacity")).toBe("0");

    // Down again: it plays when its top reaches 88% of the viewport, not before.
    await page.waitForTimeout(300);
    await scrollGently(page, 0.12);
    await page.waitForTimeout(300);
    expect(await unitStates(page)).toEqual(["run", "done", "wait"]);
    await scrollGently(page, 0.1);
    await expect.poll(() => unitStates(page)).toEqual(["run", "done", "wait", "run", "done"]);
    expect(await css(panel(page).locator("[data-row]").first(), "opacity")).toBe("1");

    // Out again, and in a third time.
    await scrollGently(page, -0.3);
    await expect.poll(async () => (await unitStates(page)).at(-1)).toBe("wait");
    await page.waitForTimeout(300);
    await scrollGently(page, 0.3);
    await expect.poll(async () => (await unitStates(page)).filter((state) => state === "run").length).toBe(3);
    await expect.poll(async () => (await unitStates(page)).at(-1)).toBe("done");
  });

  test("shows its final state at once when scrolled past at speed", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect.poll(() => unitStates(page)).toEqual(["done"]);
    expect(await css(panel(page).locator("[data-row]").first(), "opacity")).toBe("1");
  });

  test("shows its final state when a control inside it takes focus", async ({ page }) => {
    await recordEntrances(page);
    await page.goto("/");
    await whenSettled(page);
    await expect(rows(page).first()).toHaveAttribute("href", /.+/);
    // A first scroll fetches the engine's scroll plugin; give it the moment it needs, then return.
    await scrollGently(page, 0.08);
    await page.waitForTimeout(500);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    expect(await unitStates(page)).toEqual([]);
    await rows(page).nth(1).focus();
    await expect.poll(() => unitStates(page)).toEqual(["done"]);
    expect(await css(panel(page).locator("[data-row]").nth(1), "opacity")).toBe("1");
  });

  test.describe("with FX off or reduced motion", () => {
    test("shows its final state at once and plays no entrance", async ({ page }) => {
      await recordEntrances(page);
      await storeFx(page, "off");
      await page.goto("/");
      await whenSettled(page);
      await expect(panel(page)).toHaveAttribute("data-entrance", "done");
      for (const selector of ["[data-line]", "[data-row]", ".btn-label", ".btn .pixel-icon"]) {
        for (const part of await panel(page).locator(selector).all()) expect(await css(part, "opacity"), selector).toBe("1");
      }
      expect(await css(button(page).locator(".btn-fill"), "display")).toBe("none");
      await page.evaluate(() => document.getElementById("contacts")!.scrollIntoView({ behavior: "instant" }));
      await page.waitForTimeout(400);
      expect(await unitStates(page)).toEqual(["done"]);
    });

    test("shows its final state at once under the reduced-motion preference", async ({ page }) => {
      await recordEntrances(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      await whenSettled(page);
      await expect(panel(page)).toHaveAttribute("data-entrance", "done");
      expect(await css(panel(page).locator("[data-line]").first(), "opacity")).toBe("1");
      expect(await unitStates(page)).toEqual(["done"]);
    });

    test("pulls nothing and fills a button at once on a fine pointer", async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "laptop", "needs a hovering pointer");
      await storeFx(page, "off");
      await openContacts(page);
      const box = (await button(page).boundingBox())!;
      await page.mouse.move(box.x + box.width + 30, box.y + box.height / 2 + 14);
      await page.waitForTimeout(400);
      await expect(button(page)).not.toHaveAttribute("data-magnetic", /.*/);
      expect(await css(button(page), "transform")).toBe("none");
      await button(page).hover();
      await expect(page.locator("#contacts .btn-pixels")).toHaveCount(1);
      const filled = () =>
        page.locator("#contacts .btn-pixels").evaluate((canvas: HTMLCanvasElement) => canvas.getContext("2d")!.getImageData(canvas.width - 3, 2, 1, 1).data[3]);
      await expect.poll(filled).toBe(255);
      // No tween ran: the style of every cell is the final one, with no transition on the lift either.
      expect(await css(button(page), "transition-duration")).toBe("0s");
    });
  });
});

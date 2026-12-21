import { expect, test } from "./support";

// Text over the background (DESIGN.md, Accessibility): small Red text and small Ink mute text that
// sits straight on the background carries a hard 1 px Black halo on all four sides, and so does
// the footer's, whose Panel fill is 78% and lets the background through. Text on an opaque Panel
// (the project cards, the Contacts panel, the bubbles) or in the header, White and Ink dim text,
// the Red light separators, and large text carry none. The check reads the computed style of every
// text of the page, at each of the three sizes the suite runs at.

/** The four sides of the halo, each a Black shadow of 1 px with no blur (Black is oklch(0.17 0.008 50)). */
const HALO = ["-1px 0px 0px", "0px -1px 0px", "0px 1px 0px", "1px 0px 0px"];

/** The surfaces that carry their own opaque Panel fill, or the island's, under their text. The footer is not one: its Panel fill is translucent. */
const PANEL_SURFACES = "header, .card, .contacts-panel, .role-bubble, .cat-bubble";

type Text = { text: string; colour: string | undefined; size: number; small: boolean; surface: boolean; part: "counter" | "footer" | "other"; sides: string[] };

test("gives the halo to the small Red and Ink mute texts straight on the background, and to no other", async ({ page }) => {
  await page.goto("/");
  const texts = await page.evaluate(
    ([surfaces]) => {
      const colourOf = (token: string) => {
        const probe = document.createElement("i");
        probe.style.color = `var(${token})`;
        document.body.append(probe);
        const value = getComputedStyle(probe).color;
        probe.remove();
        return value;
      };
      // A computed shadow keeps the notation the build wrote the token in (`lab()`, `oklch()`), so a side's colour is read as painted.
      const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const isBlack = (colour: string) => {
        context.fillStyle = "#fff";
        context.fillStyle = colour;
        context.clearRect(0, 0, 1, 1);
        context.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
        return r === 18 && g === 14 && b === 12 && a === 255;
      };
      const named: Record<string, string> = {
        "red-text": colourOf("--color-red-text"),
        red: colourOf("--color-red"),
        "ink-mute": colourOf("--color-ink-mute"),
        "ink-dim": colourOf("--color-ink-dim"),
        white: colourOf("--color-white"),
        redLight: colourOf("--color-red-light"),
      };
      const found: Text[] = [];
      for (const element of document.body.querySelectorAll<HTMLElement>("*")) {
        const own = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
        if (!own.length || element.closest(".sr-only, script, style, noscript, svg")) continue;
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        if (style.display === "none" || !box.width || !box.height) continue;
        const size = parseFloat(style.fontSize);
        const bold = Number(style.fontWeight) >= 700;
        found.push({
          text: own.map((node) => node.textContent!.trim()).join(" "),
          colour: Object.entries(named).find(([, value]) => value === style.color)?.[0],
          size,
          // WCAG's large text: 24 px, or 18.66 px in bold.
          small: size < 24 && !(bold && size >= 18.66),
          surface: Boolean(element.closest(surfaces)),
          part: element.closest(".ring-counter") ? "counter" : element.closest("footer[data-footer]") ? "footer" : "other",
          sides: [...style.textShadow.matchAll(/([a-z-]+\([^)]*\)) (-?\d+)px (-?\d+)px 0px(?= |,|$)/g)]
            .filter(([, colour]) => isBlack(colour))
            .map(([, , x, y]) => `${x}px ${y}px 0px`),
        });
      }
      return found;
    },
    [PANEL_SURFACES],
  );

  // The sweep sees the page's texts: the counter's and the footer's, the Red and Ink mute ones on Panel it must leave alone, and the Red light separators.
  expect(texts.length).toBeGreaterThan(40);
  expect(texts.some((entry) => entry.colour === "red-text" && entry.surface)).toBe(true);
  expect(texts.some((entry) => entry.colour === "ink-mute" && entry.surface)).toBe(true);
  expect(texts.filter((entry) => entry.part === "footer" && entry.colour === "redLight").map((entry) => entry.text)).toEqual(["·", "·"]);

  const wantsHalo = (entry: Text) => ["red-text", "red", "ink-mute"].includes(entry.colour ?? "") && entry.small && !entry.surface;
  for (const entry of texts) {
    const expected = wantsHalo(entry) ? HALO : [];
    expect(entry.sides.slice().sort(), `${JSON.stringify(entry.text)} (${entry.colour ?? "other"}, ${entry.size}px, ${entry.surface ? "on a Panel surface" : "on the background"})`).toEqual(expected);
  }

  // Which texts that is: the Projects counter's " / 10", the footer's two column titles, and the footer's note.
  const haloed = texts.filter(wantsHalo);
  expect(haloed.filter((entry) => entry.part === "counter").map((entry) => entry.text)).toEqual(["/", "10"]);
  expect(haloed.filter((entry) => entry.part === "footer").map((entry) => entry.text)).toEqual(["Sections", "Contacts", expect.stringContaining("All rights reserved.")]);
  expect(haloed.filter((entry) => entry.part === "other")).toEqual([]);
});

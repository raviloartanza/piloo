import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// STACK.md, Colour: a state moves only the lightness or the chroma of its token, so the page has one
// accent, Red (hue 27), and every other token is a neutral. The two dither tones are the background's
// and the island field's own (DESIGN.md, Color), and the only tokens that are neither.

const NEUTRAL_CHROMA = 0.012;
const RED_HUE = 27;
const DITHER = ["dither-a", "dither-b"];

const css = readFileSync(join(/* turbopackIgnore: true */ process.cwd(), "src/styles/globals.css"), "utf8");
const declared = [...css.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)].filter(([, name]) => name !== "*");
const tokens = declared.map(([, name, value]) => {
  const [, lightness, chroma, hue] = value.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/) ?? [];
  return { name, value, lightness: Number(lightness), chroma: Number(chroma), hue: Number(hue) };
});

describe("the colour tokens", () => {
  it("are all written as oklch(), and there are some", () => {
    expect(tokens.length).toBeGreaterThan(0);
    for (const token of tokens) expect(Number.isFinite(token.lightness + token.chroma + token.hue), `${token.name}: ${token.value}`).toBe(true);
  });

  it("are a neutral (chroma 0.012 or less), a Red (hue 27), or Dither A or B, and nothing else", () => {
    for (const { name, chroma, hue } of tokens) {
      const neutral = chroma <= NEUTRAL_CHROMA;
      const red = hue === RED_HUE;
      expect(neutral || red || DITHER.includes(name), `--color-${name}: chroma ${chroma}, hue ${hue}`).toBe(true);
    }
  });

  it("hold exactly the Reds Red, Red text, Red dim, and Red light, so a state's Red is another lightness of the same hue", () => {
    const reds = tokens.filter(({ chroma, hue }) => chroma > NEUTRAL_CHROMA && hue === RED_HUE).map(({ name }) => name);
    expect(reds.sort()).toEqual(["red", "red-dim", "red-light", "red-text"]);
  });
});

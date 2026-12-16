import { describe, expect, it } from "vitest";
import { devicePixels, gridFor, RAMP } from "./grid";

describe("the cells of the background in device pixels", () => {
  it("gives the cells of DESIGN.md at 100%", () => {
    expect(gridFor(1)).toEqual({ dither: 2, glyph: { width: 9, height: 16 } });
  });

  it("rounds every cell to a whole number of device pixels at the display scalings of the Quality bar", () => {
    // 2 CSS px are 2.5 device pixels at 125%: a cell laid on a half pixel would show seams.
    expect(gridFor(1.25)).toEqual({ dither: 3, glyph: { width: 11, height: 20 } });
    expect(gridFor(1.5)).toEqual({ dither: 3, glyph: { width: 14, height: 24 } });
    expect(gridFor(2)).toEqual({ dither: 4, glyph: { width: 18, height: 32 } });
    for (const dpr of [1, 1.1, 1.25, 1.5, 1.75, 2, 3]) {
      const { dither, glyph } = gridFor(dpr);
      for (const cell of [dither, glyph.width, glyph.height]) expect(Number.isInteger(cell)).toBe(true);
    }
  });

  it("keeps a cell at least one device pixel wide on a low scaling", () => {
    expect(devicePixels(2, 0.1)).toBe(1);
  });

  it("holds the ten glyphs of the ramp, lightest first, starting with a space", () => {
    expect(RAMP).toBe(" .:-=+*#%@");
    expect(RAMP).toHaveLength(10);
  });
});

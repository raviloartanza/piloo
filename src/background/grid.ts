// The cells of the background in whole device pixels (`DESIGN.md`, Design Principles: one grid,
// whole pixels). A cell of 2 CSS pixels is 2.5 device pixels at 125% display scaling, and a pattern
// laid on half a device pixel shimmers and shows seams, so every cell is rounded to a whole number of
// device pixels. These helpers read no page, so a unit test can hold every scale.

/** The far layer's dither cell in CSS pixels, as `DESIGN.md` (Effects) gives it. */
export const DITHER_CELL = 2;
/** The middle layer's glyph cell, in CSS pixels. */
export const GLYPH_CELL = { width: 9, height: 16 } as const;
/** The glyphs of the middle layer, from the lightest to the densest (`ASCII Effect` entry). */
export const RAMP = " .:-=+*#%@";

/** A length of `css` CSS pixels as a whole number of device pixels, never fewer than one. */
export const devicePixels = (css: number, dpr: number) => Math.max(1, Math.round(css * dpr));

export type Grid = {
  /** The far layer's dither cell, in device pixels. */
  dither: number;
  /** The middle layer's glyph cell, in device pixels. */
  glyph: { width: number; height: number };
};

export function gridFor(dpr: number): Grid {
  return {
    dither: devicePixels(DITHER_CELL, dpr),
    glyph: { width: devicePixels(GLYPH_CELL.width, dpr), height: devicePixels(GLYPH_CELL.height, dpr) },
  };
}

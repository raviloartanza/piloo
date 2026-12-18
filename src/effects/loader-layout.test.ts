import { describe, expect, it } from "vitest";
import { BAYER8, ditherCell, layoutFor } from "./loader-layout";

const SCREENS = [
  [1440, 900],
  [820, 1180],
  [390, 844],
  [1366, 768],
];
const RATIOS = [1, 1.25, 1.5, 2];

describe("the film's layout, in whole device pixels", () => {
  it.each(SCREENS.flatMap(([w, h]) => RATIOS.map((ratio) => [w, h, ratio])))("%d x %d at %d: the cell, the logo, and its corner are whole pixels", (w, h, ratio) => {
    const layout = layoutFor(w, h, ratio);
    for (const value of [layout.Wd, layout.Hd, layout.C, layout.Ld, layout.X0, layout.Y0]) expect(Number.isInteger(value)).toBe(true);
    expect(layout.Ld).toBe(4 * layout.C);
    // The cell is a multiple of 4 CSS pixels, so it is whole at 100, 125, 150, and 200%.
    expect(layout.cellCss % 4).toBe(0);
    expect(layout.C).toBe(layout.cellCss * ratio);
    // The logo is centred, to the pixel.
    expect(Math.abs(layout.X0 * 2 + layout.Ld - layout.Wd)).toBeLessThanOrEqual(1);
    expect(Math.abs(layout.Y0 * 2 + layout.Ld - layout.Hd)).toBeLessThanOrEqual(1);
  });

  it("makes the logo half the short side, and 58% of the width in portrait", () => {
    const wide = layoutFor(1440, 900, 1);
    expect(Math.abs(wide.cellCss * 4 - 450)).toBeLessThanOrEqual(8);
    const portrait = layoutFor(390, 844, 1);
    expect(Math.abs(portrait.cellCss * 4 - 0.58 * 390)).toBeLessThanOrEqual(8);
  });

  it("never draws at more than 2 device pixels to a CSS pixel", () => {
    const layout = layoutFor(1000, 800, 3);
    expect(layout.dpr).toBe(2);
    expect(layout.Wd).toBe(2000);
  });

  it("sets the dither cell at 4 CSS pixels, at least 2 device pixels", () => {
    expect(ditherCell(layoutFor(1440, 900, 1))).toBe(4);
    expect(ditherCell(layoutFor(1440, 900, 1.25))).toBe(5);
    expect(ditherCell(layoutFor(1440, 900, 2))).toBe(8);
  });
});

describe("the Bayer matrix", () => {
  it("holds 64 distinct thresholds in 0 to 1", () => {
    const flat = BAYER8.flat();
    expect(BAYER8).toHaveLength(8);
    expect(new Set(flat).size).toBe(64);
    expect(Math.min(...flat)).toBeGreaterThan(0);
    expect(Math.max(...flat)).toBeLessThan(1);
  });
});

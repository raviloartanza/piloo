import { describe, expect, it } from "vitest";
import { averageMask, CELL_H, CELL_W, glyphFor, gridOf, isRevealed, RAMP } from "./ascii-effect";

describe("the grid of cells a canvas holds", () => {
  it("fits whole cells of 9 × 16 px and centres them, on whole pixels", () => {
    expect(gridOf(756, 433)).toEqual({ cols: 84, rows: 27, offsetX: 0, offsetY: 1 });
    const { offsetX, offsetY } = gridOf(327, 400);
    expect(Number.isInteger(offsetX) && Number.isInteger(offsetY)).toBe(true);
  });

  it("holds no cells in a canvas too small for one", () => {
    expect(gridOf(8, 15)).toMatchObject({ cols: 0, rows: 0 });
  });
});

describe("the mask of a number, averaged per cell", () => {
  /** RGBA pixels of a canvas two cells wide and one tall, with the alpha of each column given. */
  const pixels = (alphaOfColumn: (x: number) => number) => {
    const width = CELL_W * 2;
    const data = new Uint8ClampedArray(width * CELL_H * 4);
    for (let y = 0; y < CELL_H; y++) for (let x = 0; x < width; x++) data[(y * width + x) * 4 + 3] = alphaOfColumn(x);
    return { data, width };
  };

  it("is 1 where the glyph fills the cell and 0 where nothing is drawn", () => {
    const { data, width } = pixels((x) => (x < CELL_W ? 255 : 0));
    const mask = averageMask(data, width, 2, 1);
    expect(mask[0]).toBeCloseTo(1);
    expect(mask[1]).toBe(0);
  });

  it("is between the two where the glyph covers part of the cell", () => {
    const { data, width } = pixels((x) => (x < CELL_W / 2 ? 255 : 0));
    const [first] = averageMask(data, width, 2, 1);
    expect(first).toBeGreaterThan(0.2);
    expect(first).toBeLessThan(0.8);
  });
});

describe("the number typing on", () => {
  const cols = 84;
  const count = (rev: number, from = 0, to = cols) => {
    let seen = 0;
    for (let cy = 0; cy < 27; cy++) for (let cx = from; cx < to; cx++) if (isRevealed(cx, cy, cols, rev)) seen++;
    return seen;
  };

  it("shows no cell at the start and every cell at the end", () => {
    expect(count(0)).toBe(0);
    expect(count(1)).toBe(cols * 27);
  });

  it("types from the left, a little scattered, and never takes a cell back", () => {
    expect(count(0.4, 0, cols / 2)).toBeGreaterThan(count(0.4, cols / 2, cols) * 2);
    for (let rev = 0; rev < 1; rev += 0.05) expect(count(rev + 0.05)).toBeGreaterThanOrEqual(count(rev));
  });
});

describe("the glyph a cell shows", () => {
  it("draws a glyph on every cell the number covers, denser where the noise runs high", () => {
    const thin = glyphFor(0.9, 0.1, 0.5)!;
    const thick = glyphFor(0.9, 0.9, 0.5)!;
    expect(thin.index).toBeGreaterThanOrEqual(1);
    expect(thick.index).toBeLessThanOrEqual(RAMP.length - 1);
    expect(thick.index).toBeGreaterThan(thin.index);
    expect(thin.alpha).toBe(1);
  });

  it("draws mostly nothing outside the number, and faint dim dust where the noise runs high", () => {
    expect(glyphFor(0, 0.2, 0.1)).toBeNull();
    expect(glyphFor(0, 0.9, 0.9)).toEqual({ index: 3, tone: "dim", alpha: 0.55 });
  });

  it("keeps the number's body in Red and Orange with White at its densest, and dims its thin edges", () => {
    expect(glyphFor(0.95, 0.95, 0.5)!.tone).toBe("red");
    expect(glyphFor(0.5, 0.7, 0.5)!.tone).toBe("orange");
    expect(glyphFor(0.3, 0.3, 0.5)!.tone).toBe("dim");
  });
});

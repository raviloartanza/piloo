import { describe, expect, it } from "vitest";
import { CELL, cellRect, diagonalOf, edges, gridFor, DURATION, TOTAL, staggerFor, type Rect } from "./pixel-transition";

describe("the Pixel Transition's button grid", () => {
  it("divides a button into square-ish cells of about 7 px", () => {
    expect(gridFor(160, 54)).toEqual({ cols: Math.round(160 / CELL), rows: Math.round(54 / CELL) });
    expect(gridFor(2, 2)).toEqual({ cols: 1, rows: 1 });
  });

  it("counts the diagonals from the bottom-left cell to the top-right cell", () => {
    const { cols, rows } = gridFor(160, 54);
    expect(diagonalOf(0, rows - 1, rows)).toBe(0);
    expect(diagonalOf(cols - 1, 0, rows)).toBe(cols + rows - 2);
    // Cells on one diagonal move together.
    expect(diagonalOf(3, rows - 1, rows)).toBe(diagonalOf(2, rows - 2, rows));
  });

  it("spaces the diagonals so the last one ends 0.33 s after the first began", () => {
    const diagonals = 30;
    const gap = staggerFor(diagonals);
    expect((diagonals - 1) * gap + DURATION).toBeCloseTo(TOTAL, 10);
    expect(staggerFor(1)).toBe(0);
  });

  it("puts every edge on a whole device pixel, shared by the two cells that meet there", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      const lines = edges(23, 160, dpr);
      expect(lines).toHaveLength(24);
      expect(lines[0]).toBe(0);
      expect(lines.at(-1)).toBe(Math.round(160 * dpr));
      lines.forEach((line, i) => {
        expect(Number.isInteger(line)).toBe(true);
        if (i > 0) expect(line).toBeGreaterThan(lines[i - 1]);
      });
    }
  });

  it("grows a cell from 60% to its full size while it fades in, and leaves no gap once every cell is in", () => {
    const x = edges(4, 28, 1);
    const y = edges(2, 14, 1);
    expect(cellRect(x, y, 1, 0, 1)).toEqual({ x: 7, y: 0, width: 7, height: 7 });
    const small = cellRect(x, y, 1, 0, 0);
    expect(small.width).toBeLessThan(7);
    expect(small.width).toBeGreaterThan(0.5 * 7);
    expect(small.x).toBeGreaterThan(7);
  });

  it("writes a cell into the rectangle it is handed and hands that one back, so a frame makes no object", () => {
    const x = edges(4, 28, 1);
    const y = edges(2, 14, 1);
    const kept: Rect = { x: 0, y: 0, width: 0, height: 0 };
    for (const progress of [0, 0.5, 1]) {
      const alone = cellRect(x, y, 2, 1, progress);
      expect(cellRect(x, y, 2, 1, progress, kept)).toBe(kept);
      expect(kept).toEqual(alone);
    }
  });
});

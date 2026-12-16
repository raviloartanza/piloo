import { describe, expect, it } from "vitest";
import { CELL, CELL_TIME, TOTAL, cellBox, diagonalOf, fillPlan } from "./pixel-transition";

describe("the pixel fill of a button", () => {
  it("fills in about 0.33 s, each cell taking about 0.15 s, in cells of about 7 px", () => {
    expect(CELL).toBe(7);
    expect(TOTAL).toBe(0.33);
    expect(CELL_TIME).toBe(0.15);
  });

  it("divides a button into cells of about 7 px that tile it", () => {
    const { cols, rows } = fillPlan(120, 54);
    expect(cols).toBe(17);
    expect(rows).toBe(8);
    // Neither side is ever left with no cell.
    expect(fillPlan(3, 3)).toMatchObject({ cols: 1, rows: 1 });
  });

  it("numbers the diagonals from the bottom-left cell to the top-right cell", () => {
    const { cols, rows, diagonals } = fillPlan(120, 54);
    expect(diagonals).toBe(cols + rows - 1);
    expect(diagonalOf(0, rows - 1, rows)).toBe(0);
    expect(diagonalOf(cols - 1, 0, rows)).toBe(diagonals - 1);
    // A cell is one diagonal after its left neighbour and one before the cell above it.
    expect(diagonalOf(4, 3, rows)).toBe(diagonalOf(3, 3, rows) + 1);
    expect(diagonalOf(4, 2, rows)).toBe(diagonalOf(4, 3, rows) + 1);
  });

  it("starts the last diagonal so that it ends at 0.33 s", () => {
    const { diagonals, stagger } = fillPlan(120, 54);
    expect((diagonals - 1) * stagger + CELL_TIME).toBeCloseTo(TOTAL, 10);
  });

  it("starts every diagonal after the one before, and never at a negative time", () => {
    const { stagger } = fillPlan(7, 7);
    expect(stagger).toBe(0);
    expect(fillPlan(120, 54).stagger).toBeGreaterThan(0);
  });
});

describe("one cell of the fill", () => {
  const edges = { xs: [0, 9, 18, 27], ys: [0, 9, 18] };

  it("fills its whole place once it is in", () => {
    expect(cellBox(edges, 1, 1, 1)).toEqual([9, 9, 9, 9]);
  });

  it("grows from 60% of its size while it fades in, around its centre, on whole pixels", () => {
    const [x, y, w, h] = cellBox(edges, 1, 1, 0);
    // 60% of 9 is 5.4: 5 device pixels, centred on 13.5.
    expect([w, h]).toEqual([5, 5]);
    expect(x).toBeGreaterThanOrEqual(9);
    expect(x + w).toBeLessThanOrEqual(18);
    expect(y).toBeGreaterThanOrEqual(9);
    expect(y + h).toBeLessThanOrEqual(18);
    for (const number of [x, y, w, h]) expect(Number.isInteger(number)).toBe(true);
  });

  it("never draws a cell smaller than one device pixel", () => {
    const [, , w, h] = cellBox({ xs: [0, 1], ys: [0, 1] }, 0, 0, 0);
    expect(Math.min(w, h)).toBeGreaterThanOrEqual(1);
  });
});

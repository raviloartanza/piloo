import { describe, expect, it } from "vitest";
import { ADVANCE, ROW, ROW_COUNT, boxGlyph, layoutFor, lineStroke, type Rect } from "./boot-layout";
import { FRAME_NARROW, FRAME_ROWS, FRAME_WIDE } from "./boot-timeline";

const scalings = [1, 1.25, 1.5, 2, 3];
const sizes: [number, number][] = [
  [1440, 900],
  [820, 1180],
  [390, 844],
  [360, 640],
  [844, 390],
  [1920, 1080],
];

describe("the panel's place on the screen", () => {
  it("uses the wide frame on the laptop and the tablet, in the largest cell", () => {
    for (const [width, height] of [
      [1440, 900],
      [820, 1180],
    ]) {
      const layout = layoutFor(width, height, 1);
      expect(layout).toMatchObject({ narrow: false, columns: FRAME_WIDE, cells: 28, cw: 11, logo: 16 });
    }
  });

  it("uses the narrower frame where the wide one does not fit, on a phone", () => {
    expect(layoutFor(390, 844, 1)).toMatchObject({ narrow: true, columns: FRAME_NARROW, cells: 26, cw: 8, logo: 14 });
    expect(layoutFor(360, 640, 1)).toMatchObject({ narrow: true, cw: 7 });
  });

  it("uses a whole-pixel cell of 5 to 11 px, and a font size whose advance is that cell", () => {
    for (const [width, height] of sizes) {
      const { cw, fs } = layoutFor(width, height, 1);
      expect(Number.isInteger(cw)).toBe(true);
      expect(cw).toBeGreaterThanOrEqual(5);
      expect(cw).toBeLessThanOrEqual(11);
      expect(fs * ADVANCE).toBeCloseTo(cw, 10);
    }
  });

  it("fits the screen in width and in height, a phone on its side included", () => {
    for (const [width, height] of sizes) {
      for (const dpr of scalings) {
        const layout = layoutFor(width, height, dpr);
        expect(layout.width).toBeLessThanOrEqual(Math.round(width * dpr));
        expect(layout.height).toBeLessThanOrEqual(Math.round(height * dpr));
        expect(layout.left).toBeGreaterThanOrEqual(0);
        expect(layout.top).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("is centred on the screen's centre to the pixel, which the rift's crack will start from", () => {
    for (const [width, height] of sizes) {
      for (const dpr of scalings) {
        const layout = layoutFor(width, height, dpr);
        expect(Number.isInteger(layout.left)).toBe(true);
        expect(Number.isInteger(layout.top)).toBe(true);
        expect(2 * layout.left + layout.width).toBe(Math.round(width * dpr));
        expect(2 * layout.top + layout.height).toBe(Math.round(height * dpr));
      }
    }
  });
});

describe("the grid of cells", () => {
  it("puts every column and row edge on a whole device pixel, one after another with no overlap", () => {
    for (const [width, height] of sizes) {
      for (const dpr of scalings) {
        const layout = layoutFor(width, height, dpr);
        for (let column = 0; column <= layout.columns; column++) {
          expect(Number.isInteger(layout.x(column))).toBe(true);
          if (column > 0) expect(layout.x(column)).toBeGreaterThan(layout.x(column - 1));
        }
        for (let row = 0; row <= ROW_COUNT; row++) {
          expect(Number.isInteger(layout.y(row))).toBe(true);
          if (row > 0) expect(layout.y(row)).toBeGreaterThan(layout.y(row - 1));
        }
        // The last row ends inside the panel, above its border.
        expect(layout.y(ROW_COUNT)).toBeLessThan(layout.height);
        expect(layout.x(layout.columns)).toBeLessThan(layout.width);
      }
    }
  });

  it("gives the frame, the loading line, and the launch line their rows, in order and apart", () => {
    expect(ROW.frame + FRAME_ROWS).toBeLessThan(ROW.loading);
    expect(ROW.loading).toBeLessThan(ROW.ready);
    expect(ROW.ready).toBeLessThan(ROW_COUNT);
    expect(ROW.secondPrompt).toBeLessThan(ROW.frame);
  });

  it("sits a baseline inside its row", () => {
    const layout = layoutFor(1440, 900, 1.25);
    for (let row = 0; row < ROW_COUNT; row++) {
      expect(layout.baseline(row)).toBeGreaterThan(layout.y(row));
      expect(layout.baseline(row)).toBeLessThan(layout.y(row + 1));
    }
  });
});

/** Paints rectangles into a grid of pixels, and says how many times each was painted. */
function paint(rects: Rect[], width: number, height: number) {
  const pixels = Array.from({ length: height }, () => new Array<number>(width).fill(0));
  for (const [x, y, w, h] of rects) {
    for (let row = y; row < y + h; row++) for (let column = x; column < x + w; column++) pixels[row][column]++;
  }
  return pixels;
}

const most = (pixels: number[][]) => pixels.reduce((top, row) => row.reduce((m, count) => Math.max(m, count), top), 0);
const glyphs = "─│┌┐└┘├┤═║╔╗╚╝";

describe("the box-drawing characters", () => {
  it("draw nothing for anything else", () => {
    expect(boxGlyph("a", 0, 0, 10, 20, 1)).toEqual([]);
    expect(boxGlyph("█", 0, 0, 10, 20, 1)).toEqual([]);
  });

  it("never paint a pixel twice, so a translucent character shows no darker joint", () => {
    // A cell at each display scaling: its width and height in device pixels, and its stroke.
    for (const [w, h, t] of [
      [5, 11, 1],
      [6, 13, 1],
      [8, 18, 1],
      [11, 24, 1],
      [14, 30, 1],
      [8, 16, 2],
      [11, 24, 2],
      [17, 36, 2],
      [15, 33, 3],
      [33, 72, 3],
    ]) {
      for (const char of glyphs) {
        const rects = boxGlyph(char, 3, 4, 3 + w, 4 + h, t);
        expect(rects.length, char).toBeGreaterThan(0);
        const pixels = paint(rects, 3 + w, 4 + h);
        expect(most(pixels), `${char} ${w}x${h} t${t}`).toBe(1);
        for (const [x, y, rw, rh] of rects) {
          expect(rw).toBeGreaterThan(0);
          expect(rh).toBeGreaterThan(0);
          expect(x).toBeGreaterThanOrEqual(3);
          expect(y).toBeGreaterThanOrEqual(4);
          expect(x + rw).toBeLessThanOrEqual(3 + w);
          expect(y + rh).toBeLessThanOrEqual(4 + h);
        }
      }
    }
  });

  it("make a frame with no seam at 100%, 125%, 150%, and more: every edge is one unbroken line", () => {
    for (const [width, height] of sizes) {
      for (const dpr of scalings) {
        const layout = layoutFor(width, height, dpr);
        const t = lineStroke(dpr);
        const last = layout.columns - 1;
        const rects: Rect[] = [];
        for (let r = 0; r < FRAME_ROWS; r++) {
          for (let c = 0; c < layout.columns; c++) {
            const edgeRow = r === 0 || r === FRAME_ROWS - 1;
            const char = edgeRow
              ? c === 0
                ? r === 0 ? "┌" : "└"
                : c === last
                  ? r === 0 ? "┐" : "┘"
                  : "─"
              : c === 0 || c === last
                ? "│"
                : "";
            if (char) {
              rects.push(...boxGlyph(char, layout.x(c), layout.y(ROW.frame + r), layout.x(c + 1), layout.y(ROW.frame + r + 1), t));
            }
          }
        }
        const pixels = paint(rects, layout.width, layout.height);
        const top = layout.y(ROW.frame);
        const bottom = layout.y(ROW.frame + FRAME_ROWS);
        const left = layout.x(0);
        const right = layout.x(layout.columns);
        // Every pixel of the outline is painted exactly once: a row of the top edge, a column of the left edge...
        const ink = (x: number, y: number) => pixels[y][x];
        const inked = pixels.reduce((sum, row) => row.reduce((total, count) => total + count, sum), 0);
        expect(most(pixels)).toBe(1);
        // ...and the four edges close: walk each stroke from end to end with no gap.
        const topRow = top + Math.floor((layout.y(ROW.frame + 1) - top - t) / 2);
        const bottomRow = layout.y(ROW.frame + FRAME_ROWS - 1) + Math.floor((bottom - layout.y(ROW.frame + FRAME_ROWS - 1) - t) / 2);
        const leftColumn = left + Math.floor((layout.x(1) - left - t) / 2);
        const rightColumn = layout.x(last) + Math.floor((right - layout.x(last) - t) / 2);
        for (let x = leftColumn; x < rightColumn + t; x++) {
          for (let k = 0; k < t; k++) {
            expect(ink(x, topRow + k), `top ${x} at ${dpr}`).toBe(1);
            expect(ink(x, bottomRow + k), `bottom ${x} at ${dpr}`).toBe(1);
          }
        }
        for (let y = topRow; y < bottomRow + t; y++) {
          for (let k = 0; k < t; k++) {
            expect(ink(leftColumn + k, y), `left ${y} at ${dpr}`).toBe(1);
            expect(ink(rightColumn + k, y), `right ${y} at ${dpr}`).toBe(1);
          }
        }
        // Nothing else was painted: the outline is exactly its two long strokes each way.
        const perimeter = 2 * (rightColumn + t - leftColumn) + 2 * (bottomRow + t - topRow - 2 * t);
        expect(inked).toBe(t * perimeter);
      }
    }
  });

  it("join a double line to the solid cells beside it, which meet with no gap", () => {
    // `╗` reaches the left edge of its cell, where the solid `█` before it ends.
    const left = boxGlyph("╗", 10, 0, 21, 24, 1);
    expect(Math.min(...left.map(([x]) => x))).toBe(10);
    // `╚` and `╔` reach the right edge, `╝` and `╗` the left; `║` and the corners reach the row edges.
    expect(Math.max(...boxGlyph("╔", 10, 0, 21, 24, 1).map(([x, , w]) => x + w))).toBe(21);
    expect(Math.max(...boxGlyph("═", 10, 0, 21, 24, 1).map(([x, , w]) => x + w))).toBe(21);
    expect(Math.max(...boxGlyph("╗", 10, 0, 21, 24, 1).map(([, y, , h]) => y + h))).toBe(24);
    expect(Math.min(...boxGlyph("╝", 10, 0, 21, 24, 1).map(([, y]) => y))).toBe(0);
  });
});

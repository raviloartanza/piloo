import { snap, stroke } from "./device-pixels";
import { FRAME_NARROW, FRAME_WIDE, barCells } from "./boot-timeline";

// Where everything of the Terminal Boot Loader's panel sits: a grid of whole-pixel character cells
// (`DESIGN.md`, Typography, Terminal), and the geometry of the box-drawing characters on it. The
// Latin subset of the face has no box-drawing or block characters, so the frame, the banner, and
// the progress bar are drawn as rectangles on that grid: neighbours share each grid line, so
// they meet with no seam at any display scaling.

/** Departure Mono's advance and cap height, as shares of its font size. */
export const ADVANCE = 0.64;
export const CAP_HEIGHT = 0.73;
/** A row is this many cells tall, rounded to a whole CSS pixel. */
const ROW_HEIGHT = 2.2;

/** The panel's rows, from the top of its body. */
export const ROW = { prompt: 0, answer: 1, secondPrompt: 3, frame: 4, loading: 17, ready: 19 } as const;
export const ROW_COUNT = 20;

const MIN_CELL = 5;
const WIDE = { columns: FRAME_WIDE, padX: 24, margin: 24, maxCell: 11, logo: 16 };
const NARROW = { columns: FRAME_NARROW, padX: 14, margin: 14, maxCell: 10, logo: 14 };
/** The wide frame is used while its cell is at least this wide; below it the narrower frame is. */
const WIDE_MIN_CELL = 8;

type Shape = typeof WIDE;

export type Layout = {
  dpr: number;
  narrow: boolean;
  /** The frame's width in cells, and the cells of the loading line's bar. */
  columns: number;
  cells: number;
  /** CSS pixels: a cell's width, a row's height, the font size, the side padding, the logo and the title bar. */
  cw: number;
  lh: number;
  fs: number;
  padX: number;
  logo: number;
  bar: number;
  /** Device pixels: the canvas, and where it sits on the screen (its centre is the screen's). */
  width: number;
  height: number;
  left: number;
  top: number;
  /** A column's left edge and a row's top edge, in device pixels from the canvas's corner. */
  x(column: number): number;
  y(row: number): number;
  /** A row's text baseline, in device pixels. */
  baseline(row: number): number;
};

/** The space above the first row, and below the last, which is deeper: the launch line's underline sits low in its row. */
const padTop = (lh: number) => Math.round(lh / 2);
const padBottom = (lh: number) => Math.round(lh * 0.75);

function build(shape: Shape, cw: number, screen: { width: number; height: number }, dpr: number): Layout {
  const lh = Math.round(ROW_HEIGHT * cw);
  const padY = padTop(lh);
  const bar = shape.logo + 16;
  const fs = cw / ADVANCE;
  const cssWidth = shape.columns * cw + 2 * shape.padX;
  const cssHeight = bar + padY + ROW_COUNT * lh + padBottom(lh);
  const screenWidth = snap(screen.width, dpr);
  const screenHeight = snap(screen.height, dpr);
  // The same parity as the screen, so the panel's centre is the screen's centre to the pixel.
  let width = snap(cssWidth, dpr);
  width += Math.abs(screenWidth - width) % 2;
  let height = snap(cssHeight, dpr);
  height += Math.abs(screenHeight - height) % 2;
  const body = bar + padY;
  return {
    dpr,
    narrow: shape === NARROW,
    columns: shape.columns,
    cells: barCells(shape.columns),
    cw,
    lh,
    fs,
    padX: shape.padX,
    logo: shape.logo,
    bar,
    width,
    height,
    left: (screenWidth - width) / 2,
    top: (screenHeight - height) / 2,
    x: (column) => snap(shape.padX + column * cw, dpr),
    y: (row) => snap(body + row * lh, dpr),
    baseline: (row) => snap(body + row * lh + (lh + CAP_HEIGHT * fs) / 2, dpr),
  };
}

/** The largest whole-pixel cell at which the frame fits the screen, in width and in height. */
function fitCell(shape: Shape, screen: { width: number; height: number }) {
  for (let cw = shape.maxCell; cw >= MIN_CELL; cw--) {
    const lh = Math.round(ROW_HEIGHT * cw);
    const width = shape.columns * cw + 2 * shape.padX;
    const height = shape.logo + 16 + padTop(lh) + padBottom(lh) + ROW_COUNT * lh;
    if (width <= screen.width - 2 * shape.margin && height <= screen.height - 2 * shape.margin) return cw;
  }
  return MIN_CELL;
}

/** The panel for a screen of `width` by `height` CSS pixels at `dpr` device pixels to a CSS pixel. */
export function layoutFor(width: number, height: number, dpr: number): Layout {
  const screen = { width, height };
  const wide = fitCell(WIDE, screen);
  if (wide >= WIDE_MIN_CELL) return build(WIDE, wide, screen, dpr);
  return build(NARROW, fitCell(NARROW, screen), screen, dpr);
}

/** One rectangle in device pixels: left, top, width, height. */
export type Rect = readonly [x: number, y: number, width: number, height: number];
const rect = (x0: number, y0: number, x1: number, y1: number): Rect => [x0, y0, x1 - x0, y1 - y0];

/** The stroke of a light line, and of the double lines of the banner's shadow, in CSS pixels. */
export const LINE_WIDTH = 1;

/**
 * The rectangles that draw one box-drawing character in the cell from (`x0`, `y0`) to (`x1`, `y1`),
 * in device pixels, with strokes `t` thick. A light line runs through the middle of the cell; a
 * double line is two strokes with a gap of one stroke between them. They never overlap, so a
 * character drawn translucent shows no darker joint. Anything else gives none.
 */
export function boxGlyph(char: string, x0: number, y0: number, x1: number, y1: number, t: number): Rect[] {
  const vx = x0 + Math.floor((x1 - x0 - t) / 2);
  const hy = y0 + Math.floor((y1 - y0 - t) / 2);
  const dx = x0 + Math.floor((x1 - x0 - 3 * t) / 2);
  const dy = y0 + Math.floor((y1 - y0 - 3 * t) / 2);
  switch (char) {
    case "─":
      return [rect(x0, hy, x1, hy + t)];
    case "│":
      return [rect(vx, y0, vx + t, y1)];
    case "┌":
      return [rect(vx, hy, x1, hy + t), rect(vx, hy + t, vx + t, y1)];
    case "┐":
      return [rect(x0, hy, vx + t, hy + t), rect(vx, hy + t, vx + t, y1)];
    case "└":
      return [rect(vx, hy, x1, hy + t), rect(vx, y0, vx + t, hy)];
    case "┘":
      return [rect(x0, hy, vx + t, hy + t), rect(vx, y0, vx + t, hy)];
    case "├":
      return [rect(vx, y0, vx + t, y1), rect(vx + t, hy, x1, hy + t)];
    case "┤":
      return [rect(vx, y0, vx + t, y1), rect(x0, hy, vx, hy + t)];
    case "═":
      return [rect(x0, dy, x1, dy + t), rect(x0, dy + 2 * t, x1, dy + 3 * t)];
    case "║":
      return [rect(dx, y0, dx + t, y1), rect(dx + 2 * t, y0, dx + 3 * t, y1)];
    case "╗":
      return [
        rect(x0, dy, dx + 3 * t, dy + t),
        rect(dx + 2 * t, dy + t, dx + 3 * t, y1),
        rect(x0, dy + 2 * t, dx, dy + 3 * t),
        rect(dx, dy + 2 * t, dx + t, y1),
      ];
    case "╔":
      return [
        rect(dx, dy, x1, dy + t),
        rect(dx, dy + t, dx + t, y1),
        rect(dx + 3 * t, dy + 2 * t, x1, dy + 3 * t),
        rect(dx + 2 * t, dy + 2 * t, dx + 3 * t, y1),
      ];
    case "╝":
      return [
        rect(x0, dy + 2 * t, dx + 3 * t, dy + 3 * t),
        rect(dx + 2 * t, y0, dx + 3 * t, dy + 2 * t),
        rect(x0, dy, dx, dy + t),
        rect(dx, y0, dx + t, dy + t),
      ];
    case "╚":
      return [
        rect(dx, dy + 2 * t, x1, dy + 3 * t),
        rect(dx, y0, dx + t, dy + 2 * t),
        rect(dx + 3 * t, dy, x1, dy + t),
        rect(dx + 2 * t, y0, dx + 3 * t, dy + t),
      ];
    default:
      return [];
  }
}

/** The stroke for the lines of the frame and the shadow at this display scaling. */
export const lineStroke = (dpr: number) => stroke(LINE_WIDTH, dpr);

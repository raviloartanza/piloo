import { gsap } from "gsap";
import { snap, stroke } from "./device-pixels";

// The whole-pixel layout and the small helpers of the loader's film (Motion Logo Loader in
// `DESIGN.md`, Effects). The film is drawn in DEVICE pixels: the canvas is as many pixels as the screen has,
// so the logo's edges sit on whole pixels at any display scaling.

const eases = new Map<string, gsap.EaseFunction>();
/** A GSAP ease by name, as a function of 0 to 1; the film's own curves are looked up once. */
export function ez(name: string) {
  let ease = eases.get(name);
  if (!ease) eases.set(name, (ease = gsap.parseEase(name)));
  return ease;
}

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/** A repeatable number in 0 to 1 for an integer, so the splash and the noise are the same every time. */
export function hash(n: number) {
  let h = Math.imul(n | 0, 374761393) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The 8 by 8 Bayer matrix, its thresholds in 0 to 1: a cell is lit where a value beats its threshold. */
export const BAYER8: number[][] = (() => {
  let matrix = [[0]];
  for (let n = 1; n < 8; n *= 2) {
    const next = Array.from({ length: n * 2 }, () => Array<number>(n * 2));
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = matrix[y][x] * 4;
        next[y][x] = v;
        next[y][x + n] = v + 2;
        next[y + n][x] = v + 3;
        next[y + n][x + n] = v + 1;
      }
    }
    matrix = next;
  }
  return matrix.map((row) => row.map((v) => (v + 0.5) / 64));
})();

/** The canvas never draws at more than this many device pixels to a CSS pixel. */
export const MAX_DPR = 2;

export type Layout = {
  /** The screen in CSS pixels, and the pixel ratio the canvas draws at. */
  W: number;
  H: number;
  dpr: number;
  /** The canvas in device pixels. */
  Wd: number;
  Hd: number;
  /** The logo's cell, and the logo (four cells), in whole device pixels. */
  C: number;
  Ld: number;
  /** Device pixels to a logo unit (the logo is 1600 units wide). */
  k: number;
  /** The logo's top left corner and its centre, on whole device pixels. */
  X0: number;
  Y0: number;
  cx: number;
  cy: number;
  /** The cell in CSS pixels: a multiple of 4, whole at 100, 125, 150, and 200%. */
  cellCss: number;
  /** Under 560 px the editor's type and handles are smaller. */
  narrow: boolean;
  portrait: boolean;
  /** CSS pixels as whole device pixels (the shared helper, `snap`). */
  u: (cssPixels: number) => number;
  /** A one pixel line in whole device pixels. */
  lw: number;
};

/** The logo is half the short side of the screen, 58% in portrait, in cells of a multiple of 4 CSS pixels. */
export function layoutFor(W: number, H: number, ratio: number): Layout {
  const dpr = Math.min(ratio || 1, MAX_DPR);
  const Wd = snap(W, dpr);
  const Hd = snap(H, dpr);
  const share = W < H ? 0.58 : 0.5;
  const cellCss = 4 * Math.max(8, Math.round((Math.min(W, H) * share) / 16));
  const C = snap(cellCss, dpr);
  const Ld = 4 * C;
  const X0 = Math.round((Wd - Ld) / 2);
  const Y0 = Math.round((Hd - Ld) / 2);
  return {
    W,
    H,
    dpr,
    Wd,
    Hd,
    C,
    Ld,
    k: C / 400,
    X0,
    Y0,
    cx: X0 + Ld / 2,
    cy: Y0 + Ld / 2,
    cellCss,
    narrow: W < 560,
    portrait: W < H,
    u: (cssPixels) => snap(cssPixels, dpr),
    lw: stroke(1, dpr),
  };
}

/** The dither's cell in device pixels: 4 CSS pixels, at least 2. */
export const ditherCell = (layout: Layout) => Math.max(2, layout.u(4));

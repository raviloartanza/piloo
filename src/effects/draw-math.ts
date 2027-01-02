import { gsap } from "gsap";

// The small helpers the canvas effects share: a GSAP ease as a function, clamp and lerp, and the
// Bayer matrix of every dithered surface (1-Bit Dithering in `DESIGN.md`, Effects).

const eases = new Map<string, gsap.EaseFunction>();
/** A GSAP ease by name, as a function of 0 to 1; each is looked up once. */
export function ez(name: string) {
  let ease = eases.get(name);
  if (!ease) eases.set(name, (ease = gsap.parseEase(name)));
  return ease;
}

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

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

/** The smoothstep of 0 to 1: at rest at both ends. */
export const smooth = (x: number) => {
  const s = clamp(x, 0, 1);
  return s * s * (3 - 2 * s);
};

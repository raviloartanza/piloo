// The shared helper that puts edges on device pixels (`CLAUDE.md`, Code conventions): at display
// scaling of 125% or 150% a whole CSS pixel is not a whole device pixel, so two neighbours that
// each round their own edge can leave a hairline between them. Every edge comes from one grid line,
// rounded once, and both neighbours use it.

/** A position in CSS pixels, as device pixels on the whole-pixel grid. */
export const snap = (cssPixels: number, dpr: number) => Math.round(cssPixels * dpr);

/** A stroke of `cssPixels` in whole device pixels, at least one. */
export const stroke = (cssPixels: number, dpr: number) => Math.max(1, Math.round(cssPixels * dpr));

/**
 * The edges, in device pixels, of `count` cells that share `size` CSS pixels: `count + 1` whole
 * numbers from 0 to the whole length, so neighbours share an edge and no two cells differ by more
 * than one device pixel.
 */
export function gridEdges(count: number, size: number, dpr: number) {
  return Array.from({ length: count + 1 }, (_, at) => snap((at * size) / count, dpr));
}

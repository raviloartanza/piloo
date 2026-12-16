import { snap } from "./device-pixels";

// The geometry of the Sliding Highlight's block (`TOOLKIT.md`): where its edges go, from the boxes
// the browser laid the text out in. It reads no page, so a unit test can hold every case.

/** CSS pixels of room between the block's side and the item's text (`DESIGN.md`, Effects). */
export const ROOM = 10;
/** CSS pixels the block is tall (`DESIGN.md`, Effects). */
export const BLOCK_HEIGHT = 23;

/** Two edges, in CSS pixels from the same origin. */
export type Edges = { left: number; right: number };

/** A length in CSS pixels, moved onto the device grid (`device-pixels.ts`). */
const onGrid = (cssPixels: number, dpr: number) => snap(cssPixels, dpr) / dpr;

/**
 * The block's edges for an item whose text runs from `text.left` to `text.right`: the room each
 * side, each edge rounded once onto the device grid, so the block has no blurred edge and the two
 * sides' room differs by half a device pixel at most.
 */
export function blockEdges(text: Edges, dpr: number): Edges {
  return { left: onGrid(text.left - ROOM, dpr), right: onGrid(text.right + ROOM, dpr) };
}

/**
 * A measurement as the browser lays it out: in 64ths of a pixel. A rectangle read through a
 * transform that is moving (the header's items drop in as the page opens) carries rounding noise
 * of a millionth of a pixel, which decides which way a position exactly between two device pixels
 * falls, so the same page would be drawn a pixel apart from one load to the next.
 */
export const layoutUnit = (cssPixels: number) => Math.round(cssPixels * 64) / 64;

/**
 * How far to move text whose baseline lies at `baseline` so that the baseline lies on a whole
 * device pixel. A browser puts a baseline that falls between two device pixels on one of them,
 * and which one it picks for a baseline exactly halfway (the header's rows give that at 100%)
 * differs from browser to browser, which would leave the block off the capitals by a pixel in
 * some of them. Moved, the baseline is where every browser paints it.
 */
export function baselineShift(baseline: number, dpr: number) {
  return onGrid(baseline, dpr) - baseline;
}

/**
 * The block's top and height: 23 px tall, rounded to whole device pixels, and centred on the
 * capitals, which stand `capHeight` above `baseline`, so the room above them and below the
 * baseline is the same.
 */
export function blockBox(baseline: number, capHeight: number, dpr: number) {
  const height = onGrid(BLOCK_HEIGHT, dpr);
  return { top: onGrid(baseline - capHeight / 2 - height / 2, dpr), height };
}

/**
 * Which item carries the block, from whether each section's top has passed the line in the middle
 * of the viewport, in page order: the last one that has, or `-1` while none has (the hero in view).
 * A section stays active after its bottom has passed the line, so what follows the last one (the
 * footer) keeps it.
 */
export function activeIndex(passed: readonly boolean[]) {
  return passed.lastIndexOf(true);
}

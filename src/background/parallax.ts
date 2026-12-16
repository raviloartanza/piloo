// Parallax (`TOOLKIT.md`) of the background's two layers: each shifts with the scroll and with the
// pointer by an amount that grows with its nearness, so the far layer moves least. The middle
// layer's offset is snapped to whole device pixels, so its glyphs stay sharp while they move (the
// far layer's noise field is sampled once per cell, so it needs no snap). The pattern moves with the
// pointer and, once scrolled, up at a fraction of the page's speed.

export type Layer = "far" | "mid";

/** CSS pixels of shift per scrolled pixel, and CSS pixels of shift with the pointer at the window's edge. */
export const DEPTH: Record<Layer, { scroll: number; pointer: number }> = {
  far: { scroll: 0.05, pointer: 5 },
  mid: { scroll: 0.14, pointer: 14 },
};

/** The pointer's place in the window, each axis from -1 to 1. */
export type Pointer = { x: number; y: number };

/** Where a layer's pattern is sampled from, in CSS pixels, away from where it is drawn. */
export function shift(layer: Layer, scroll: number, pointer: Pointer) {
  const { scroll: byScroll, pointer: byPointer } = DEPTH[layer];
  // `+ 0` turns -0 into 0.
  return { x: -pointer.x * byPointer + 0, y: scroll * byScroll - pointer.y * byPointer + 0 };
}

/** The same shift in whole device pixels, `-0` made `0`. */
export function shiftInDevicePixels(layer: Layer, scroll: number, pointer: Pointer, dpr: number) {
  const { x, y } = shift(layer, scroll, pointer);
  return { x: Math.round(x * dpr) + 0, y: Math.round(y * dpr) + 0 };
}

/** One step of an ease toward `target`, scaled by the frame's time so it feels the same at any frame rate. */
export const damp = (value: number, target: number, rate: number, seconds: number) =>
  value + (target - value) * (1 - Math.exp(-rate * seconds));

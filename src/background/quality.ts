// What the device can afford (DESIGN.md, Effects, the background row: "Phone: when the performance
// budget needs it, fewer particles (never below 330) and a canvas pixel ratio of at most 1.5").

import { PARTICLES } from "./settings";

/** The canvas never draws at more than this pixel ratio. */
export const MAX_PIXEL_RATIO = 2;
/** Below 768 px, the phone's layout (`STACK.md`, Quality bar): the cap that its fill-rate budget needs. */
export const PHONE_PIXEL_RATIO = 1.5;
const PHONE_BELOW = 768;

export type Budget = { particles: number; pixelRatio: number };

/** The particle count and the canvas pixel ratio for a viewport `width` (CSS px) and the screen's `dpr`. */
export function budget(width: number, dpr: number): Budget {
  const cap = width < PHONE_BELOW ? PHONE_PIXEL_RATIO : MAX_PIXEL_RATIO;
  return { particles: PARTICLES, pixelRatio: Math.min(dpr, cap) };
}

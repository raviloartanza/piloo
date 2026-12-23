// Ring Carousel 3D (DESIGN.md, Effects): what a mouse drag does when it is let go. A critically damped
// spring carries the scroller from where it was released to the nearest slot, so the ring never
// rests between two. Pure, so a unit test steps it by hand.

/** Seconds of the release velocity the ring is thrown on: it lands where it would be this much later. */
const THROW = 0.22;
const STIFFNESS = 190;
const DAMPING = 2 * Math.sqrt(STIFFNESS);
/** A frame longer than this is taken as this long, so a hiccup cannot throw the ring. */
const LONGEST_FRAME = 0.05;
const SETTLED_DISTANCE = 0.4;
const SETTLED_SPEED = 6;

export type Glide = {
  /** The scroller's `scrollLeft`, in pixels. */
  x: number;
  /** Its speed, in pixels a second. */
  v: number;
  /** The `scrollLeft` of the slot it is heading for. */
  target: number;
};

/** A glide from `x`, let go at `v` pixels a second, to the slot nearest to where that throw would land. */
export function startGlide(x: number, v: number, step: number, total: number): Glide {
  const slot = Math.min(Math.max(Math.round((x + v * THROW) / step), 0), total - 1);
  return { x, v, target: slot * step };
}

/** Moves the glide on by `dt` seconds. Returns whether it is still going; once it has ended it sits on its target. */
export function advanceGlide(glide: Glide, dt: number) {
  // Two sub-steps keep the integration stable at a low frame rate.
  const h = Math.min(dt, LONGEST_FRAME) / 2;
  for (let i = 0; i < 2; i++) {
    glide.v += (-STIFFNESS * (glide.x - glide.target) - DAMPING * glide.v) * h;
    glide.x += glide.v * h;
  }
  if (Math.abs(glide.x - glide.target) < SETTLED_DISTANCE && Math.abs(glide.v) < SETTLED_SPEED) {
    glide.x = glide.target;
    glide.v = 0;
    return false;
  }
  return true;
}

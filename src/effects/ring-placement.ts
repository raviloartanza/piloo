// Ring Carousel 3D (DESIGN.md, Effects): where each slot stands. The ten slots stand on one circle about a
// vertical axis, seen from the front by a level camera; the front slot is the nearest point of the
// ring. These are pure functions of a slot's signed distance from the front, in slots, so a unit
// test holds every case; `ring-carousel-3d.ts` writes the results to the page.

/** Sizes are in card widths, as `DESIGN.md` (Effects, Ring Carousel 3D) gives them. */
export const RADIUS = 2.0;
/** The ring stands this far behind the screen plane; the front slot comes forward out of it onto the plane. */
export const BEHIND = 0.35;
/** The camera's distance in front of the front slot, as the CSS `perspective`. */
export const PERSPECTIVE = 2.8;
/** The dark veil over a slot that is not at the front: this strong at the first neighbour, easing to FAR_VEIL. */
export const FIRST_VEIL = 0.4;
export const FAR_VEIL = 0.34;
/** The veil of the first neighbour in the plain row, which motion off leaves. */
export const ROW_VEIL = 0.46;

export const mod = (value: number, size: number) => ((value % size) + size) % size;

/** A signed distance on a ring of `n` slots, in -n/2 to n/2: how the ring loops. */
export const wrapDistance = (distance: number, n: number) => distance - n * Math.round(distance / n);

/** One slot of scroll is the distance the front slot's centre would travel on the circle, in whole pixels. */
export const slotStep = (cardWidth: number, n: number) => Math.round((RADIUS * cardWidth * 2 * Math.PI) / n);

/** The veil's opacity at `distance` slots from the front. */
export function veilAt(distance: number) {
  const k = Math.abs(distance);
  return k <= 1 ? FIRST_VEIL * k : FIRST_VEIL + (FAR_VEIL - FIRST_VEIL) * (1 - Math.exp(-(k - 1) * 1.1));
}

export type Placement = {
  /** The slot's CSS `transform`: `none` at the front. */
  transform: string;
  /** The veil's opacity, 0 to 1. */
  veil: number;
  /** Stacking order: the nearer to the camera, the higher. */
  z: number;
};

/**
 * A slot on the circle, `distance` slots from the front (positive to the right): it is carried out
 * to the ring's radius, turned about the axis by its angle, and brought back. The far half is turned
 * half a turn about its own axis, so it reads the right way round and is not mirrored.
 */
export function placeInRing(distance: number, cardWidth: number, n: number): Placement & { back: boolean } {
  const angle = (distance * 360) / n;
  const radius = Math.round(RADIUS * cardWidth);
  const back = Math.abs(angle) > 90;
  const reach = Math.min(Math.abs(distance), 1);
  const pop = Math.round(BEHIND * cardWidth * reach * reach * (3 - 2 * reach));
  return {
    transform:
      distance === 0
        ? "none"
        : `translateZ(${-radius - pop}px) rotateY(${angle.toFixed(3)}deg) translateZ(${radius}px)${back ? " rotateY(180deg)" : ""}`,
    veil: veilAt(distance),
    z: 100 + Math.round(Math.cos((angle * Math.PI) / 180) * 60),
    back,
  };
}

/** A slot in the plain row, one card plus the gap (`step`) apart, with no depth: the ring with motion off. */
export function placeInRow(distance: number, step: number): Placement & { hidden: boolean } {
  return {
    transform: distance === 0 ? "none" : `translateX(${Math.round(distance * step)}px)`,
    veil: ROW_VEIL * Math.min(Math.abs(distance), 1),
    z: 100 - Math.round(Math.abs(distance) * 10),
    hidden: Math.abs(distance) > 2,
  };
}

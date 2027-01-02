import { clamp, lerp, smooth } from "./draw-math";
import { LOGO, type Layout, type Point, type Poly } from "./loader-film";

// Logo Dive (`DESIGN.md`, Effects): the camera goes through the hole in the finished logo into the
// page. This is its geometry, a pure function of its time, of the window, and of the film's push
// when it began; `loader-canvas.ts` draws it. Behind the White face stand three layers of red with
// the same hole, each further away, and the page is what is left inside the deepest one.

/** Seconds: the whole dive, and the camera drawing back before it goes in. */
export const DIVE_LENGTH = 1;
export const DRAW_BACK = 0.15;
const DRAWN = 0.94;

/** The hole in the logo, in cells: its centre. It is two cells wide and one high. */
const HOLE: Point = [2, 1.5];
/**
 * How much smaller each layer's hole is than the one in front, as a difference of natural logarithms.
 * It opens a little while the camera draws back, and much more as the camera comes close, as the
 * depth between things does: the tunnel deepens around the camera.
 */
const LAYER_STEP = 0.28;
const stepAt = (u: number) => LAYER_STEP * (0.15 * smooth(u / 0.25) + 0.85 * smooth((u - 0.2) / 0.7));

export type DiveStart = {
  /** The film's push when the dive began, and how fast it grew, a second. */
  push: number;
  rate: number;
};

/**
 * The share of the way in, 0 to 1, over the share of the time, 0 to 1: it picks up speed over the
 * first `RAMP`, holds it, and gains more after `RISE`. The way is the logarithm of the scale, so a
 * held speed reads as a constant flight.
 */
const RAMP = 0.12;
const RISE = 0.62;
const GAIN = 1;
const covered = (x: number) => {
  const ramp = x < RAMP ? RAMP * ((x / RAMP) ** 3 - (x / RAMP) ** 4 / 2) : RAMP / 2 + (x - RAMP);
  const rise = x > RISE ? ((GAIN * (1 - RISE)) / 3) * ((x - RISE) / (1 - RISE)) ** 3 : 0;
  return ramp + rise;
};
const way = (x: number) => covered(clamp(x, 0, 1)) / covered(1);

/** The scale at which the hole, at the window's centre, passes every edge. */
const cover = ({ Wd, Hd, C }: Layout) => Math.max((Wd + 2) / (2 * C), (Hd + 2) / C);

/** The face's scale at the end: the deepest layer's hole has passed every edge too, with a little over. */
const furthest = (layout: Layout) => cover(layout) * Math.exp(3 * LAYER_STEP) * 1.03;

/** The face's scale, in logo cells of `layout`, `u` seconds into the dive. */
function scaleAt(layout: Layout, u: number, { push, rate }: DiveStart) {
  const from = Math.log(push);
  const back = Math.log(push * DRAWN);
  if (u < DRAW_BACK) {
    const s = u / DRAW_BACK;
    const speed = rate / push;
    return Math.exp(from * (2 * s ** 3 - 3 * s * s + 1) + speed * DRAW_BACK * (s ** 3 - 2 * s * s + s) + back * (-2 * s ** 3 + 3 * s * s));
  }
  const in_ = way((u - DRAW_BACK) / (DIVE_LENGTH - DRAW_BACK));
  return Math.exp(lerp(back, Math.log(furthest(layout)), in_));
}

export type Dive = {
  /** The face's scale. */
  scale: number;
  /** The hole's centre, in device pixels. */
  centre: Point;
  /** Half the width of each hole, front to back, in device pixels; each is half as high. */
  holes: [number, number, number, number];
  /** How far the hole has cleared from Black to the page, 0 to 1. */
  clear: number;
  /** How far the White has fallen into shadow, 0 to 1. */
  shade: number;
};

/** How dark the shape at `scale` is: the nearer the camera, the less light. */
export const shadow = (scale: number, from: number, to: number) => smooth(Math.log(scale / from) / Math.log(to / from));

export function diveAt(layout: Layout, u: number, start: DiveStart): Dive {
  const scale = scaleAt(layout, u, start);
  const step = stepAt(u);
  const half = layout.C * scale;
  // The centre goes from the hole's place in the logo to the window's centre.
  const over = smooth((u - 0.08) / 0.66);
  const below = (HOLE[1] - 2) * layout.C * start.push;
  return {
    scale,
    centre: [layout.cx, layout.cy + below * (1 - over)],
    holes: [half, half * Math.exp(-step), half * Math.exp(-2 * step), half * Math.exp(-3 * step)],
    clear: smooth(u / DRAW_BACK),
    shade: shadow(scale, 1.7, 5),
  };
}

/** The finished logo as the camera sees it `u` seconds into the dive: its polygons in device pixels. */
export function faceAt(layout: Layout, u: number, start: DiveStart): Poly[] {
  const { scale, centre } = diveAt(layout, u, start);
  const size = layout.C * scale;
  return LOGO.map((poly) => poly.map(([x, y]) => [centre[0] + (x - HOLE[0]) * size, centre[1] + (y - HOLE[1]) * size]));
}

/** The page opens, and the hero starts, when the face's hole holds about half of the window. */
export function openAt(layout: Layout) {
  const window_ = layout.Wd * layout.Hd;
  for (let u = 0.45; u < 0.8; u += 0.005) {
    const half = diveAt(layout, u, { push: 1, rate: 0 }).holes[0];
    if (Math.min(2 * half, layout.Wd) * Math.min(half, layout.Hd) >= 0.4 * window_) return u;
  }
  return 0.8;
}

// The Dynamic Island's model (`DESIGN.md`, Effects): the springs that give the island its size, and
// every size, position, and opacity as a function of them. It reads no page, so a unit test steps it
// by hand. Because the state is the spring and not a tween, a reversal in the middle of a morph
// continues with its velocity.
import { evenLength, onGrid } from "./device-pixels";

/** Sizes in CSS pixels, from `DESIGN.md` (Layout and Spacing, Effects). */
export const MINI_HEIGHT = 44;
export const FULL_WIDTH = 640;
export const FULL_HEIGHT = 56;
/** The tablet and the phone: one row, always full. */
export const TOUCH_HEIGHT = 56;
export const TOP = 12;
export const TOP_TOUCH = 8;
/** A live activity on a laptop is this tall; on touch it adds a line of this height under the full island. */
export const LIVE_HEIGHT = 48;
export const LIVE_EXTRA = 28;
/** The side of the seed cell the droplet squares up into and the island grows out of. */
export const SEED = 18;

/** Seconds: the pointer's intent before the island opens, and the wait before it shuts. */
export const HOVER_IN = 0.1;
export const HOVER_OUT = 0.3;
/** Seconds a live activity stays, and the longest an activity that arrived while the island was open waits for it to shut. */
export const LIVE_DURATION = 1.6;
export const LIVE_WAIT = 8;

/**
 * Stiffness and damping of the springs. The width's damping ratio is 0.73 (the live activity's width
 * has the same), the height's 0.6, the entrance's 0.67.
 */
export const WIDTH_SPRING = { stiffness: 270, damping: 24 } as const;
export const HEIGHT_SPRING = { stiffness: 330, damping: 22 } as const;
export const ENTRANCE_SPRING = { stiffness: 200, damping: 19 } as const;

/** The integrator's steps a second, and the longest frame it will take whole (seconds). */
const STEPS_PER_SECOND = 240;
export const MAX_FRAME = 0.05;
/** The time constant of the plain ease that stands in for a spring with motion off: about 0.12 s. */
const EASE_TIME = 0.03;

export type Spring = { x: number; v: number; target: number; stiffness: number; damping: number };

export const createSpring = ({ stiffness, damping }: { stiffness: number; damping: number }, at = 0): Spring => ({
  x: at,
  v: 0,
  target: at,
  stiffness,
  damping,
});

/** One frame of `dt` seconds, in fixed sub-steps so a slow frame gives the same curve as a fast one. */
export function stepSpring(spring: Spring, dt: number) {
  const steps = Math.max(1, Math.ceil(dt * STEPS_PER_SECOND));
  const h = dt / steps;
  for (let step = 0; step < steps; step++) {
    spring.v += (-spring.stiffness * (spring.x - spring.target) - spring.damping * spring.v) * h;
    spring.x += spring.v * h;
  }
}

/** Motion off: no spring, a plain ease of about 0.12 s. */
export function stepEase(spring: Spring, dt: number) {
  spring.x += (spring.target - spring.x) * (1 - Math.exp(-dt / EASE_TIME));
  spring.v = 0;
}

export const atRest = (spring: Spring) => Math.abs(spring.x - spring.target) < 5e-4 && Math.abs(spring.v) < 5e-3;

/** Puts a spring on its target at once. */
export function settle(spring: Spring) {
  spring.x = spring.target;
  spring.v = 0;
}

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** A smoothstep from 0 at `from` to 1 at `to`: the window in which a part of the island comes or goes. */
export function windowed(value: number, from: number, to: number) {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}

export type Metrics = {
  /** A tablet, a phone, or a coarse pointer: the island is always full. */
  touch: boolean;
  /** The mini island's width, measured from its text. */
  miniWidth: number;
  /** The island's width on a touch layout. */
  touchWidth: number;
  /** The width and height of a laptop's island while it shows a live activity (the mini island's own, with motion off). */
  liveWidth: number;
  liveHeight: number;
  dpr: number;
};

/**
 * The springs' positions, which every size and every part of the island is a function of: `width`
 * and `height` (0 mini, 1 full), `live` and `liveHeight` (0 none, 1 a live activity), `entrance` and
 * `entranceHeight` (0 the seed cell, 1 arrived). With motion off the caller passes each spring's
 * target, so the size swaps at once. A position left out is at rest: mini, no activity, arrived.
 */
export type Positions = {
  width: number;
  height: number;
  live: number;
  liveHeight: number;
  entrance: number;
  entranceHeight: number;
};

const AT_REST: Positions = { width: 0, height: 0, live: 0, liveHeight: 0, entrance: 1, entranceHeight: 1 };
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

export type Box = { width: number; height: number; top: number };

/**
 * The island's box. On a laptop its size is the mini island's, plus the opening and the live
 * activity, each on its own spring; on touch it is the full island plus the live line. The
 * entrance carries it from the seed cell to that size, centred on where it will rest.
 */
export function islandBox(positions: Partial<Positions>, { touch, miniWidth, touchWidth, liveWidth, liveHeight, dpr }: Metrics): Box {
  const p = { ...AT_REST, ...positions };
  const naturalWidth = touch
    ? touchWidth
    : miniWidth + p.width * (FULL_WIDTH - miniWidth) + p.live * (liveWidth - miniWidth);
  const naturalHeight = touch
    ? TOUCH_HEIGHT + p.liveHeight * LIVE_EXTRA
    : MINI_HEIGHT + p.height * (FULL_HEIGHT - MINI_HEIGHT) + p.liveHeight * (liveHeight - MINI_HEIGHT);
  // The seed is the smallest the island gets, on whole device pixels like every size it has.
  const seed = evenLength(SEED, dpr);
  const boxHeight = Math.max(seed, evenLength(lerp(seed, naturalHeight, p.entranceHeight), dpr));
  return {
    width: Math.max(seed, evenLength(lerp(seed, naturalWidth, p.entrance), dpr)),
    height: boxHeight,
    top: onGrid((touch ? TOP_TOUCH : TOP) + (naturalHeight - boxHeight) / 2, dpr),
  };
}

export type Look = { opacity: number; x: number; y: number };

export type Looks = {
  brand: Look;
  wordmark: Look;
  mini: Look;
  clock: Look;
  stage: Look;
  tools: Look;
  live: Look;
};

const still: Look = { opacity: 1, x: 0, y: 0 };

/**
 * Where each part of the island is. The parts come and go in windows of the springs (`width`, the
 * opening; `live`, the activity; `entrance`), so they stagger by themselves, and in reverse on the
 * way back. `shift` is how far the clock moves left to make room for the switch. Text is never scaled.
 */
export function looks(positions: Partial<Pick<Positions, "width" | "live" | "entrance">>, touch: boolean, shift: number): Looks {
  const { width: open, live: lived, entrance } = { ...AT_REST, ...positions };
  // Every part is shown by the entrance, once the island has grown most of the way out of its seed.
  const arrived = windowed(entrance, 0.72, 0.97);
  const activity = windowed(lived, 0.3, 0.8);
  if (touch) {
    const brand = { opacity: arrived, x: 0, y: 0 };
    return { brand, wordmark: still, mini: still, clock: brand, stage: brand, tools: brand, live: { opacity: arrived * activity, x: 0, y: 3 * (1 - activity) } };
  }
  const wordmark = windowed(open, 0.12, 0.45);
  const away = windowed(open, 0, 0.3);
  const stage = windowed(open, 0.8, 1);
  const tools = windowed(open, 0.76, 1);
  return {
    brand: { opacity: arrived, x: 0, y: 0 },
    wordmark: { opacity: wordmark, x: -6 * (1 - wordmark), y: 0 },
    mini: { opacity: arrived * (1 - away) * (1 - windowed(lived, 0, 0.35)), x: 0, y: -4 * away },
    clock: { opacity: arrived * (1 - windowed(lived, 0, 0.4)), x: -windowed(open, 0.1, 0.55) * shift, y: 0 },
    stage: { opacity: arrived * stage, x: 0, y: 6 * (1 - stage) },
    tools: { opacity: arrived * tools, x: 8 * (1 - tools), y: 0 },
    live: { opacity: arrived * activity * (1 - away), x: 0, y: 4 * (1 - activity) },
  };
}

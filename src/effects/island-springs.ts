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

/** Seconds: the pointer's intent before the island opens, and the wait before it shuts. */
export const HOVER_IN = 0.1;
export const HOVER_OUT = 0.3;

/** Stiffness and damping of the springs. The width's damping ratio is 0.73, the height's 0.6. */
export const WIDTH_SPRING = { stiffness: 270, damping: 24 } as const;
export const HEIGHT_SPRING = { stiffness: 330, damping: 22 } as const;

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
  dpr: number;
};

export type Box = { width: number; height: number; top: number };

/**
 * The island's box. `width` and `height` are the two springs: `0` is mini, `1` is full. With motion
 * off the caller passes springs whose `x` is their target, so the size swaps at once.
 */
export function islandBox(width: number, height: number, { touch, miniWidth, touchWidth, dpr }: Metrics): Box {
  const naturalWidth = touch ? touchWidth : miniWidth + width * (FULL_WIDTH - miniWidth);
  const naturalHeight = touch ? TOUCH_HEIGHT : MINI_HEIGHT + height * (FULL_HEIGHT - MINI_HEIGHT);
  const boxHeight = evenLength(naturalHeight, dpr);
  return {
    width: evenLength(naturalWidth, dpr),
    height: boxHeight,
    top: onGrid((touch ? TOP_TOUCH : TOP) + (naturalHeight - boxHeight) / 2, dpr),
  };
}

export type Look = { opacity: number; x: number; y: number };

export type Looks = {
  wordmark: Look;
  mini: Look;
  clock: Look;
  stage: Look;
  tools: Look;
};

const still: Look = { opacity: 1, x: 0, y: 0 };

/**
 * Where each part of the island is while `open` (0 mini, 1 full, the width spring) is on its way.
 * The parts come and go in windows of it, so they stagger by themselves, and in reverse on the way
 * back. `shift` is how far the clock moves left to make room for the switch. Text is never scaled.
 */
export function looks(open: number, touch: boolean, shift: number): Looks {
  if (touch) return { wordmark: still, mini: still, clock: still, stage: still, tools: still };
  const wordmark = windowed(open, 0.12, 0.45);
  const away = windowed(open, 0, 0.3);
  const stage = windowed(open, 0.8, 1);
  const tools = windowed(open, 0.76, 1);
  return {
    wordmark: { opacity: wordmark, x: -6 * (1 - wordmark), y: 0 },
    mini: { opacity: 1 - away, x: 0, y: -4 * away },
    clock: { opacity: 1, x: -windowed(open, 0.1, 0.55) * shift, y: 0 },
    stage: { opacity: stage, x: 0, y: 6 * (1 - stage) },
    tools: { opacity: tools, x: 8 * (1 - tools), y: 0 },
  };
}

// The Dynamic Island's model (`DESIGN.md`, Effects): the springs that give the island its size, and
// every size, position, and opacity as a function of them. It reads no page, so a unit test steps it
// by hand. Because the state is the spring and not a tween, a reversal in the middle of a morph
// continues with its velocity.
import { evenLength, onGrid } from "./device-pixels";

/**
 * What the island's sizes depend on in this window (`DESIGN.md`, Layout and Spacing). Every window
 * rests the island as the mini island and opens it from there, by a hover or a tap (the script's
 * business, `dynamic-island.ts`): what the springs and the sizes below care about is only how the
 * window is laid out.
 */
export type Layout = {
  /** 1024 px and wider with no coarse pointer: 12 px from the top and 640 px wide once open. Any other window has the touch layout: 8 px from the top, the window's width less 16 px (640 px at most). */
  laptop: boolean;
  /** The open island keeps the clock, which moves left of the switch (from 900 px wide); below it the clock goes as the island opens. */
  keepsClock: boolean;
};

/** Sizes in CSS pixels, from `DESIGN.md` (Layout and Spacing, Effects). */
export const MINI_HEIGHT = 44;
export const FULL_WIDTH = 640;
export const FULL_HEIGHT = 56;
export const TOP = 12;
export const TOP_TOUCH = 8;
/** The side of the seed cell the droplet squares up into and the island grows out of. */
export const SEED = 18;

/**
 * What opens the island, as the visitor leaves it: a hovering pointer rests on it (`hovered`), the
 * keyboard's focus is inside it (`focused`), or its mini island has been tapped (`opened`).
 */
export type Interaction = { hovered: boolean; focused: boolean; opened: boolean };

export const NOT_OPEN: Interaction = { hovered: false, focused: false, opened: false };

/** Whether the island is the full island: something has opened it. */
export const isFull = ({ hovered, focused, opened }: Interaction) => hovered || focused || opened;

/**
 * Whether a live activity shows in the island now: it takes the place of the mini island, and over
 * the open island it does not show (the navigation is there), and waits (`waitsToShow`).
 */
export const showsLive = (liveOn: boolean, interaction: Interaction) => liveOn && !isFull(interaction);

export type IslandState = "full" | "live" | "mini";

/** The host's `data-state`. */
export const stateOf = (liveOn: boolean, interaction: Interaction): IslandState =>
  showsLive(liveOn, interaction) ? "live" : isFull(interaction) ? "full" : "mini";

/** Whether an activity that arrives now waits for the island to shut (8 s at most). */
export const waitsToShow = isFull;

/** The springs' targets for an island in this state: `open` (0 mini, 1 full), `live` (0 none, 1 an activity). */
export const targetsOf = (liveOn: boolean, interaction: Interaction) => ({
  open: isFull(interaction) ? 1 : 0,
  live: showsLive(liveOn, interaction) ? 1 : 0,
});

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

/**
 * How far the navigation's centre sits from the full island's centre, in pixels (positive to the
 * right): the navigation is centred in the free space between the left group (the logo and the
 * wordmark) and the right group (the clock and the FX switch, or the switch alone), not at the
 * island's own centre. `left` is where the left group ends and `right` where the right group begins,
 * both measured from the inside's left edge; `inside` is the inside's width.
 */
export const navShift = (left: number, right: number, inside: number) => (left + right) / 2 - inside / 2;

/** A smoothstep from 0 at `from` to 1 at `to`: the window in which a part of the island comes or goes. */
export function windowed(value: number, from: number, to: number) {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}

export type Metrics = Pick<Layout, "laptop"> & {
  /** The mini island's width, measured from its text. */
  miniWidth: number;
  /** The full island's width: 640 px on a laptop's layout, the window's less 16 px (at most 640 px) on the touch layout. */
  fullWidth: number;
  /** The width of the island while it shows a live activity (its resting width, with motion off). A live activity changes only the island's length: its height is the one it has. */
  liveWidth: number;
  dpr: number;
};

/**
 * The springs' positions, which every size and every part of the island is a function of: `width`
 * and `height` (0 mini, 1 full), `live` (0 none, 1 a live activity), `entrance` and
 * `entranceHeight` (0 the seed cell, 1 arrived). With motion off the caller passes each spring's
 * target, so the size swaps at once. A position left out is at rest: mini, no activity, arrived.
 */
export type Positions = {
  width: number;
  height: number;
  live: number;
  entrance: number;
  entranceHeight: number;
};

const AT_REST: Positions = { width: 0, height: 0, live: 0, entrance: 1, entranceHeight: 1 };
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

export type Box = { width: number; height: number; top: number };

/**
 * The island's box. Its resting shape is the mini island's, opened toward the full island by the
 * `width` and `height` springs, and a live activity takes its width from there to the activity's
 * own by the `live` spring: only the length changes, never the height. The entrance carries it from
 * the seed cell to that size, centred on where it will rest.
 */
export function islandBox(positions: Partial<Positions>, { laptop, miniWidth, fullWidth, liveWidth, dpr }: Metrics): Box {
  const p = { ...AT_REST, ...positions };
  const baseWidth = miniWidth + p.width * (fullWidth - miniWidth);
  const naturalHeight = MINI_HEIGHT + p.height * (FULL_HEIGHT - MINI_HEIGHT);
  const naturalWidth = baseWidth + p.live * (liveWidth - baseWidth);
  // The seed is the smallest the island gets, on whole device pixels like every size it has.
  const seed = evenLength(SEED, dpr);
  const boxHeight = Math.max(seed, evenLength(lerp(seed, naturalHeight, p.entranceHeight), dpr));
  return {
    width: Math.max(seed, evenLength(lerp(seed, naturalWidth, p.entrance), dpr)),
    height: boxHeight,
    top: onGrid((laptop ? TOP : TOP_TOUCH) + (naturalHeight - boxHeight) / 2, dpr),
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

/**
 * Where each part of the island is. The parts come and go in windows of the springs (`width`, the
 * opening; `live`, the activity; `entrance`), so they stagger by themselves, and in reverse on the
 * way back. `shift` is how far the clock moves left to make room for the switch. Text is never scaled.
 *
 * The island rests as the mini island (its label and the clock) and opens into the full one (the
 * wordmark, the navigation, the switch). Where the full island keeps the clock (`keepsClock`) it moves
 * left of the switch; where it has no room for it, it goes as the island opens.
 */
export function looks(positions: Partial<Pick<Positions, "width" | "live" | "entrance">>, keepsClock: boolean, shift: number): Looks {
  const { width: open, live: lived, entrance } = { ...AT_REST, ...positions };
  // Every part is shown by the entrance, once the island has grown most of the way out of its seed.
  const arrived = windowed(entrance, 0.72, 0.97);
  const activity = windowed(lived, 0.3, 0.8);
  // What an activity replaces goes first.
  const replaced = 1 - windowed(lived, 0, 0.35);
  const clockReplaced = 1 - windowed(lived, 0, 0.4);
  const wordmark = windowed(open, 0.12, 0.45);
  const away = windowed(open, 0, 0.3);
  const stage = windowed(open, 0.8, 1);
  const tools = windowed(open, 0.76, 1);
  // Over the open island an activity is never shown (the navigation is there).
  const clock = keepsClock
    ? { opacity: arrived * clockReplaced, x: -windowed(open, 0.1, 0.55) * shift, y: 0 }
    : { opacity: arrived * (1 - away) * clockReplaced, x: 0, y: 0 };
  return {
    brand: { opacity: arrived, x: 0, y: 0 },
    wordmark: { opacity: wordmark * replaced, x: -6 * (1 - wordmark), y: 0 },
    mini: { opacity: arrived * (1 - away) * replaced, x: 0, y: -4 * away },
    clock,
    stage: { opacity: arrived * stage * replaced, x: 0, y: 6 * (1 - stage) },
    tools: { opacity: arrived * tools * replaced, x: 8 * (1 - tools), y: 0 },
    live: { opacity: arrived * activity * (1 - away), x: 0, y: 4 * (1 - activity) },
  };
}

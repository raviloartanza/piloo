/**
 * The arithmetic of a preview recording (`scripts/record-preview.ts`): how far the page's clock moves between two
 * frames of the film, how the loop is laid out around the page's opening, how the loop's tail fades into its head,
 * the blend of two frames, how evenly a finished video moves, and the page's random numbers. It touches no browser
 * and no file, so a unit test reads it.
 */

/**
 * How many milliseconds the page's clock moves before each of `count` ticks of a page that draws `hz` times a
 * second, so that tick `n` lands on the whole millisecond nearest to `n / hz` seconds after the start. The page's
 * clock counts whole milliseconds, so the interval of 60 ticks a second (16.666... ms) is two steps of 17 and one of 16, over and over;
 * rounding the running total, not each step, keeps the ticks from ever drifting off the grid.
 */
export function clockSteps(hz: number, count: number): number[] {
  if (!Number.isInteger(hz) || hz < 1) throw new Error(`The rate (${hz} a second) must be a positive whole number.`);
  if (!Number.isInteger(count) || count < 0) throw new Error(`The count (${count}) must be a whole number, zero or more.`);
  const steps: number[] = [];
  for (let tick = 0; tick < count; tick++) steps.push(Math.round(((tick + 1) * 1000) / hz) - Math.round((tick * 1000) / hz));
  return steps;
}

/** How many of the page's frames pass between two frames of a video at `fps`; both rates are whole numbers a second. */
export function ticksPerFrame(hz: number, fps: number): number {
  const ratio = hz / fps;
  if (!Number.isInteger(fps) || fps < 1 || !Number.isInteger(ratio)) {
    throw new Error(`A video of ${fps} frames a second does not divide evenly into a page of ${hz}.`);
  }
  return ratio;
}

/** A step this small between two frames is the same picture shown twice (a mean difference per byte). */
const REPEATED_BELOW = 0.05;
/** How many steps on each side a step is read against, and how far from them it may stand, as a share of their median. */
const NEIGHBOURS = 2;
const CHOPPY_SHARE = 0.5;

export type StepStats = {
  count: number;
  median: number;
  largest: number;
  /** Steps under `REPEATED_BELOW`: a frame that is the one before it. */
  repeated: number;
  longestRepeat: number;
  /** Steps that stand out from the median of the two before and the two after: a frame held, then the catch-up. */
  choppy: number;
};

const middle = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length >> 1;
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
};

/**
 * How evenly a video moves, read from the change between each frame and the next (`meanDifference`): a smooth video
 * has no repeated step, and a step that stands out from its neighbours is a frame held and then caught up.
 */
export function stepStats(steps: readonly number[]): StepStats {
  if (steps.length === 0) throw new Error("There is no step to read.");
  let repeated = 0;
  let longestRepeat = 0;
  let run = 0;
  for (const step of steps) {
    run = step < REPEATED_BELOW ? run + 1 : 0;
    if (run > 0) repeated++;
    longestRepeat = Math.max(longestRepeat, run);
  }
  let choppy = 0;
  for (let i = NEIGHBOURS; i < steps.length - NEIGHBOURS; i++) {
    const around = [...steps.slice(i - NEIGHBOURS, i), ...steps.slice(i + 1, i + 1 + NEIGHBOURS)];
    const typical = middle(around);
    if (Math.abs(steps[i] - typical) > CHOPPY_SHARE * typical + REPEATED_BELOW) choppy++;
  }
  return { count: steps.length, median: middle([...steps]), largest: Math.max(...steps), repeated, longestRepeat, choppy };
}

/** One frame of the loop: a raw tick, and the raw tick it fades into while the loop's tail is blended into its head. */
export type LoopFrame = { tick: number; into?: { tick: number; alpha: number } };

/**
 * A loop of `length` frames with no seam, cut from `length + fade` raw ticks. Frame `i` is raw tick `i + fade`;
 * the last `fade` frames fade into the raw ticks `0` to `fade - 1`, by an alpha that reaches 1 on the last frame.
 * That last frame is the raw tick right before the first frame's, so the loop's end runs into its start as two
 * frames of the same take do.
 */
export function loopPlan(length: number, fade: number): LoopFrame[] {
  if (!Number.isInteger(length) || !Number.isInteger(fade) || fade < 1 || fade >= length) {
    throw new Error(`The fade (${fade} frames) must be a whole number from 1 to under the loop's length (${length}).`);
  }
  const plan: LoopFrame[] = [];
  for (let i = 0; i < length; i++) {
    const tail = i - (length - fade);
    plan.push(tail < 0 ? { tick: i + fade } : { tick: i + fade, into: { tick: tail, alpha: (tail + 1) / fade } });
  }
  return plan;
}

/** `(1 - alpha) * a + alpha * b` for every byte, rounded to the nearest. */
export function blend(a: Uint8Array, b: Uint8Array, alpha: number): Uint8Array {
  if (a.length !== b.length) throw new Error(`Frames of different size (${a.length} and ${b.length} bytes).`);
  const mixed = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) mixed[i] = Math.round(a[i] * (1 - alpha) + b[i] * alpha);
  return mixed;
}

/** The mean absolute difference per byte between two frames of the same size: how far apart two pictures are. */
export function meanDifference(a: Uint8Array, b: Uint8Array): number {
  if (a.length !== b.length) throw new Error(`Frames of different size (${a.length} and ${b.length} bytes).`);
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return sum / a.length;
}

/** The film's frames, whole numbers, from the seconds `openingPlan` was given. */
export type OpeningPlan = {
  /** The loop's length. */
  length: number;
  /** The frames at the loop's end that dissolve into the background alone. */
  fade: number;
  /** The frames the film shows the living background alone before the page opens: the dissolve's target, and then the head of the loop. */
  lead: number;
  /** Frames filmed in all: the loop and the fade after it, which the dissolve needs. */
  count: number;
  /** The frame of the loop that shows the page at rest: the card's still frame, and its poster. */
  rest: number;
};

/**
 * How the film is laid out around the page's opening (`docs/ARCHITECTURE.md`, Preview). The film starts on the
 * background alone and the page opens after `lead` frames: first the `fade` frames the loop's end dissolves into,
 * then `headSeconds` more, which is where the loop starts. The page rests from `entranceSeconds` after it opened,
 * and the loop's last `fadeSeconds` dissolve, so the still frame is somewhere between the two.
 */
export function openingPlan({
  fps,
  loopSeconds,
  fadeSeconds,
  headSeconds,
  entranceSeconds,
  restSeconds,
}: {
  fps: number;
  loopSeconds: number;
  fadeSeconds: number;
  headSeconds: number;
  entranceSeconds: number;
  restSeconds: number;
}): OpeningPlan {
  const frames = (name: string, seconds: number) => {
    const exact = seconds * fps;
    if (!Number.isFinite(exact) || Math.abs(exact - Math.round(exact)) > 1e-6 || exact < 0) {
      throw new Error(`The ${name} (${seconds} s) must be a whole number of frames at ${fps} fps.`);
    }
    return Math.round(exact);
  };
  const length = frames("loop", loopSeconds);
  const fade = frames("fade", fadeSeconds);
  const head = frames("head", headSeconds);
  const entrance = frames("entrance", entranceSeconds);
  const rest = frames("still frame", restSeconds);
  if (fade < 1 || fade >= length) throw new Error(`The fade (${fadeSeconds} s) must be from one frame to under the loop's length (${loopSeconds} s).`);
  if (rest < head + entrance) throw new Error(`The still frame (${restSeconds} s) falls inside the entrance, which lasts to ${(head + entrance) / fps} s.`);
  if (rest >= length - fade) throw new Error(`The still frame (${restSeconds} s) falls inside the dissolve, which starts at ${(length - fade) / fps} s.`);
  return { length, fade, lead: fade + head, count: length + fade, rest };
}

/**
 * Replaces `random` on `target` (the page's `Math`, in the page) with a generator that gives the same numbers on every
 * run: mulberry32 from `seed`, mapped onto `floor` to 1. A floor above 0 keeps every draw late in the range, which is
 * how the film keeps the cat sitting: its first idle behaviour is drawn from 3 to 6 s after it has landed, and a
 * draw from the upper part of that range falls after the film is over.
 *
 * It is self-contained: the recording script sends its source to the page as an init script.
 */
export function lateRandom({ seed, floor }: { seed: number; floor: number }, target: { random(): number } = Math): void {
  if (!(floor >= 0 && floor < 1)) throw new Error(`The floor (${floor}) must be from 0 to under 1.`);
  let state = seed >>> 0;
  target.random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const unit = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return floor + (1 - floor) * unit;
  };
}

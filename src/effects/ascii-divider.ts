import { watchDevicePixelRatio } from "./device-pixels";
import { clamp } from "./loader-layout";
import { col, loadPalette } from "./loader-palette";
import { gsap } from "./motion-engine";

// The ASCII dividers (`DESIGN.md`, Layout and Spacing, ASCII dividers; Effects, Entrance
// Choreography): an 84 px band across the page, at the bottom of the hero and between Projects and
// Contacts. It is a skyline of glyphs from the ramp `@%#*+=-:.` on 9 × 14 cells, five rows, whose
// crest rolls slowly: the densest glyphs on top in Red, fading down through Red light to Ink mute. It
// is drawn on canvas 2D, only while it is on screen, and is one still frame with motion off. The
// entrance prints it from left to right, its front edge ten columns soft.

/** The ramp the glyphs come from, densest first. */
export const RAMP = "@%#*+=-:.";
/** A glyph cell, in CSS pixels, and the rows of the tallest skyline. */
export const CELL_W = 9;
export const CELL_H = 14;
export const ROWS = 5;
/** Redraws a second while the band is on screen with motion on. */
export const FRAME_RATE = 14;
/** The moment of the still frame that motion off draws, in seconds of the crest's roll. */
export const STILL_AT = 2.2;
/** Seconds the entrance prints it over, and in the hero's timeline, and when the hero's print starts. */
export const PRINT_DURATION = 0.9;
export const HERO_PRINT_DURATION = 0.7;
export const HERO_PRINT_AT = 0.45;
/** Columns over which the print's front edge fades in. */
export const SOFT_EDGE = 10;
/** Each divider's skyline has a seed of its own, this far apart: the hero's is the first. */
export const SEED_STEP = 17.3;

const FONT_SIZE = 13;
/** The lowest row's baseline sits this far above the band's bottom edge. */
const BASELINE_GAP = 8;
/** The canvas's pixel ratio is at most this, as the glyph sheets are. */
const MAX_DPR = 2;
const SECONDS_PER_FRAME = 1 / FRAME_RATE;

/** The skyline of the divider at `index` of the page, in page order. */
export const seedOf = (index: number) => index * SEED_STEP;

/** How many cells high the crest is in `column` at `time`: one to five, three summed waves rolling at their own speeds. */
export function crestHeight(column: number, time: number, seed: number) {
  const wave =
    2.5 +
    1.25 * Math.sin(column * 0.065 + time * 0.7 + seed) +
    0.95 * Math.sin(column * 0.17 - time * 0.5 + seed * 2) +
    0.55 * Math.sin(column * 0.43 + time * 1.1 + seed * 3);
  return Math.max(1, Math.min(ROWS, Math.round(wave)));
}

const TIERS = [
  { glyphs: "@#%", colour: "red", alpha: 0.95 },
  { glyphs: "%#*", colour: "redLight", alpha: 0.7 },
  { glyphs: "*+=", colour: "inkMute", alpha: 0.55 },
  { glyphs: "-:.", colour: "inkMute", alpha: 0.32 },
] as const;

export type Tier = (typeof TIERS)[number];

/** The tier of the cell `fromTop` cells under the crest: the top one is the densest, and everything from the fourth down is as faint as the fourth. */
export const tierOf = (fromTop: number): Tier => TIERS[Math.min(fromTop, TIERS.length - 1)];

/** The glyph of a cell: one of its tier's three, which shuffles slowly with the time. */
export function glyphOf(tier: Tier, column: number, row: number, time: number) {
  return tier.glyphs[(column * 7 + row * 13 + Math.floor(time * 0.8)) % 3];
}

/** The speck of dust above a column's crest at `time`, or none: a few columns carry a `:` or a `.`. */
export function dustGlyph(column: number, time: number, seed: number) {
  const dust = Math.sin(column * 91.7 + Math.floor(time * 0.6) * 3.1 + seed);
  if (dust <= 0.82) return null;
  return dust > 0.93 ? ":" : ".";
}

/** The print's front, in columns: the column it has reached, with the soft edge ahead of it. */
const frontOf = (reveal: number, columns: number) => reveal * (columns + SOFT_EDGE);

/** How many columns the print has reached when `reveal` (0 to 1) of it is done. */
export const printedColumns = (reveal: number, columns: number) => Math.min(columns, Math.ceil(frontOf(reveal, columns)));

/** How much of a column shows during the print: whole behind the front, fading in over the soft edge. Always whole once printed. */
export const softness = (column: number, reveal: number, columns: number) =>
  reveal < 1 ? clamp((frontOf(reveal, columns) - column) / SOFT_EDGE, 0, 1) : 1;

/** Moves a clock on by `dt` seconds. Returns whether a frame is due: once a period has passed, and then the clock starts over. */
export function due(clock: { acc: number }, dt: number) {
  clock.acc += dt;
  if (clock.acc < SECONDS_PER_FRAME) return false;
  clock.acc = 0;
  return true;
}

export type Divider = {
  readonly canvas: HTMLCanvasElement;
  /** How much of the skyline is printed, 0 to 1; the entrance tweens it. It rests at 1. */
  reveal: number;
  /** Draws it again now, as it stands, if it is on screen; otherwise when it next comes into view. */
  paint(): void;
  /** Stops drawing and lets go of every observer. */
  stop(): void;
};

/**
 * Prints `divider` from left to right in `duration` seconds, `at` seconds into `timeline` (`power2.out`,
 * as the reference does). Building it draws the empty band, so nothing shows before the print starts.
 */
export function printDivider(
  timeline: gsap.core.Timeline,
  divider: Pick<Divider, "reveal" | "paint">,
  at: number,
  duration = PRINT_DURATION,
) {
  divider.reveal = 0;
  divider.paint();
  timeline.to(divider, { reveal: 1, duration, ease: "power2.out", onUpdate: divider.paint }, at);
}

/**
 * Sets one divider up on `canvas`. With `animate` off (motion off) it is one still frame, drawn when
 * it comes into view and again when its size changes; with it on, the crest rolls at 14 frames a
 * second, and the frame loop runs only while the band is on screen. `seed` gives it a skyline of its
 * own (`seedOf`). Returns the divider, whose `stop` is the cleanup.
 */
export function setupDivider(canvas: HTMLCanvasElement, { animate, seed }: { animate: boolean; seed: number }): Divider {
  const context = canvas.getContext("2d")!;
  const style = getComputedStyle(document.documentElement);
  loadPalette(style);
  const colours = { red: col("red"), redLight: col("redLight"), inkMute: col("inkMute") };
  const font = `400 ${FONT_SIZE}px ${style.getPropertyValue("--font-jetbrains").trim()}`;

  let width = 0;
  let height = 0;
  let dpr = 1;
  // The crest rolls on from the frame loop's own clock; a still frame is the moment `STILL_AT`.
  let time = animate ? gsap.ticker.time : STILL_AT;
  let visible = false;
  let dirty = true;
  let ticking = false;
  let stopped = false;
  const clock = { acc: 0 };

  function draw() {
    const { reveal } = divider;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.font = font;
    context.textBaseline = "alphabetic";
    context.textAlign = "center";
    const columns = Math.ceil(width / CELL_W) + 1;
    const base = height - BASELINE_GAP;
    const printed = printedColumns(reveal, columns);
    for (let column = 0; column < printed; column++) {
      const soft = softness(column, reveal, columns);
      const x = column * CELL_W + CELL_W / 2;
      const crest = crestHeight(column, time, seed);
      for (let row = 0; row < crest; row++) {
        const tier = tierOf(crest - 1 - row);
        context.fillStyle = colours[tier.colour];
        context.globalAlpha = tier.alpha * soft;
        context.fillText(glyphOf(tier, column, row, time), x, base - row * CELL_H);
      }
      const dust = dustGlyph(column, time, seed);
      if (dust) {
        context.fillStyle = colours.inkMute;
        context.globalAlpha = 0.4 * soft;
        context.fillText(dust, x, base - (crest + 1) * CELL_H);
      }
    }
    context.globalAlpha = 1;
    dirty = false;
  }

  const paint = () => {
    if (stopped || !width) return;
    if (!visible) {
      dirty = true;
      return;
    }
    draw();
  };

  const tick = (now: number, deltaMs: number) => {
    if (!due(clock, deltaMs / 1000)) return;
    time = now;
    draw();
  };
  const startTicking = () => {
    if (ticking || !animate) return;
    ticking = true;
    gsap.ticker.add(tick);
  };
  const stopTicking = () => {
    if (!ticking) return;
    ticking = false;
    gsap.ticker.remove(tick);
  };

  /** Resizing a canvas clears it, so the band is drawn again at once when it is on screen. */
  function size() {
    if (stopped) return;
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    width = box.width;
    height = box.height;
    dirty = true;
    paint();
  }

  const divider: Divider = {
    canvas,
    reveal: 1,
    paint,
    stop() {
      stopped = true;
      stopTicking();
      resize.disconnect();
      view.disconnect();
      stopScaling();
    },
  };

  const resize = new ResizeObserver(size);
  const view = new IntersectionObserver((entries) => {
    visible = entries.at(-1)!.isIntersecting;
    if (!visible) {
      stopTicking();
      return;
    }
    if (dirty) paint();
    startTicking();
  });
  const stopScaling = watchDevicePixelRatio(size);
  resize.observe(canvas);
  view.observe(canvas);
  // The glyphs are drawn in a face that may arrive late: draw them again once it has.
  void document.fonts
    .load(font)
    .catch(() => {})
    .then(() => {
      dirty = true;
      paint();
    });

  return divider;
}

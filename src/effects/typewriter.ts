import type { Plan } from "@/background/frame-plan";
import { motionOn } from "./motion-engine";
import { createTickerLoop } from "./ticker-host";

// Typewriter (DESIGN.md, Effects) on the hero's bubble: a greeting that types itself, holds, erases down to
// the cursor alone, and gives way to the next. The sequencing is a pure function of time, so a unit test
// holds every case; `setupTypewriter` writes it to the bubble and keeps the bubble's tail on the
// gap between the two o of "Piloo". Its frames ride the page's ticker (`createTickerLoop`) only
// while there is something to draw: letters typing or erasing, a change to place, or the box easing
// to the text's width. A greeting that is held whole, and the pause between two, draw nothing, so the
// loop rests through them and a timer wakes it when the phase ends.

/** Seconds, as in `DESIGN.md` (Effects): the first letter waits for the bubble's pop to land. */
export const START_DELAY = 0.25;
/** A letter takes 40 to 85 ms to type, a phrase is held 2.4 s, a letter erases in 28 ms, and 0.3 s pass between phrases. */
export const TYPE_MIN = 0.04;
export const TYPE_MAX = 0.085;
export const HOLD = 2.4;
export const ERASE = 0.028;
export const GAP = 0.3;

export type Phase = "in" | "hold" | "out" | "gap";
export type Cycle = {
  /** The phrase shown, in the order given. */
  index: number;
  /** How many letters of it show. */
  letters: number;
  phase: Phase;
  /** Seconds until the phase takes its next step. */
  clock: number;
};

export const startCycle = (): Cycle => ({ index: 0, letters: 0, phase: "in", clock: START_DELAY });

/** The text the cycle shows. */
export const typedText = (cycle: Cycle, phrases: readonly string[]) => phrases[cycle.index].slice(0, cycle.letters);

/** A phase that draws nothing: a phrase held whole, and the pause between one erased and the next. */
export const idles = (phase: Phase) => phase === "hold" || phase === "gap";

/**
 * Moves the cycle on by `dt` seconds, in place (a frame makes no object), and returns it. `random`
 * gives a number from 0 to 1 and sets the pace of each typed letter. A frame that brings more than
 * one step does them all, never fewer.
 */
export function advance(cycle: Cycle, phrases: readonly string[], dt: number, random: () => number): Cycle {
  cycle.clock -= dt;
  for (let guard = 0; guard < 6 && cycle.clock <= 0; guard++) {
    if (cycle.phase === "in") {
      cycle.letters++;
      if (cycle.letters >= phrases[cycle.index].length) {
        cycle.phase = "hold";
        cycle.clock += HOLD;
      } else cycle.clock += TYPE_MIN + random() * (TYPE_MAX - TYPE_MIN);
    } else if (cycle.phase === "hold") {
      cycle.phase = "out";
      cycle.clock += ERASE;
    } else if (cycle.phase === "out") {
      cycle.letters--;
      if (cycle.letters <= 0) {
        cycle.letters = 0;
        cycle.phase = "gap";
        cycle.clock += GAP;
      } else cycle.clock += ERASE;
    } else {
      cycle.index = (cycle.index + 1) % phrases.length;
      cycle.phase = "in";
      cycle.clock += TYPE_MIN;
    }
  }
  return cycle;
}

/**
 * Where the bubble stands, in the coordinates of the bubble's wrapper, as numbers so that a frame
 * makes no object: `bubbleWidth` is the whole width, box and edges; `bubbleX` its left edge, centred
 * on `target` (where the tail must point) and kept between `minX` and `maxX` (the screen's edges);
 * `tailX` the tail's place, on `target` while it stays on the box's straight edge.
 */
export const bubbleWidth = (width: number, edge: number) => Math.round(width) + edge * 2;
export const bubbleX = (target: number, full: number, minX: number, maxX: number) =>
  Math.round(Math.min(Math.max(target - full / 2, minX), Math.max(minX, maxX - full)));
export const tailX = (target: number, x: number, full: number, edge: number) =>
  Math.round(Math.min(Math.max(target - x, edge + 12), full - edge - 12));

const FOLLOW = 20;

/** Returns a writer that calls `apply` only when its value differs from the last one it was given. */
export function writeOnChange<T>(apply: (value: T) => void) {
  let written = false;
  let last: T;
  return (value: T) => {
    if (written && Object.is(last, value)) return;
    written = true;
    last = value;
    apply(value);
  };
}

/**
 * Whether there is anything to draw: letters are typing or erasing (`typing`), something changed
 * (`dirty`), or the box is still easing to the text's width.
 */
export const needsFrame = (typing: boolean, dirty: boolean, width: number, wanted: number) => typing || dirty || width !== wanted;

export type Typewriter = {
  /** Before the entrance plays: the bubble holds nothing but its cursor, and waits. */
  prepare(): void;
  /** The bubble has popped in (or the entrance was cut short): types the first phrase, or rests on it with motion off. */
  begin(): void;
  /** The bubble rests on the first phrase and never types, as with motion off. */
  rest(): void;
  /** Places the tail on the gap between the two o again, after a resize or a font swap. */
  layout(): void;
  /** Takes the loop off the ticker, and stops the timer and the listeners. */
  destroy(): void;
};

/**
 * Sets up the typewriter on the bubble inside `host`: `[data-bubble]` (the wrapper the script places),
 * its `.bubble-pop`, `.bubble-box`, `.bubble-line`, `[data-phrase]` (the phrase's text), and `.bubble-tail`,
 * and the hero name `[data-name]` the tail points into.
 */
export function setupTypewriter(host: HTMLElement, phrases: readonly string[]): Typewriter {
  const wrap = host.querySelector<HTMLElement>("[data-bubble]")!;
  const pop = wrap.querySelector<HTMLElement>(".bubble-pop")!;
  const box = wrap.querySelector<HTMLElement>(".bubble-box")!;
  const line = wrap.querySelector<HTMLElement>(".bubble-line")!;
  const phrase = wrap.querySelector<HTMLElement>("[data-phrase]")!;
  const tail = wrap.querySelector<HTMLElement>(".bubble-tail")!;
  const name = host.querySelector<HTMLElement>("[data-name]")!;
  const nameWrap = name.parentElement!;

  let target = 0; // where the tail points, in the wrapper's coordinates
  let minX = 0;
  let maxX = 0;
  let edge = 3;
  let paddingX = 36;
  let mode: "wait" | "run" | "static" = "static";
  let began = false;
  // Moved on in place by `advance`: a frame makes no object.
  const cycle = startCycle();
  let width = 0;
  let wanted = 0;
  let dirty = true;
  // The timer that ends a held phrase or the pause between two, which no frame counts.
  let timer = 0;
  // Each value reaches the page only when it changes, never again each frame at rest.
  const writeWidth = writeOnChange((px: number) => void (box.style.width = `${px}px`));
  const writeShift = writeOnChange((px: number) => void (wrap.style.translate = `${px}px 0`));
  const writeTail = writeOnChange((px: number) => {
    tail.style.left = `${px}px`;
    pop.style.setProperty("--tx", `${px}px`);
  });

  const show = () => void (phrase.textContent = typedText(cycle, phrases));
  const reset = (to: Cycle) => void Object.assign(cycle, to);
  const typing = () => mode === "run" && !idles(cycle.phase);

  /** Where the two o meet, from the heading as the browser lays it out now. */
  function findGap() {
    const letters = [...name.querySelectorAll<HTMLElement>("[data-letter]")];
    let first: DOMRect | undefined;
    if (letters.length >= 5) first = letters[3].getBoundingClientRect();
    else if (name.firstChild?.nodeType === Node.TEXT_NODE && (name.firstChild as Text).length >= 5) {
      const range = document.createRange();
      range.setStart(name.firstChild, 3);
      range.setEnd(name.firstChild, 4);
      first = range.getBoundingClientRect();
    }
    if (first) {
      const place = nameWrap.getBoundingClientRect();
      target = first.right - place.left;
      const style = getComputedStyle(box);
      paddingX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      edge = parseFloat(style.marginLeft) || 3;
      const gutter = innerWidth < 1024 ? 14 : 24;
      minX = gutter - place.left;
      maxX = document.documentElement.clientWidth - gutter - place.left;
    }
    dirty = true;
  }

  const measure = () => void (wanted = Math.round(line.offsetWidth + paddingX));

  function place() {
    const full = bubbleWidth(width, edge);
    const x = bubbleX(target, full, minX, maxX);
    writeWidth(Math.round(width));
    writeShift(x);
    writeTail(tailX(target, x, full, edge));
  }

  function rest() {
    mode = "static";
    reset({ index: 0, letters: phrases[0].length, phase: "hold", clock: HOLD });
    show();
    measure();
    width = wanted;
    dirty = true;
  }

  function run() {
    mode = "run";
    reset(startCycle());
    show();
    measure();
    dirty = true;
  }

  /** Lets go of a wait for the end of a phase: the cycle was set again, or the typewriter ends. */
  function forget() {
    clearTimeout(timer);
    timer = 0;
  }

  /**
   * Moves the cycle on by `dt`. A phrase that is now whole, or a phrase that is now erased, draws nothing
   * for the whole phase: no frame counts it, and a timer ends it (`timeUp`).
   */
  function move(dt: number) {
    const index = cycle.index;
    const letters = cycle.letters;
    advance(cycle, phrases, dt, Math.random);
    if (cycle.index !== index || cycle.letters !== letters) {
      show();
      dirty = true;
    }
    if (idles(cycle.phase) && !timer) timer = window.setTimeout(timeUp, cycle.clock * 1000);
  }

  /** The held phrase's time, or the pause's, is up: the rest of the phase passes at once, and the loop erases or types on. */
  function timeUp() {
    timer = 0;
    if (mode !== "run") return;
    move(cycle.clock);
    loop.wake();
  }

  const loop = createTickerLoop(
    "typewriter",
    (): Plan => (needsFrame(typing(), dirty, width, wanted) ? "run" : "rest"),
    (dt) => {
      if (typing()) move(dt);
      if (dirty) {
        measure();
        dirty = false;
      }
      // The box's width eases to the text's; text is never scaled.
      if (mode === "static") width = wanted;
      else width = Math.abs(wanted - width) < 0.4 ? wanted : width + (wanted - width) * (1 - Math.exp(-FOLLOW * dt));
      place();
    },
  );

  /** The gap between the two o moved: the tail is placed again. */
  const layout = () => {
    findGap();
    loop.wake();
  };

  addEventListener("resize", layout);
  // A face that arrives late changes the name's width and the bubble's text, so the tail finds the gap again.
  document.fonts.addEventListener("loadingdone", layout);
  findGap();
  rest();
  place();
  // What the setup placed is what a frame would draw: the loop starts only for a change.
  dirty = false;

  return {
    prepare() {
      began = false;
      forget();
      mode = "wait";
      reset({ index: 0, letters: 0, phase: "in", clock: START_DELAY });
      show();
      measure();
      width = wanted;
      dirty = true;
      loop.wake();
    },
    begin() {
      if (began) return;
      began = true;
      forget();
      if (motionOn()) run();
      else rest();
      loop.wake();
    },
    rest() {
      began = true;
      forget();
      rest();
      loop.wake();
    },
    layout,
    destroy() {
      forget();
      loop.pause();
      removeEventListener("resize", layout);
      document.fonts.removeEventListener("loadingdone", layout);
    },
  };
}

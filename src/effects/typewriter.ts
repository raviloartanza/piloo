import { gsap, motionOn } from "./motion-engine";

// Typewriter (TOOLKIT.md) on the hero's role bubble: "I'm a" and a role that types itself, holds,
// erases, and gives way to the next. The sequencing is a pure function of time, so a unit test
// holds every case; `setupTypewriter` writes it to the bubble and keeps the bubble's tail on the
// gap between the two o of "Piloo".

/** Seconds, as in `DESIGN.md` (Effects): the first letter waits for the bubble's pop to land. */
export const START_DELAY = 0.25;
/** A letter takes 40 to 85 ms to type, a role is held 2.4 s, a letter erases in 28 ms, and 0.3 s pass between roles. */
export const TYPE_MIN = 0.04;
export const TYPE_MAX = 0.085;
export const HOLD = 2.4;
export const ERASE = 0.028;
export const GAP = 0.3;

export type Phase = "in" | "hold" | "out" | "gap";
export type Cycle = {
  /** The role shown, in the order given. */
  index: number;
  /** How many letters of it show. */
  letters: number;
  phase: Phase;
  /** Seconds until the phase takes its next step. */
  clock: number;
};

export const startCycle = (): Cycle => ({ index: 0, letters: 0, phase: "in", clock: START_DELAY });

/** The text the cycle shows. */
export const typedText = (cycle: Cycle, roles: readonly string[]) => roles[cycle.index].slice(0, cycle.letters);

/**
 * The cycle `dt` seconds later. `random` gives a number from 0 to 1 and sets the pace of each typed
 * letter. A frame that brings more than one step does them all, never fewer.
 */
export function advance(cycle: Cycle, roles: readonly string[], dt: number, random: () => number): Cycle {
  let { index, letters, phase, clock } = cycle;
  clock -= dt;
  for (let guard = 0; guard < 6 && clock <= 0; guard++) {
    if (phase === "in") {
      letters++;
      if (letters >= roles[index].length) {
        phase = "hold";
        clock += HOLD;
      } else clock += TYPE_MIN + random() * (TYPE_MAX - TYPE_MIN);
    } else if (phase === "hold") {
      phase = "out";
      clock += ERASE;
    } else if (phase === "out") {
      letters--;
      if (letters <= 0) {
        letters = 0;
        phase = "gap";
        clock += GAP;
      } else clock += ERASE;
    } else {
      index = (index + 1) % roles.length;
      phase = "in";
      clock += TYPE_MIN;
    }
  }
  return { index, letters, phase, clock };
}

/**
 * Where the bubble stands: `target` is where the tail must point and `width` the box's width, in
 * the coordinates of the bubble's wrapper; the bubble stays between `minX` and `maxX` (the screen's
 * edges) while the tail stays on the target, and the tail stays on the box's straight edge.
 */
export function placeBubble({ target, width, edge, minX, maxX }: { target: number; width: number; edge: number; minX: number; maxX: number }) {
  const full = Math.round(width) + edge * 2;
  const x = Math.round(Math.min(Math.max(target - full / 2, minX), Math.max(minX, maxX - full)));
  const tail = Math.round(Math.min(Math.max(target - x, edge + 12), full - edge - 12));
  return { x, tail };
}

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

/** Whether the ticker has anything to do: a phrase is running, something changed, or the box is still easing to the text's width. */
export function needsFrame({ mode, dirty, width, wanted }: { mode: "wait" | "run" | "static"; dirty: boolean; width: number; wanted: number }) {
  return mode === "run" || dirty || width !== wanted;
}

export type Typewriter = {
  /** Before the entrance plays: the bubble holds "I'm a " and nothing else, and waits. */
  prepare(): void;
  /** The bubble has popped in (or the entrance was cut short): types the first role, or rests on it with motion off. */
  begin(): void;
  /** The bubble rests on the first role and never types, as with motion off. */
  rest(): void;
  /** Places the tail on the gap between the two o again, after a resize or a font swap. */
  layout(): void;
  /** Stops the ticker and the listeners. */
  destroy(): void;
};

/**
 * Sets up the typewriter on the bubble inside `host`: `[data-bubble]` (the wrapper the script places),
 * its `.bubble-pop`, `.bubble-box`, `.bubble-line`, `[data-role]` (the role's text), and `.bubble-tail`,
 * and the hero name `[data-name]` the tail points into.
 */
export function setupTypewriter(host: HTMLElement, roles: readonly string[]): Typewriter {
  const wrap = host.querySelector<HTMLElement>("[data-bubble]")!;
  const pop = wrap.querySelector<HTMLElement>(".bubble-pop")!;
  const box = wrap.querySelector<HTMLElement>(".bubble-box")!;
  const line = wrap.querySelector<HTMLElement>(".bubble-line")!;
  const role = wrap.querySelector<HTMLElement>("[data-role]")!;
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
  let cycle = startCycle();
  let width = 0;
  let wanted = 0;
  let dirty = true;
  // Each value reaches the page only when it changes, never again each frame at rest.
  const writeWidth = writeOnChange((px: number) => void (box.style.width = `${px}px`));
  const writeShift = writeOnChange((px: number) => void (wrap.style.translate = `${px}px 0`));
  const writeTail = writeOnChange((px: number) => {
    tail.style.left = `${px}px`;
    pop.style.setProperty("--tx", `${px}px`);
  });

  const show = () => void (role.textContent = typedText(cycle, roles));

  /** Where the two o meet, from the heading as the browser lays it out now. */
  function layout() {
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
    const { x, tail: tailX } = placeBubble({ target, width, edge, minX, maxX });
    writeWidth(Math.round(width));
    writeShift(x);
    writeTail(tailX);
  }

  function rest() {
    mode = "static";
    cycle = { index: 0, letters: roles[0].length, phase: "hold", clock: HOLD };
    show();
    measure();
    width = wanted;
    dirty = true;
  }

  function run() {
    mode = "run";
    cycle = startCycle();
    show();
    measure();
    dirty = true;
  }

  const step = (_time: number, deltaMs: number) => {
    if (!needsFrame({ mode, dirty, width, wanted })) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    if (mode === "run") {
      const before = cycle;
      cycle = advance(cycle, roles, dt, Math.random);
      if (cycle.index !== before.index || cycle.letters !== before.letters) {
        show();
        dirty = true;
      }
    }
    if (dirty) {
      measure();
      dirty = false;
    }
    // The box's width eases to the text's; text is never scaled.
    if (mode === "static") width = wanted;
    else width = Math.abs(wanted - width) < 0.4 ? wanted : width + (wanted - width) * (1 - Math.exp(-FOLLOW * dt));
    place();
  };

  gsap.ticker.add(step);
  addEventListener("resize", layout);
  // A face that arrives late changes the name's width and the bubble's text, so the tail finds the gap again.
  document.fonts.addEventListener("loadingdone", layout);
  layout();
  rest();
  place();

  return {
    prepare() {
      began = false;
      mode = "wait";
      cycle = { index: 0, letters: 0, phase: "in", clock: START_DELAY };
      show();
      measure();
      width = wanted;
      dirty = true;
    },
    begin() {
      if (began) return;
      began = true;
      if (motionOn()) run();
      else rest();
    },
    rest() {
      began = true;
      rest();
    },
    layout,
    destroy() {
      gsap.ticker.remove(step);
      removeEventListener("resize", layout);
      document.fonts.removeEventListener("loadingdone", layout);
    },
  };
}

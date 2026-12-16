import { registerSetup } from "./motion-engine";

// Text Scramble (TOOLKIT.md) on a label: when a fine pointer enters its host, the label's characters
// cycle through Departure Mono glyphs and resolve one by one into its own text. Built with the
// browser alone: a `requestAnimationFrame` loop timed in milliseconds. The module loads only under
// `(hover: hover) and (pointer: fine)` (`fine-pointer.ts`).

/** Seconds, as the entry asks (about 0.5 to 1 s): the last character has resolved by then. */
export const DURATION = 0.6;
/** Within a character's run, the share of the duration it may start in, and how long it runs. */
const START_WITHIN = 0.4;
const RUN_FROM = 0.35;
const RUN_SPREAD = 0.25;
/** Milliseconds between two glyphs of one character. */
const TICK = 50;
/** Departure Mono's Latin glyphs, all of one width, so the label keeps its box. */
export const GLYPHS = "01<>/_-=+*#%@[]{}$&:;";

/** When each character of a text starts scrambling and when it has resolved, in milliseconds. */
export type Plan = { start: number; end: number }[];

export function planScramble(text: string, random: () => number): Plan {
  const ms = DURATION * 1000;
  return [...text].map(() => {
    const start = random() * START_WITHIN * ms;
    return { start, end: start + (RUN_FROM + random() * RUN_SPREAD) * ms };
  });
}

/** The glyph a character shows during `tick`: the same for a whole tick, other in the next. */
const glyph = (index: number, tick: number) =>
  GLYPHS[(Math.imul(tick * 31 + index + 7, 2654435761) >>> 11) % GLYPHS.length];

/**
 * The text `elapsed` milliseconds in: every character shows itself before its start, a glyph
 * between its start and its end, and itself again from its end. Spaces stay.
 */
export function scrambledText(text: string, plan: Plan, elapsed: number) {
  const tick = Math.floor(elapsed / TICK);
  return [...text]
    .map((char, index) => {
      const { start, end } = plan[index];
      return char === " " || elapsed < start || elapsed >= end ? char : glyph(index, tick);
    })
    .join("");
}

/**
 * A label to scramble and the element whose hover starts it. A `mirror` is another element that
 * shows the label's text and shows each frame of the scramble too (the Black copy the Sliding
 * Highlight lays over its block).
 */
export type ScrambleTarget = { host: HTMLElement; label: HTMLElement; mirror?: HTMLElement };

/**
 * Arms every target. Motion off arms nothing, so no label scrambles. Each label is rebuilt as the
 * entry asks: its own text stays in the DOM, visually hidden, for screen readers, and the copy that
 * changes is `aria-hidden`. The cleanup puts every label back as the server rendered it.
 */
export function setupTextScramble(targets: ScrambleTarget[]) {
  return registerSetup(({ anim }) => {
    if (!anim) return;
    const stops = targets.map(arm);
    return () => stops.forEach((stop) => stop());
  });
}

function arm({ host, label, mirror }: ScrambleTarget) {
  const text = label.textContent ?? "";
  const real = document.createElement("span");
  real.className = "sr-only";
  real.textContent = text;
  const copy = document.createElement("span");
  copy.setAttribute("aria-hidden", "true");
  copy.textContent = text;
  label.replaceChildren(real, copy);

  const show = (shown: string) => {
    copy.textContent = shown;
    if (mirror) mirror.textContent = shown;
  };

  let frame = 0;
  const settle = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    show(text);
  };
  const play = (event: PointerEvent) => {
    // A touch is no hover; one scramble runs at a time.
    if (event.pointerType === "touch" || frame) return;
    const plan = planScramble(text, Math.random);
    const started = performance.now();
    const step = (now: number) => {
      const elapsed = now - started;
      if (elapsed >= DURATION * 1000) return settle();
      show(scrambledText(text, plan, elapsed));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  host.addEventListener("pointerenter", play);
  return () => {
    host.removeEventListener("pointerenter", play);
    settle();
    label.textContent = text;
  };
}

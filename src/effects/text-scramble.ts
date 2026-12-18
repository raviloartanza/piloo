import { motionOn } from "./motion-engine";

// Text Scramble (TOOLKIT.md): the characters of a short label cycle through random glyphs and
// resolve one by one. It runs on hover and keyboard focus (`setupHoverScramble`) and when the island
// names a new section (`scramble`). The real text stays in the DOM, visually hidden, for assistive
// technology; the animated copy is `aria-hidden`. The labels are in a monospace face, so the box
// keeps its size.

/** Seconds, as in `DESIGN.md` (Effects): a label on hover, and the island's section name. */
export const HOVER_DURATION = 0.48;
export const SECTION_DURATION = 0.42;

/** Glyphs of the page's own character set, as the terminal flavour of the labels. */
const GLYPHS = "01<>/_-=+*#%@[]{}$&:;";

type Random = () => number;
const glyph = (random: Random) => GLYPHS[Math.floor(random() * GLYPHS.length)];

export type Schedule = { start: number[]; end: number[] };

/** When each character starts to change and when it resolves, in milliseconds. */
export function scheduleFor(length: number, duration: number, random: Random = Math.random): Schedule {
  const start: number[] = [];
  const end: number[] = [];
  for (let at = 0; at < length; at++) {
    start[at] = random() * duration * 0.4;
    end[at] = start[at] + duration * (0.35 + random() * 0.25);
  }
  return { start, end };
}

/**
 * The text `elapsed` milliseconds in: characters before their start show their last glyph or their
 * own letter, those between start and end show random glyphs, and those past their end are final.
 * Spaces never change. `last` remembers each character's glyph between frames.
 */
export function frameText(
  text: string,
  elapsed: number,
  { start, end }: Schedule,
  last: (string | null)[],
  random: Random = Math.random,
) {
  let done = true;
  let shown = "";
  for (let at = 0; at < text.length; at++) {
    const letter = text[at];
    let out: string;
    if (letter === " " || elapsed >= end[at]) out = letter;
    else {
      done = false;
      const before = last[at];
      if (elapsed < start[at]) out = before && random() < 0.7 ? before : letter;
      else out = random() < 0.4 || !before || before === letter ? glyph(random) : before;
      last[at] = out;
    }
    shown += out;
  }
  return { text: done ? text : shown, done };
}

type Scrambler = { text: string; out: HTMLElement; real: HTMLElement; frame: number; running: boolean };
const scramblers = new WeakMap<HTMLElement, Scrambler>();

/** Splits a label into its real text (visually hidden) and the animated copy (`aria-hidden`). */
function prepare(label: HTMLElement) {
  let state = scramblers.get(label);
  if (state) return state;
  const text = (label.dataset.text ?? label.textContent ?? "").replace(/\s+/g, " ").trim();
  const real = document.createElement("span");
  real.className = "sr-only";
  real.textContent = text;
  const out = document.createElement("span");
  out.className = "scramble-out";
  out.setAttribute("aria-hidden", "true");
  out.textContent = text;
  label.replaceChildren(real, out);
  state = { text, out, real, frame: 0, running: false };
  scramblers.set(label, state);
  return state;
}

/** Whether a label is scrambling now. */
export const isScrambling = (label: HTMLElement) => scramblers.get(label)?.running ?? false;

/** Gives a label its final text, at once, and stops a scramble in progress. */
export function setScrambleText(label: HTMLElement, text: string) {
  const state = prepare(label);
  cancelAnimationFrame(state.frame);
  state.running = false;
  state.text = text;
  state.real.textContent = text;
  state.out.textContent = text;
}

/** Hands back a label to the plain text it holds, and forgets it: the cleanup of `prepare`. */
export function release(label: HTMLElement) {
  const state = scramblers.get(label);
  if (!state) return;
  cancelAnimationFrame(state.frame);
  label.textContent = state.text;
  scramblers.delete(label);
}

/**
 * Scrambles a label into `to` (or its own text) over `duration` seconds. With motion off the text
 * appears at once. A scramble already running is left alone unless `force` is set.
 */
export function scramble(
  label: HTMLElement,
  { duration = HOVER_DURATION, to, force = false }: { duration?: number; to?: string; force?: boolean } = {},
) {
  const state = prepare(label);
  if (to !== undefined) {
    state.text = to;
    state.real.textContent = to;
  }
  const { text } = state;
  if (!motionOn()) {
    setScrambleText(label, text);
    return;
  }
  if (state.running && !force) return;
  cancelAnimationFrame(state.frame);
  const ms = duration * 1000;
  const plan = scheduleFor(text.length, ms);
  const last: (string | null)[] = new Array(text.length).fill(null);
  const began = performance.now();
  state.running = true;
  const step = (now: number) => {
    const { text: shown, done } = frameText(text, now - began, plan, last);
    state.out.textContent = shown;
    if (done) {
      state.running = false;
      state.frame = 0;
      return;
    }
    state.frame = requestAnimationFrame(step);
  };
  state.frame = requestAnimationFrame(step);
}

/**
 * The hover form: every `[data-scramble]` label in `root` scrambles when a mouse enters its link or
 * button, and when keyboard focus reaches it. Call it only where a hovering pointer exists
 * (`(hover: hover) and (pointer: fine)`); touch gets still labels. Returns the cleanup.
 */
export function setupHoverScramble(root: HTMLElement) {
  const undo: (() => void)[] = [];
  for (const label of root.querySelectorAll<HTMLElement>("[data-scramble]")) {
    prepare(label);
    const host = label.closest<HTMLElement>("a, button, [data-scramble-host]") ?? label;
    const go = () => scramble(label);
    const enter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") go();
    };
    const focus = () => {
      if (host.matches(":focus-visible")) go();
    };
    host.addEventListener("pointerenter", enter);
    host.addEventListener("focus", focus);
    undo.push(() => {
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("focus", focus);
      release(label);
    });
  }
  return () => undo.forEach((fn) => fn());
}

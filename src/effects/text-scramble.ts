import { gsap, motionOn } from "./motion-engine";

// Text Scramble (DESIGN.md, Effects), built on GSAP's ScrambleTextPlugin, which the motion engine registers:
// the characters of a short label cycle through random glyphs and resolve one by one, left to
// right. It runs on hover and keyboard focus (`setupHoverScramble`) and when the island names a new
// section (`scramble`). The real text stays in the DOM, visually hidden, for assistive technology;
// the animated copy is `aria-hidden`. The labels are in a monospace face, so the box keeps its size.

/** Seconds, as in `DESIGN.md` (Effects): a label on hover, and the island's section name. */
export const HOVER_DURATION = 0.48;
export const SECTION_DURATION = 0.42;
/** The share of the duration in which the characters only shuffle, before the first one resolves. */
export const SHUFFLE_SHARE = 0.2;

/**
 * Glyphs of the page's own character set, as the terminal flavour of the labels. The plugin writes
 * its output as markup, so none of `<`, `>`, or `&` may be among them.
 */
export const GLYPHS = "01/_-=+*#%@[]{}$:;|";

/**
 * The plugin's settings for a tween that turns an element's text into `text` in `duration` seconds.
 * The text keeps its final length from the first frame (`tweenLength: false`), so the box does not
 * change size, and the characters resolve evenly (`ease: "none"`).
 */
export function scrambleTween(text: string, duration: number) {
  return {
    duration,
    ease: "none",
    scrambleText: { text, chars: GLYPHS, revealDelay: duration * SHUFFLE_SHARE, tweenLength: false },
  };
}

type Scrambler = { text: string; out: HTMLElement; real: HTMLElement; tween?: gsap.core.Tween };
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
  state = { text, out, real };
  scramblers.set(label, state);
  return state;
}

/** Whether a label is scrambling now. */
export const isScrambling = (label: HTMLElement) => scramblers.get(label)?.tween?.isActive() ?? false;

/** Gives a label its final text, at once, and stops a scramble in progress. */
export function setScrambleText(label: HTMLElement, text: string) {
  const state = prepare(label);
  state.tween?.kill();
  state.text = text;
  state.real.textContent = text;
  state.out.textContent = text;
}

/** Shows the final text of a label that has been set up, at once: after the context reverted a scramble. */
export function showScrambleText(label: HTMLElement) {
  const state = scramblers.get(label);
  if (state) setScrambleText(label, state.text);
}

/** Hands back a label to the plain text it holds, and forgets it: the cleanup of `prepare`. */
export function release(label: HTMLElement) {
  const state = scramblers.get(label);
  if (!state) return;
  state.tween?.kill();
  label.textContent = state.text;
  scramblers.delete(label);
}

/**
 * Scrambles a label into `to` (or its own text) over `duration` seconds, as GSAP work in `context`,
 * the motion engine's context of the setup. With motion off, or no context yet, the text appears at
 * once. A scramble already running is left alone unless `force` is set.
 */
export function scramble(
  label: HTMLElement,
  {
    duration = HOVER_DURATION,
    to,
    force = false,
    context,
  }: { duration?: number; to?: string; force?: boolean; context?: gsap.Context } = {},
) {
  const state = prepare(label);
  if (to !== undefined) {
    state.text = to;
    state.real.textContent = to;
  }
  if (!context || !motionOn()) {
    setScrambleText(label, state.text);
    return;
  }
  if (state.tween?.isActive() && !force) return;
  state.tween?.kill();
  context.add(() => {
    state.tween = gsap.to(state.out, scrambleTween(state.text, duration));
  });
}

/**
 * The hover form: every `[data-scramble]` label in `root` scrambles when a mouse enters its link or
 * button, and when keyboard focus reaches it. Call it only where a hovering pointer exists
 * (`(hover: hover) and (pointer: fine)`); touch gets still labels. `context` gives the motion
 * engine's context of the setup, when there is one. Returns the cleanup.
 */
export function setupHoverScramble(root: HTMLElement, context: () => gsap.Context | undefined) {
  const undo: (() => void)[] = [];
  for (const label of root.querySelectorAll<HTMLElement>("[data-scramble]")) {
    prepare(label);
    const host = label.closest<HTMLElement>("a, button, [data-scramble-host]") ?? label;
    const go = () => scramble(label, { context: context() });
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

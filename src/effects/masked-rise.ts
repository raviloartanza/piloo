import { gsap, SplitText } from "./motion-engine";

// Masked Rise (DESIGN.md, Effects): the letters of a display word, or the lines of a sentence, slide up into
// place out of a mask just below them, and the word's shadow slides out from behind it. The helpers
// add their tweens to the unit's timeline; the unit owns the timeline and its final state.

/** Seconds and percentages, as in `DESIGN.md` (Effects): letters rise over 0.7 s, 55 ms apart, from 135% of their height below. */
export const LETTER_DURATION = 0.7;
export const LETTER_STAGGER = 0.055;
export const LETTER_FROM = 135;
export const LETTER_EASE = "expo.out";
/** The shadow starts 0.18 s after the last letter has started and slides to 0.05 em over 0.5 s. */
export const SHADOW_LAG = 0.18;
export const SHADOW_DURATION = 0.5;
/** Lines rise over 0.7 s, 70 ms apart, from 115% of their height below. */
export const LINES_DURATION = 0.7;
export const LINES_STAGGER = 0.07;
export const LINES_FROM = 115;
export const LINES_EASE = "expo.out";

/**
 * Splits a short display word into one box per letter, each in its own mask (`[data-letter]` inside
 * `[data-mask]`), by hand: the letters stay split when the entrance ends, because putting the plain
 * text back would let the browser kern the pairs again and move letters by several pixels. The word
 * carries its text in an `aria-label`, so the letters are `aria-hidden`. Safe to call again.
 */
export function splitLetters(word: HTMLElement) {
  if (word.dataset.split === undefined) {
    const text = word.textContent ?? "";
    word.setAttribute("aria-label", text);
    word.dataset.split = "";
    word.replaceChildren(
      ...[...text].map((character) => {
        const mask = document.createElement("span");
        mask.dataset.mask = "";
        mask.setAttribute("aria-hidden", "true");
        const letter = document.createElement("span");
        letter.dataset.letter = "";
        letter.textContent = character;
        mask.append(letter);
        return mask;
      }),
    );
  }
  return [...word.querySelectorAll<HTMLElement>("[data-letter]")];
}

/**
 * Raises `letters` at `at` seconds into `timeline`, then slides the shadow of `word` out (`--sh`, from
 * 0 to 1, which its `text-shadow` reads).
 */
export function riseLetters(timeline: gsap.core.Timeline, letters: HTMLElement[], word: HTMLElement, at: number) {
  timeline
    .fromTo(
      letters,
      { yPercent: LETTER_FROM },
      { yPercent: 0, duration: LETTER_DURATION, ease: LETTER_EASE, stagger: LETTER_STAGGER },
      at,
    )
    .fromTo(
      word,
      { "--sh": 0 },
      { "--sh": 1, duration: SHADOW_DURATION, ease: "power2.out" },
      at + LETTER_STAGGER * (letters.length - 1) + SHADOW_LAG,
    );
}

/**
 * Deals the lines of `element` out of masks at `at` seconds into `timeline`. SplitText splits the
 * lines the text wraps to, and splits them again if the width or a late font changes them, with the
 * tween carried over. Returns the split: the unit reverts it in its final-state and reset functions.
 */
export function riseLines(timeline: gsap.core.Timeline, element: HTMLElement, at: number) {
  return SplitText.create(element, {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    linesClass: "split-line",
    maskClass: "split-mask",
    onSplit(split) {
      const rise = gsap.fromTo(
        split.lines,
        { yPercent: LINES_FROM },
        { yPercent: 0, duration: LINES_DURATION, ease: LINES_EASE, stagger: LINES_STAGGER },
      );
      timeline.add(rise, at);
      return rise;
    },
  });
}

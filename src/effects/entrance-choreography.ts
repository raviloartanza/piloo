import { gsap } from "./motion-engine";

// Entrance Choreography (TOOLKIT.md): the helpers that build each part of a unit's timeline, and
// the settings of `DESIGN.md` (Effects). A section builds its unit from them, in its own module.

/**
 * Seconds, as in `DESIGN.md`: the header rule draws, the nav items drop, the clock rolls and fades
 * in. Every entrance runs 0.5 to 0.9 s on `power3.out` (`DESIGN.md`, Motion).
 */
export const RULE_DURATION = 0.7;
export const DROP_DURATION = 0.55;
export const DROP_DISTANCE = 12;
export const DROP_STAGGER = 0.05;
export const ROLL_DURATION = 0.5;
export const FADE_DURATION = 0.5;
export const ENTRANCE_EASE = "power3.out";

/** When each of the four rolling digits locks onto the real one, as a share of the roll. */
export const ROLL_LOCKS = [0.42, 0.6, 0.78, 0.96] as const;

/**
 * The text of a rolling clock at `progress` (0 to 1): its first four digits show other digits,
 * changed about 40 times a second, and lock on the real ones from left to right.
 */
export function rolledText(final: string, progress: number) {
  const tick = Math.floor(progress * 20);
  let digit = 0;
  return [...final]
    .map((char) => {
      if (!/\d/.test(char) || digit >= ROLL_LOCKS.length) return char;
      const place = digit++;
      if (progress >= ROLL_LOCKS[place]) return char;
      return String((Math.imul(tick + 3, 2654435761) >>> (place * 5 + 3)) % 10);
    })
    .join("");
}

/** A rule that draws from its left end across its whole width. */
export function drawRule(timeline: gsap.core.Timeline, rule: Element, at: number) {
  timeline.fromTo(
    rule,
    { scaleX: 0, transformOrigin: "0 50%" },
    { scaleX: 1, duration: RULE_DURATION, ease: ENTRANCE_EASE },
    at,
  );
}

/** Items that drop from above into place, one after the other. */
export function dropIn(timeline: gsap.core.Timeline, items: Element[], at: number) {
  timeline.fromTo(
    items,
    { y: -DROP_DISTANCE, opacity: 0 },
    { y: 0, opacity: 1, duration: DROP_DURATION, ease: ENTRANCE_EASE, stagger: DROP_STAGGER },
    at,
  );
}

/** An element that fades in from nothing. */
export function fadeIn(timeline: gsap.core.Timeline, element: Element, at: number) {
  timeline.fromTo(element, { opacity: 0 }, { opacity: 1, duration: FADE_DURATION, ease: ENTRANCE_EASE }, at);
}

/**
 * A clock that rolls its digits. `read` gives the real text at the moment each frame is drawn, so a
 * minute that turns during the roll still lands on the right time; `write` shows a frame.
 */
export function rollDigits(
  timeline: gsap.core.Timeline,
  read: () => string,
  write: (text: string) => void,
  at: number,
) {
  const roll = { progress: 0 };
  timeline.to(
    roll,
    {
      progress: 1,
      duration: ROLL_DURATION,
      ease: "none",
      onUpdate: () => write(rolledText(read(), roll.progress)),
    },
    at,
  );
}

/** Seconds, as in `DESIGN.md` (Effects): a button's frame, fill, and label each take 0.5 s, its shadow 0.4 s. */
export const BUTTON_FRAME = 0.5;
export const BUTTON_FILL = 0.5;
export const BUTTON_LABEL = 0.5;
export const BUTTON_SHADOW = 0.4;
const BUTTON_LABEL_FROM = -10;

/**
 * A button that builds: its frame opens from a thin line (`--g`, a vertical scale), its fill wipes
 * in from the left (`--f`), its label slides in, and its hard shadow drops in (`--s`); `--a` shows
 * the frame. The stylesheet sets the real border, fill, and shadow aside while it plays and puts them
 * back, identical, when it ends. `scale` shortens every duration.
 */
export function buildButton(timeline: gsap.core.Timeline, button: HTMLElement, label: HTMLElement, at: number, scale = 1) {
  timeline
    .set(button, { "--a": 1 }, at)
    .fromTo(button, { "--g": 0 }, { "--g": 1, duration: BUTTON_FRAME * scale, ease: ENTRANCE_EASE }, at)
    .fromTo(button, { "--f": 0 }, { "--f": 1, duration: BUTTON_FILL * scale, ease: ENTRANCE_EASE }, at + 0.1 * scale)
    .fromTo(
      label,
      { x: BUTTON_LABEL_FROM, opacity: 0 },
      { x: 0, opacity: 1, duration: BUTTON_LABEL * scale, ease: ENTRANCE_EASE },
      at + 0.2 * scale,
    )
    .fromTo(button, { "--s": 0 }, { "--s": 1, duration: BUTTON_SHADOW * scale, ease: "power2.out" }, at + 0.34 * scale);
}

/** A bubble that pops in: it grows from 70% about its tail, rising 10 px, with a small overshoot, over 0.55 s. */
export const POP_DURATION = 0.55;
export function popIn(timeline: gsap.core.Timeline, bubble: HTMLElement, at: number) {
  timeline.fromTo(
    bubble,
    { opacity: 0, scale: 0.7, y: 10 },
    { opacity: 1, scale: 1, y: 0, duration: POP_DURATION, ease: "back.out(1.6)" },
    at,
  );
}

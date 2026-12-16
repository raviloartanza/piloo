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

/** Lines that rise, a row that slides in, and a button that builds (`DESIGN.md`, Effects), in seconds and pixels. */
export const RISE_DISTANCE = 36;
export const RISE_DURATION = 0.8;
export const RISE_STAGGER = 0.1;
export const SLIDE_DISTANCE = 56;
export const SLIDE_DURATION = 0.8;
export const SLIDE_STAGGER = 0.1;
/** When each part of a button starts, as seconds after the button's own start, and how long it takes. */
export const BUTTON_FRAME = { at: 0, duration: 0.5 };
export const BUTTON_FILL = { at: 0.1, duration: 0.6 };
export const BUTTON_LABEL = { at: 0.35, duration: 0.5 };
export const BUTTON_SHADOW = { at: 0.55, duration: 0.5 };
const BUTTON_LABEL_RISE = 12;

/** Lines that rise into place one after the other, each fading in. */
export function riseIn(timeline: gsap.core.Timeline, items: Element[], at: number) {
  timeline.fromTo(
    items,
    { y: RISE_DISTANCE, opacity: 0 },
    { y: 0, opacity: 1, duration: RISE_DURATION, ease: ENTRANCE_EASE, stagger: RISE_STAGGER },
    at,
  );
}

/** Rows that slide in from the right, one after the other, each fading in. */
export function slideIn(timeline: gsap.core.Timeline, items: Element[], at: number) {
  timeline.fromTo(
    items,
    { x: SLIDE_DISTANCE, opacity: 0 },
    { x: 0, opacity: 1, duration: SLIDE_DURATION, ease: ENTRANCE_EASE, stagger: SLIDE_STAGGER },
    at,
  );
}

/**
 * A button that builds itself: its frame opens from a thin line, its fill wipes in from the left,
 * its label rises into place, and its hard shadow drops in. While it builds, the layers stand in
 * for the real border and fill, which return when the unit ends. The shadow is the button's
 * `--btn-shadow-in` (the stylesheet turns it into an opacity), so only opacity and transform move.
 */
export function buildButton(
  timeline: gsap.core.Timeline,
  button: { button: Element; frame: Element; fill: Element; label: Element[] },
  at: number,
) {
  timeline
    .fromTo(
      button.frame,
      { scaleY: 0, opacity: 0, transformOrigin: "50% 50%" },
      { scaleY: 1, opacity: 1, duration: BUTTON_FRAME.duration, ease: ENTRANCE_EASE },
      at + BUTTON_FRAME.at,
    )
    .fromTo(
      button.fill,
      { scaleX: 0, transformOrigin: "0% 50%" },
      { scaleX: 1, duration: BUTTON_FILL.duration, ease: ENTRANCE_EASE },
      at + BUTTON_FILL.at,
    )
    .fromTo(
      button.label,
      { y: BUTTON_LABEL_RISE, opacity: 0 },
      { y: 0, opacity: 1, duration: BUTTON_LABEL.duration, ease: ENTRANCE_EASE },
      at + BUTTON_LABEL.at,
    )
    .fromTo(
      button.button,
      { "--btn-shadow-in": 0 },
      { "--btn-shadow-in": 1, duration: BUTTON_SHADOW.duration, ease: ENTRANCE_EASE },
      at + BUTTON_SHADOW.at,
    );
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

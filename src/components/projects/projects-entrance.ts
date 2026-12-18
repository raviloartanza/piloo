import { ENTRANCE_EASE } from "@/effects/entrance-choreography";
import { drawFrame } from "@/effects/line-drawing";

// The Projects entrance (`DESIGN.md`, Effects, Entrance Choreography): the cards' frames draw
// clockwise (Line Drawing), the cards slide in 0.1 s apart, the header strips fade in, the recording
// or the ASCII digits fade in and the digits type on; the counter fades in and counts, and the ticks
// come on one after another. This builds that timeline; `projects-unit.ts` runs it.

/** Seconds and pixels, as in `DESIGN.md`. */
export const SLIDE = 90;
export const SLIDE_DURATION = 0.9;
export const CARD_APART = 0.1;
/** Only the first five steps from the front are staggered; the cards beyond arrive with the fifth. */
export const STAGGERED = 5;
const BAR_AT = 0.15;
const BAR_DURATION = 0.5;
const FIELD_AT = 0.3;
const FIELD_DURATION = 0.6;
const DIGITS_AT = 0.35;
const DIGITS_DURATION = 0.9;
const COUNTER_AT = 0.05;
const COUNTER_FADE = 0.5;
const COUNT_DURATION = 0.7;
const TICKS_AT = COUNTER_AT + 0.1;
const TICKS_DURATION = 0.4;
const TICK_APART = 0.04;

/** One card that is on show: its box, its four frame strips, and the parts that fade in. */
export type EntranceCard = {
  card: object;
  strips: object[];
  /** The header strip, or null when the card has none to fade. */
  bar: object | null;
  /** The body: the recording, or the canvas of the digits. */
  field: object;
  /** The digits' typing, when the card is an empty slot. */
  art: { reveal: number } | null;
  /** Called when the frame is whole: the card's real border comes in. */
  framed: () => void;
};

export type EntranceParts = {
  /** The cards on show, the front one first. */
  cards: EntranceCard[];
  counter: object;
  ticks: object[];
  /** The front slot's number, and the number of slots, that the counter counts up to. */
  shown: number;
  total: number;
  /** Writes the counter's two figures. */
  write: (current: number, total: number) => void;
};

export function buildProjectsEntrance(timeline: gsap.core.Timeline, parts: EntranceParts) {
  parts.cards.forEach((part, k) => {
    const at = Math.min(k, STAGGERED) * CARD_APART;
    const whole = drawFrame(timeline, part.strips, at);
    timeline.fromTo(part.card, { translate: `${SLIDE}px 0px` }, { translate: "0px 0px", duration: SLIDE_DURATION, ease: ENTRANCE_EASE }, at);
    if (part.bar) {
      timeline.fromTo(part.bar, { opacity: 0 }, { opacity: 1, duration: BAR_DURATION, ease: "power2.out" }, at + BAR_AT);
    }
    timeline.fromTo(part.field, { opacity: 0 }, { opacity: 1, duration: FIELD_DURATION, ease: "power2.out" }, at + FIELD_AT);
    timeline.call(part.framed, [], whole);
    if (part.art) {
      timeline.fromTo(part.art, { reveal: 0 }, { reveal: 1, duration: DIGITS_DURATION, ease: "power1.inOut" }, at + DIGITS_AT);
    }
  });

  // The counter sits under the heading, so it begins with the cards. Its two figures count together.
  const count = { value: 0 };
  timeline.fromTo(parts.counter, { opacity: 0 }, { opacity: 1, duration: COUNTER_FADE, ease: "power2.out" }, COUNTER_AT);
  timeline.fromTo(
    count,
    { value: 0 },
    {
      value: 1,
      duration: COUNT_DURATION,
      ease: "power2.out",
      onUpdate: () => parts.write(Math.round(count.value * parts.shown), Math.round(count.value * parts.total)),
    },
    COUNTER_AT,
  );
  parts.ticks.forEach((tick, i) => {
    timeline.fromTo(tick, { opacity: 0 }, { opacity: 1, duration: TICKS_DURATION, ease: "power2.out" }, TICKS_AT + i * TICK_APART);
  });
  return timeline;
}

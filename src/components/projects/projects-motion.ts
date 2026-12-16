import { setupAsciiNumbers } from "@/effects/ascii-effect";
import { snap, watchDevicePixel } from "@/effects/device-pixels";
import { ENTRANCE_EASE, fadeIn } from "@/effects/entrance-choreography";
import { drawFrame, removeFrame } from "@/effects/line-drawing";
import { createUnit, gsap, onView, registerSetup } from "@/effects/motion-engine";
import { setupSwipeCarousel } from "@/effects/swipe-carousel";
import { setupTiltCard } from "@/effects/tilt-card";
import { countedText, pad } from "./counter";
import { SLOT_COUNT } from "./slots";

// The Projects carousel's motion: its effects wired to its markup, and its entrance (`DESIGN.md`,
// Effects: Entrance Choreography, Line Drawing). The entrance plays for the slots that are on
// screen when the section arrives; the others are already in their final state when swiped to.

/** Seconds and pixels, as in `DESIGN.md` (Effects): the slots slide 90 px over 0.9 s, 0.1 s apart. */
export const SLIDE_DISTANCE = 90;
export const SLIDE_DURATION = 0.9;
export const SLOT_STAGGER = 0.1;
/** The numbers type on over 0.9 s, the counter counts over 0.7 s. */
export const TYPE_DURATION = 0.9;
export const COUNT_DURATION = 0.7;
const FADE_DURATION = 0.5;
/** Seconds into a slot's entrance: the slot fades in under the frame, and its number types on. */
const CARD_AT = 0.15;
const TYPE_AT = 0.35;
/** Seconds into the entrance: the counter and the level bar come in with the first slot. */
const COUNTER_AT = 0.05;
const TICK_STAGGER = 0.04;
/** The slot's frame is the 2 px border `DESIGN.md` gives it (Layout and Spacing), on whole device pixels. */
const FRAME_THICKNESS = 2;

const onScreen = (element: Element) => {
  const { left, right } = element.getBoundingClientRect();
  return right > 0 && left < innerWidth;
};

/** Wires the carousel in `host`. Returns the cleanup. */
export function setupProjects(host: HTMLElement) {
  watchDevicePixel();
  const q = <T extends HTMLElement>(selector: string) => host.querySelector<T>(selector)!;
  const qa = <T extends HTMLElement>(selector: string) => [...host.querySelectorAll<T>(selector)];
  const stage = q("[data-stage]");
  const slots = qa("[data-slot]");
  const slides = qa("[data-slide]");
  const cards = qa("[data-card]");
  const canvases = qa<HTMLCanvasElement>("canvas");
  const ticks = qa("[data-tick]");
  const counter = q(".counter");
  const current = q("[data-current]");
  const total = q("[data-total]");
  const announce = q("[data-announce]");
  const parts = [...slides, ...cards, counter, ...ticks];

  // Kept across a setup that runs again, so a change of the FX switch says nothing.
  let announced = 0;

  return registerSetup(({ anim, ctx }) => {
    const cleanups: (() => void)[] = [];
    const ascii = setupAsciiNumbers(canvases, { animate: anim });
    cleanups.push(ascii.cleanup);

    // The counter, the level bar, and what a screen reader hears follow the slot in front.
    const show = (index: number) => {
      current.textContent = pad(index + 1);
      // Said when the slot in front changes, never at load.
      if (index !== announced) announce.textContent = `Slot ${index + 1} of ${SLOT_COUNT}`;
      announced = index;
      ticks.forEach((tick, order) => {
        tick.dataset.state = order < index ? "past" : order === index ? "current" : "ahead";
      });
    };
    const carousel = setupSwipeCarousel({ stage, slots, anim, ctx, onChange: show });
    cleanups.push(carousel.cleanup);
    if (anim) cards.forEach((card) => cleanups.push(setupTiltCard(card)));

    let running: gsap.core.Timeline | undefined;
    const unit = createUnit("projects-carousel", host, () => {
      // An entrance cut short must not finish later: it would show a carousel that has been put away.
      running?.kill();
      running = undefined;
      gsap.killTweensOf([...parts, ...ascii.numbers]);
      gsap.set(slides, { clearProps: "transform,willChange" });
      gsap.set([...cards, counter, ...ticks], { clearProps: "opacity,willChange" });
      slides.forEach(removeFrame);
      cards.forEach((card) => delete card.dataset.framed);
      ascii.numbers.forEach((art) => {
        art.rev = 1;
        art.invalidate();
      });
      show(carousel.index());
      total.textContent = pad(SLOT_COUNT);
    });

    const play = () =>
      ctx.add(() => {
        unit.begin();
        const seen = slots.map((slot, order) => ({ slot, order })).filter(({ slot }) => onScreen(slot));
        const timeline = gsap.timeline({ onComplete: unit.final });
        running = timeline;
        gsap.set([...seen.flatMap(({ order }) => [slides[order], cards[order]]), counter, ...ticks], {
          willChange: "transform, opacity",
        });

        seen.forEach(({ order }, place) => {
          const at = place * SLOT_STAGGER;
          const art = ascii.numbers[order];
          const whole = drawFrame(timeline, slides[order], at, { thickness: snap(FRAME_THICKNESS) });
          timeline
            .fromTo(slides[order], { x: SLIDE_DISTANCE }, { x: 0, duration: SLIDE_DURATION, ease: ENTRANCE_EASE }, at)
            .fromTo(cards[order], { opacity: 0 }, { opacity: 1, duration: FADE_DURATION, ease: ENTRANCE_EASE }, at + CARD_AT)
            .fromTo(art, { rev: 0 }, { rev: 1, duration: TYPE_DURATION, ease: "power1.inOut" }, at + TYPE_AT)
            // The frame is whole: the real border, dashed on an empty slot, takes over from the strips.
            .call(() => void (cards[order].dataset.framed = ""), undefined, whole);
          art.invalidate();
        });

        // The counter counts up beside the first slot, and the level bar's ticks come on one by one.
        const counted = { progress: 0 };
        fadeIn(timeline, counter, COUNTER_AT);
        timeline
          .fromTo(
            counted,
            { progress: 0 },
            {
              progress: 1,
              duration: COUNT_DURATION,
              ease: "power2.out",
              onUpdate: () => {
                const text = countedText(counted.progress, carousel.index(), SLOT_COUNT);
                current.textContent = text.current;
                total.textContent = text.total;
              },
            },
            COUNTER_AT,
          )
          .fromTo(ticks, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: ENTRANCE_EASE, stagger: TICK_STAGGER }, COUNTER_AT + 0.1);
      });

    // Focus that arrived before this code did: the carousel is shown whole at once, as a focusin would.
    if (!anim || host.contains(document.activeElement)) unit.final();
    if (anim) cleanups.push(onView(ctx, [{ unit, play }]));
    cleanups.push(unit.dispose);
    return () => cleanups.reverse().forEach((cleanup) => cleanup());
  });
}

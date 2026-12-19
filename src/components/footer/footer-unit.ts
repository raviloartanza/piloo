import { ENTRANCE_EASE } from "@/effects/entrance-choreography";
import { onFinePointer } from "@/effects/fine-pointer";
import { createUnit, gsap, onView, registerSetup } from "@/effects/motion-engine";
import { setupHoverScramble } from "@/effects/text-scramble";

// The footer as one unit (`DESIGN.md`, Effects, Entrance Choreography): its rule draws over 0.8 s,
// then its parts rise: the logo and the wordmark, the two columns, and the copyright line with its
// own rule. It plays when the footer's top reaches 88% of the viewport and each time it comes back
// into view. Its links scramble on hover (Text Scramble), on a fine pointer only.

/** Seconds into the timeline, as in the reference prototype. */
const RULE_DURATION = 0.8;
const FILL_DURATION = 0.6;
const BRAND_AT = 0.15;
const BRAND_APART = 0.07;
const COLUMNS_AT = 0.25;
const COLUMNS_APART = 0.08;
const RISE_DURATION = 0.6;
const RISE_FROM = 12;
const NOTE_RULE_AT = 0.45;
const NOTE_RULE_DURATION = 0.6;
const NOTE_AT = 0.55;
const NOTE_DURATION = 0.5;
const NOTE_FROM = 10;
/** What a timeline leaves on its targets, put back to the stylesheet's values by the final-state and reset functions. */
const PROPS = "transform,translate,opacity,visibility,willChange";

/** Sets the footer up on its server-rendered markup. Returns the cleanup. */
export function setupFooter(host: HTMLElement) {
  const all = (selector: string) => [...host.querySelectorAll<HTMLElement>(selector)];
  const fill = host.querySelector<HTMLElement>("[data-footer-fill]")!;
  const rule = host.querySelector<HTMLElement>("[data-footer-rule]")!;
  const brand = all("[data-footer-brand]");
  const columns = all("[data-footer-column]");
  const noteRule = host.querySelector<HTMLElement>("[data-note-rule]")!;
  const note = host.querySelector<HTMLElement>("[data-note-text]")!;
  const parts = [fill, rule, ...brand, ...columns, noteRule, note];

  return registerSetup(({ anim, ctx }) => {
    const stopScramble = onFinePointer(() => setupHoverScramble(host, () => ctx));
    let running: gsap.core.Timeline | undefined;

    /** Puts every part of the entrance back to the stylesheet's values and stops what is still running. */
    const clear = () => {
      running?.kill();
      running = undefined;
      gsap.killTweensOf(parts);
      gsap.set(parts, { clearProps: PROPS });
    };
    const unit = createUnit("footer", host, clear);

    if (!anim) {
      unit.final();
      return () => {
        stopScramble();
        unit.dispose();
      };
    }

    const play = () =>
      ctx.add(() => {
        const timeline = gsap.timeline({ onComplete: unit.final });
        timeline
          .fromTo(rule, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: RULE_DURATION, ease: ENTRANCE_EASE }, 0)
          .fromTo(fill, { opacity: 0 }, { opacity: 1, duration: FILL_DURATION, ease: "power2.out" }, 0)
          .fromTo(
            brand,
            { y: RISE_FROM, opacity: 0 },
            { y: 0, opacity: 1, duration: RISE_DURATION, ease: ENTRANCE_EASE, stagger: BRAND_APART },
            BRAND_AT,
          )
          .fromTo(
            columns,
            { y: RISE_FROM, opacity: 0 },
            { y: 0, opacity: 1, duration: RISE_DURATION, ease: ENTRANCE_EASE, stagger: COLUMNS_APART },
            COLUMNS_AT,
          )
          .fromTo(
            noteRule,
            { scaleX: 0, transformOrigin: "0 50%" },
            { scaleX: 1, duration: NOTE_RULE_DURATION, ease: ENTRANCE_EASE },
            NOTE_RULE_AT,
          )
          .fromTo(note, { y: NOTE_FROM, opacity: 0 }, { y: 0, opacity: 1, duration: NOTE_DURATION, ease: ENTRANCE_EASE }, NOTE_AT);
        running = timeline;
        gsap.set(parts, { willChange: "transform, opacity" });
        unit.begin();
      });

    const stopView = onView(ctx, [{ unit, play }]);
    return () => {
      stopView();
      stopScramble();
      unit.dispose();
    };
  });
}

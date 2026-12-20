import { setupDitherPanel } from "@/effects/1-bit-dithering";
import { buildButton, ENTRANCE_EASE, FADE_DURATION, handOverButton, takeBackButton } from "@/effects/entrance-choreography";
import { onFinePointer } from "@/effects/fine-pointer";
import { addFrame, drawFrame, removeFrame } from "@/effects/line-drawing";
import { riseLines } from "@/effects/masked-rise";
import { createUnit, gsap, motionOn, onView, registerSetup, type SplitText } from "@/effects/motion-engine";

// The Contacts panel as one unit (`DESIGN.md`, Effects, Entrance Choreography): the panel's 1 px
// frame draws (Line Drawing), the statement's lines rise, the paragraph is dealt by lines, the
// button builds, and the rows slide in with their dividers. It plays when the panel's top reaches
// 88% of the viewport and each time it comes back into view. The panel is also the host of the
// field (1-Bit Dithering) and of the rows' hover (Stripe Wipe).

/** Seconds into the timeline, as in `DESIGN.md`. */
const FRAME_DURATION = 0.6;
const DECK_AT = 0.1;
const DECK_DURATION = 0.7;
const FIELD_AT = 0.3;
const FIELD_OPACITY = 0.8;
const STATEMENT_AT = 0.3;
const STATEMENT_APART = 0.09;
const STATEMENT_DURATION = 0.7;
const STATEMENT_FROM = 140;
const LEAD_AT = 0.46;
const BUTTON_AT = 0.74;
const ROWS_AT = 0.35;
const ROW_LINKS_AT = 0.5;
const ROW_LINKS_APART = 0.1;
const ROW_LINKS_DURATION = 0.7;
const ROW_LINKS_FROM = 56;
const RULES_AT = 0.55;
const RULES_APART = 0.1;
const RULE_DURATION = 0.6;
/** What a timeline leaves on its targets, put back to the stylesheet's values by the final-state and reset functions. */
const PROPS = "transform,translate,opacity,visibility,willChange,--a,--g,--f,--s";

/** Sets the panel up on its server-rendered markup. Returns the cleanup. */
export function setupContacts(host: HTMLElement) {
  const part = <T extends HTMLElement>(selector: string) => host.querySelector<T>(selector)!;
  const deck = part("[data-deck]");
  const field = part<HTMLCanvasElement>("canvas[data-dither]");
  const lines = [...host.querySelectorAll<HTMLElement>("[data-line] > span")];
  const lead = part("[data-lead]");
  const button = part(".btn");
  const label = part(".btn .btn-in");
  const rows = part("[data-rows]");
  const links = [...host.querySelectorAll<HTMLElement>("[data-row] > a")];
  const rules = [...host.querySelectorAll<HTMLElement>("[data-row-rule]")].slice(1);

  return registerSetup(({ anim, ctx }) => {
    const stopField = setupDitherPanel(host, field, { animate: anim, active: () => host.dataset.entrance !== "run" });

    // The rows' hover, on a fine pointer only: its module loads only then.
    const stopWipe = onFinePointer(() => {
      let cancelled = false;
      let stop = () => {};
      void import("@/effects/stripe-wipe").then(({ setupStripeWipe }) => {
        if (!cancelled) stop = setupStripeWipe(links, () => host.dataset.entrance === "done" || !motionOn());
      });
      return () => {
        cancelled = true;
        stop();
      };
    });

    let running: gsap.core.Timeline | undefined;
    let split: SplitText | undefined;

    /**
     * Puts every part of the entrance back to the stylesheet's values and stops what is still running.
     * The button goes to its own border, fill, and shadow when the unit is done, and back to the start of its build otherwise.
     */
    const clear = (done: boolean) => {
      running?.kill();
      running = undefined;
      split?.revert();
      split = undefined;
      const parts = [deck, field, ...lines, lead, button, label, rows, ...links, ...rules];
      gsap.killTweensOf(parts);
      gsap.set(parts, { clearProps: PROPS });
      (done ? handOverButton : takeBackButton)(button);
      removeFrame(host);
    };
    const unit = createUnit("contacts-panel", host, clear);

    const stop = () => {
      stopField();
      stopWipe();
    };
    if (!anim) {
      unit.final();
      return () => {
        stop();
        unit.dispose();
      };
    }

    const play = () =>
      ctx.add(() => {
        const timeline = gsap.timeline({ onComplete: unit.final });
        // The frame draws over the panel's own border, which fades in with the panel.
        drawFrame(timeline, addFrame(host), 0, FRAME_DURATION);
        timeline
          .fromTo(deck, { opacity: 0 }, { opacity: 1, duration: DECK_DURATION, ease: "power2.out" }, DECK_AT)
          .fromTo(field, { opacity: 0 }, { opacity: FIELD_OPACITY, duration: DECK_DURATION, ease: "power2.out" }, FIELD_AT)
          .fromTo(
            lines,
            { yPercent: STATEMENT_FROM },
            { yPercent: 0, duration: STATEMENT_DURATION, ease: ENTRANCE_EASE, stagger: STATEMENT_APART },
            STATEMENT_AT,
          );
        split = riseLines(timeline, lead, LEAD_AT);
        buildButton(timeline, button, label, BUTTON_AT);
        timeline
          .fromTo(rows, { opacity: 0 }, { opacity: 1, duration: FADE_DURATION, ease: "power2.out" }, ROWS_AT)
          .fromTo(
            links,
            { x: ROW_LINKS_FROM, opacity: 0 },
            { x: 0, opacity: 1, duration: ROW_LINKS_DURATION, ease: ENTRANCE_EASE, stagger: ROW_LINKS_APART },
            ROW_LINKS_AT,
          );
        rules.forEach((rule, i) => {
          timeline.fromTo(
            rule,
            { scaleX: 0, transformOrigin: "0 50%" },
            { scaleX: 1, duration: RULE_DURATION, ease: ENTRANCE_EASE },
            RULES_AT + i * RULES_APART,
          );
        });
        running = timeline;
        // The button and its label get no `will-change`: see the hero's.
        gsap.set([deck, field, lead, rows, ...links], { willChange: "transform, opacity" });
        unit.begin();
      });

    const stopView = onView(ctx, [{ unit, play }]);
    return () => {
      stopView();
      stop();
      unit.dispose();
    };
  });
}

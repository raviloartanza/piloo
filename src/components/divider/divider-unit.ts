import { PRINT_DURATION, printDivider, seedOf, setupDivider } from "@/effects/ascii-divider";
import { createUnit, gsap, onView, registerSetup } from "@/effects/motion-engine";

// The divider between Projects and Contacts as one unit (`DESIGN.md`, Effects, Entrance
// Choreography): it prints from left to right over 0.9 s when its top reaches 88% of the viewport,
// and each time it comes back into view. The hero's divider prints inside the hero's own timeline
// (`hero-unit.ts`), so it is not a unit of its own.

/** This divider's place among the page's dividers, which gives it its skyline: the hero's is the first. */
const POSITION = 1;

/** Sets the divider up on its server-rendered markup. Returns the cleanup. */
export function setupSectionDivider(host: HTMLElement) {
  const canvas = host.querySelector("canvas")!;

  return registerSetup(({ anim, ctx }) => {
    const divider = setupDivider(canvas, { animate: anim, seed: seedOf(POSITION) });
    let running: gsap.core.Timeline | undefined;

    /** Prints it whole and stops what is still running. */
    const clear = () => {
      running?.kill();
      running = undefined;
      gsap.killTweensOf(divider);
      divider.reveal = 1;
      divider.paint();
    };
    const unit = createUnit("divider", host, clear);

    if (!anim) {
      unit.final();
      return () => {
        divider.stop();
        unit.dispose();
      };
    }

    const play = () =>
      ctx.add(() => {
        const timeline = gsap.timeline({ onComplete: unit.final });
        printDivider(timeline, divider, 0, PRINT_DURATION);
        running = timeline;
        unit.begin();
      });

    const stopView = onView(ctx, [{ unit, play }]);
    return () => {
      stopView();
      divider.stop();
      unit.dispose();
    };
  });
}

import { onFinePointer } from "@/effects/fine-pointer";
import { addFrame, removeFrame } from "@/effects/line-drawing";
import { createUnit, gsap, onView, registerSetup } from "@/effects/motion-engine";
import { pad, setupRingCarousel3d } from "@/effects/ring-carousel-3d";
import type { TiltCard } from "@/effects/tilt-card";
import { buildProjectsEntrance, type EntranceCard } from "./projects-entrance";

// The Projects body as one unit (`DESIGN.md`, Effects, Entrance Choreography): the counter, the tick
// bar, and the ring. It plays when the section's top reaches 88% of the viewport and each time it
// comes back into view.

/** What a timeline leaves on its targets, put back to the stylesheet's values by the final-state and reset functions. */
const PROPS = "transform,translate,opacity,visibility,willChange";

/** Sets the ring and its entrance up on the server-rendered markup. Returns the cleanup. */
export function setupProjects(host: HTMLElement) {
  const counter = host.querySelector<HTMLElement>("[data-counter]")!;
  const current = host.querySelector<HTMLElement>("[data-count-current]")!;
  const total = host.querySelector<HTMLElement>("[data-count-total]")!;
  const ticks = [...host.querySelectorAll<HTMLElement>("[data-ticks] > i")];
  const slots = [...host.querySelectorAll<HTMLElement>("[data-slot]")];
  const cards = slots.map((slot) => slot.querySelector<HTMLElement>(".card")!);
  const bars = cards.map((card) => card.querySelector<HTMLElement>(".card-bar")!);
  const fields = cards.map((card) => card.querySelector<HTMLElement>(".card-field")!);
  const totalText = total.textContent!;

  return registerSetup(({ anim, ctx }) => {
    // Tilt Card: every card is made one, on a fine pointer with motion on, and the ring switches on the one it has come to rest on at the front.
    let tilts: TiltCard[] = [];
    let restedOn = -1;
    const ring = setupRingCarousel3d(host, {
      flat: !anim,
      onRest(index) {
        tilts[restedOn]?.release();
        restedOn = index;
        tilts[index]?.enable();
      },
    });
    const stopTilt = anim
      ? onFinePointer(() => {
          let cancelled = false;
          void import("@/effects/tilt-card").then(({ setupTiltCard }) => {
            if (cancelled) return;
            tilts = cards.map((card) => setupTiltCard(card));
            tilts[restedOn]?.enable();
          });
          return () => {
            cancelled = true;
            tilts.forEach((tilt) => tilt.cleanup());
            tilts = [];
          };
        })
      : () => {};
    let running: gsap.core.Timeline | undefined;

    /** Shows the finished look at once and stops what is still running. */
    const finish = () => {
      running?.kill();
      running = undefined;
      const parts = [counter, ...ticks, ...cards, ...bars, ...fields];
      gsap.killTweensOf(parts);
      gsap.set(parts, { clearProps: PROPS });
      ring.arts.forEach((art) => {
        if (!art) return;
        art.reveal = 1;
        art.redraw();
      });
      cards.forEach((card) => {
        removeFrame(card);
        card.removeAttribute("data-framed");
      });
      current.textContent = pad(ring.index() + 1);
      total.textContent = totalText;
      counter.setAttribute("aria-live", "polite");
    };
    const unit = createUnit("ring", host, finish);

    if (!anim) {
      unit.final();
      return () => {
        stopTilt();
        ring.cleanup();
        unit.dispose();
      };
    }

    const onScreen = (slot: HTMLElement) => {
      const { left, right } = slot.getBoundingClientRect();
      return right > 0 && left < innerWidth;
    };
    const play = () =>
      ctx.add(() => {
        ring.relayout();
        // The counter's figures count: a screen reader is told where the ring stands when it stops.
        counter.setAttribute("aria-live", "off");
        const shown = ring.order().filter((i) => onScreen(slots[i]));
        const entering: EntranceCard[] = shown.map((i) => {
          const art = ring.arts[i];
          if (art) {
            art.reveal = 0;
            art.redraw();
          }
          return {
            card: cards[i],
            strips: addFrame(cards[i]),
            bar: bars[i],
            field: fields[i],
            art,
            framed: () => cards[i].setAttribute("data-framed", ""),
          };
        });
        unit.begin();
        gsap.set([...entering.flatMap((part) => [part.card, part.bar, part.field]), counter, ...ticks] as HTMLElement[], {
          willChange: "transform, opacity",
        });
        running = gsap.timeline({ onComplete: unit.final });
        buildProjectsEntrance(running, {
          cards: entering,
          counter,
          ticks,
          shown: ring.index() + 1,
          total: ticks.length,
          write: (now, all) => {
            current.textContent = pad(now);
            total.textContent = pad(all);
          },
        });
      });

    const stopView = onView(ctx, [{ unit, play }]);
    return () => {
      stopView();
      stopTilt();
      ring.cleanup();
      unit.dispose();
    };
  });
}

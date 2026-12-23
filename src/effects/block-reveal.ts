import { createUnit, gsap, onView, registerSetup } from "./motion-engine";

// Block Reveal (DESIGN.md, Effects) on a section heading: a Red block grows across the heading, covers it,
// and retracts to the right, while the section number counts up in its badge.

/** Seconds, as in `DESIGN.md` (Effects): the block grows, then retracts; the number counts. */
export const GROW = 0.36;
export const RETRACT = 0.46;
export const COUNT = 0.5;
const BADGE_RISE = 9;
const BADGE_START = 0.06;

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Sets up the reveal of one heading: `host` holds the badge (`[data-badge]`), the number to count
 * (`[data-count]`, whose value is the final text), the title (`h2`), and the block (`[data-block]`).
 * Returns the cleanup.
 */
export function setupBlockReveal(host: HTMLElement, name: string) {
  const badge = host.querySelector<HTMLElement>("[data-badge]")!;
  const count = host.querySelector<HTMLElement>("[data-count]")!;
  const title = host.querySelector<HTMLElement>("h2")!;
  const block = host.querySelector<HTMLElement>("[data-block]")!;
  const total = Number(count.dataset.count);
  const parts = [badge, title, block];

  return registerSetup(({ anim, ctx }) => {
    let running: gsap.core.Timeline | undefined;
    const unit = createUnit(name, host, () => {
      // A reveal cut short must not finish later: it would show a heading that has been put away.
      running?.kill();
      running = undefined;
      gsap.killTweensOf(parts);
      gsap.set([badge, title], { clearProps: "all" });
      gsap.set(block, { clearProps: "transform,transformOrigin" });
      count.textContent = count.dataset.count!;
    });

    const play = () =>
      ctx.add(() => {
        unit.begin();
        gsap.set([badge, title], { opacity: 0 });
        gsap.set(badge, { willChange: "transform, opacity" });
        gsap.set(block, { scaleX: 0, transformOrigin: "0% 50%" });
        count.textContent = pad(0);
        const counter = { value: 0 };
        running = gsap
          .timeline({ onComplete: unit.final })
          // The block grows over the heading, then the heading is put behind it and it retracts.
          .to(block, { scaleX: 1, duration: GROW, ease: "power2.inOut" }, 0)
          .set(title, { opacity: 1 }, GROW)
          .set(block, { transformOrigin: "100% 50%" }, GROW)
          .to(block, { scaleX: 0, duration: RETRACT, ease: "power2.inOut" }, GROW)
          // The number counts up in its badge alongside.
          .fromTo(
            badge,
            { opacity: 0, y: BADGE_RISE },
            { opacity: 1, y: 0, duration: COUNT, ease: "power3.out" },
            BADGE_START,
          )
          .to(
            counter,
            {
              value: total,
              duration: COUNT,
              ease: "power2.out",
              snap: { value: 1 },
              onUpdate: () => void (count.textContent = pad(counter.value)),
            },
            BADGE_START,
          );
      });

    if (!anim) {
      unit.final();
      return unit.dispose;
    }
    const stop = onView(ctx, [{ unit, play }]);
    return () => {
      stop();
      unit.dispose();
    };
  });
}

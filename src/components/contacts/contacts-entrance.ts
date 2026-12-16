import { buildButton, riseIn, slideIn } from "@/effects/entrance-choreography";
import { createUnit, gsap, onView, registerSetup } from "@/effects/motion-engine";

/** Seconds into the entrance: the statement and lead rise, the button builds, the rows slide in. */
const BUTTON_AT = 0.3;
const ROWS_AT = 0.15;

/**
 * The entrance of the Contacts panel (`DESIGN.md`, Entrance Choreography): the statement's lines
 * and the lead rise, the Start a project button builds, and the rows slide in. It plays each time
 * the panel comes into view and returns to its start state once wholly out of view (`DESIGN.md`,
 * Motion, Replay). Returns the cleanup.
 */
export function setupContactsEntrance(panel: HTMLElement) {
  const lines = [...panel.querySelectorAll("[data-line]")];
  const rows = [...panel.querySelectorAll("[data-row]")];
  const buttons = [...panel.querySelectorAll<HTMLElement>(".btn")].map((button) => ({
    button,
    frame: button.querySelector("[data-btn-frame]")!,
    fill: button.querySelector("[data-btn-fill]")!,
    label: [...button.querySelectorAll("[data-btn-label], [data-icon]")],
  }));
  // The button's own element is not among them: the pull of a Magnetic Button moves it.
  const parts = [...lines, ...rows, ...buttons.flatMap(({ frame, fill, label }) => [frame, fill, ...label])];

  return registerSetup(({ anim, ctx }) => {
    let running: gsap.core.Timeline | undefined;
    const unit = createUnit("contacts-panel", panel, () => {
      // An entrance cut short must not finish later: it would show a panel that has been put away.
      running?.kill();
      running = undefined;
      gsap.killTweensOf(parts);
      gsap.set(parts, { clearProps: "all" });
      buttons.forEach(({ button }) => button.style.removeProperty("--btn-shadow-in"));
    });

    const play = () =>
      ctx.add(() => {
        unit.begin();
        gsap.set(parts, { willChange: "transform, opacity" });
        running = gsap.timeline({ onComplete: unit.final });
        riseIn(running, lines, 0);
        buttons.forEach((button) => buildButton(running!, button, BUTTON_AT));
        slideIn(running, rows, ROWS_AT);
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

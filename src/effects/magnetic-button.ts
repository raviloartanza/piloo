import { gsap, registerSetup } from "./motion-engine";
import { unitReady } from "./unit-ready";

// Magnetic Button (TOOLKIT.md): on a mouse or trackpad, a button drifts a short way toward the
// pointer while the pointer is near, its label a little further than its body, and settles back
// when the pointer leaves. Only `transform` moves; the button's layout box stays where it is.
//
// The pull is written as custom properties (`--pull-x`, `--pull-y` on the button, `--label-x`,
// `--label-y` on its label) that the stylesheet's `transform` reads under `[data-magnetic]`. It is
// not written as GSAP's own `x` and `y`: GSAP folds the element's CSS `translate` into its
// transform the first time it moves it, and the button's lift on hover and press is that property.

/** How far from the button's edge the pull reaches, in px. */
export const MARGIN = 56;
/** The share of the pointer's distance from the centre the button follows, and the most it moves, in px. */
const STRENGTH = { x: 0.26, y: 0.3 };
export const MAX_PULL = { x: 12, y: 9 };
/** The label moves this much more than the body, so it travels further. */
export const LABEL_SHARE = 0.6;
const FOLLOW = { duration: 0.35, ease: "power3" };

/** Where the body is pulled to, given the pointer's offset from the button's centre. */
export function pullFor(pointer: { dx: number; dy: number }, box: { width: number; height: number }) {
  const near = Math.abs(pointer.dx) < box.width / 2 + MARGIN && Math.abs(pointer.dy) < box.height / 2 + MARGIN;
  if (!near) return { x: 0, y: 0 };
  const clamp = (value: number, most: number) => Math.max(-most, Math.min(most, value));
  return { x: clamp(pointer.dx * STRENGTH.x, MAX_PULL.x), y: clamp(pointer.dy * STRENGTH.y, MAX_PULL.y) };
}

/** Sets up the pull on one `.btn`. With motion off nothing is set up: the button stays plain. Returns the cleanup. */
export function setupMagneticButton(button: HTMLElement) {
  return registerSetup(({ anim }) => {
    if (!anim) return;
    const label = button.querySelector<HTMLElement>("[data-btn-in]");
    button.setAttribute("data-magnetic", "");
    gsap.set(button, { "--pull-x": 0, "--pull-y": 0 });
    if (label) gsap.set(label, { "--label-x": 0, "--label-y": 0 });
    const body = { x: gsap.quickTo(button, "--pull-x", FOLLOW), y: gsap.quickTo(button, "--pull-y", FOLLOW) };
    const text = label && { x: gsap.quickTo(label, "--label-x", FOLLOW), y: gsap.quickTo(label, "--label-y", FOLLOW) };

    const pull = (x: number, y: number) => {
      body.x(x);
      body.y(y);
      text?.x(x * LABEL_SHARE);
      text?.y(y * LABEL_SHARE);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !unitReady(button)) return pull(0, 0);
      const box = button.getBoundingClientRect();
      // From the centre the button has at rest: its own pull is part of where it is now.
      const centre = {
        x: box.left + box.width / 2 - (Number(gsap.getProperty(button, "--pull-x")) || 0),
        y: box.top + box.height / 2 - (Number(gsap.getProperty(button, "--pull-y")) || 0),
      };
      const { x, y } = pullFor({ dx: event.clientX - centre.x, dy: event.clientY - centre.y }, box);
      pull(x, y);
    };
    const release = () => pull(0, 0);
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);

    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", release);
      gsap.killTweensOf([button, label]);
      gsap.set([button, label].filter(Boolean), { clearProps: "--pull-x,--pull-y,--label-x,--label-y" });
      button.removeAttribute("data-magnetic");
    };
  });
}

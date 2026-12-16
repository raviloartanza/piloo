import { gsap } from "./motion-engine";

// Line Drawing (TOOLKIT.md), the frame form: four `aria-hidden` strips on the edges of a box scale
// from 0 to 1, each from the corner where the one before ends, then fade while the box's own border
// fades in; the caller shows that border at the moment `drawFrame` returns.

/** Seconds, as in `DESIGN.md` (Effects, Line Drawing): each side takes 0.5 s, 0.11 s after the one before. */
export const SIDE_DURATION = 0.5;
export const SIDE_GAP = 0.11;
/** The strips fade into the real border over this time (`DESIGN.md`: the real border takes over in 0.35 s). */
export const HANDOVER = 0.35;
const FRAME_EASE = "power3.out";

const SIDES = [
  { side: "top", prop: "scaleX", origin: "0% 50%" },
  { side: "right", prop: "scaleY", origin: "50% 0%" },
  { side: "bottom", prop: "scaleX", origin: "100% 50%" },
  { side: "left", prop: "scaleY", origin: "50% 100%" },
] as const;

/** When and how each side draws, clockwise from the top, for a frame that starts at `at` seconds. */
export function frameSchedule(at: number, duration = SIDE_DURATION) {
  return SIDES.map((side, order) => ({ ...side, at: at + order * SIDE_GAP, duration }));
}

export type FrameOptions = {
  /** The strips' thickness in CSS pixels: the frame's own. */
  thickness: number;
  /** Seconds each side takes. */
  duration?: number;
};

const place = (side: (typeof SIDES)[number]["side"], thickness: number) => {
  const size = `${thickness}px`;
  if (side === "top") return { left: "0", right: "0", top: "0", height: size };
  if (side === "bottom") return { left: "0", right: "0", bottom: "0", height: size };
  if (side === "left") return { top: "0", bottom: "0", left: "0", width: size };
  return { top: "0", bottom: "0", right: "0", width: size };
};

/**
 * Adds the four strips on the edges of `box`, which must be positioned, and the tweens that draw
 * them to `timeline` from `at`. Returns the time at which the frame is whole, when the box's own
 * frame takes over. `removeFrame` takes the strips away.
 */
export function drawFrame(timeline: gsap.core.Timeline, box: HTMLElement, at: number, options: FrameOptions) {
  const { thickness, duration = SIDE_DURATION } = options;
  const strips = frameSchedule(at, duration).map(({ side, prop, origin, at: start }) => {
    const strip = document.createElement("i");
    strip.setAttribute("aria-hidden", "true");
    strip.dataset.frameStrip = side;
    Object.assign(strip.style, {
      position: "absolute",
      zIndex: "3",
      pointerEvents: "none",
      background: "var(--color-line)",
      willChange: "transform, opacity",
      ...place(side, thickness),
    });
    box.append(strip);
    timeline.fromTo(strip, { [prop]: 0, transformOrigin: origin }, { [prop]: 1, duration, ease: FRAME_EASE }, start);
    return strip;
  });
  const whole = at + (SIDES.length - 1) * SIDE_GAP + duration;
  timeline.to(strips, { opacity: 0, duration: HANDOVER, ease: "power1.out" }, whole);
  return whole;
}

/** Takes the strips of `drawFrame` away. */
export function removeFrame(box: HTMLElement) {
  box.querySelectorAll(":scope > [data-frame-strip]").forEach((strip) => strip.remove());
}

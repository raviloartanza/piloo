import { ENTRANCE_EASE } from "./entrance-choreography";
import "./line-drawing.css";

// Line Drawing (DESIGN.md, Effects), the frame form: a thin frame draws itself clockwise round a box, then
// hands over to the box's real border. Four `aria-hidden` strips on the box's edges scale from 0 to
// 1, each from the corner where the one before ends. Only `transform` and `opacity` change.

/** Seconds, as in `DESIGN.md` (Effects, Line Drawing): sides 0.11 s apart, 0.5 s each, the border takes over in 0.35 s. */
export const SIDE_APART = 0.11;
export const SIDE_DURATION = 0.5;
export const HANDOVER = 0.35;

/** The scaled axis of the top, right, bottom, and left strips. */
const SIDES = [
  ["top", "scaleX"],
  ["right", "scaleY"],
  ["bottom", "scaleX"],
  ["left", "scaleY"],
] as const;

/** Adds the four strips to `host`, which carries the box's border. They are the host's last children. */
export function addFrame(host: Element) {
  return SIDES.map(([side]) => {
    const strip = document.createElement("i");
    strip.className = `frame-strip frame-strip-${side}`;
    strip.setAttribute("aria-hidden", "true");
    host.append(strip);
    return strip;
  });
}

/** Takes the strips away. */
export const removeFrame = (host: Element) => host.querySelectorAll(":scope > .frame-strip").forEach((strip) => strip.remove());

/**
 * Draws the frame of `strips` (from `addFrame`) into `timeline` from `at`, then fades them over
 * `HANDOVER`. Returns when the frame is whole, which is when the caller brings the real border in.
 */
export function drawFrame(timeline: gsap.core.Timeline, strips: object[], at: number, duration = SIDE_DURATION) {
  SIDES.forEach(([, axis], i) => {
    timeline.fromTo(strips[i], { [axis]: 0 }, { [axis]: 1, duration, ease: ENTRANCE_EASE }, at + i * SIDE_APART);
  });
  const whole = at + 3 * SIDE_APART + duration;
  timeline.to(strips, { opacity: 0, duration: HANDOVER, ease: "power1.out" }, whole);
  return whole;
}

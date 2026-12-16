import { gsap } from "./motion-engine";

// Tilt Card (TOOLKIT.md): on a hovering fine pointer a card turns a few degrees toward the pointer
// and springs back flat when the pointer leaves. The card's stylesheet reads the angles as `--rx`
// and `--ry` while `data-tilting` is set, so at rest the card carries no 3D transform and its
// edges stay on whole device pixels.

/** Degrees, at the card's edge (`DESIGN.md`, Effects: a project slot tilts at most 6 degrees). */
export const MAX_TILT = 6;
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/** Seconds the card takes to follow the pointer and to settle flat again. */
const FOLLOW = 0.45;

const limit = (value: number, max: number) => Math.min(max, Math.max(-max, value));

/**
 * The angles for a pointer at (`px`, `py`) in the card, each from 0 at the card's left and top
 * edge to 1 at its right and bottom edge: the edge the pointer is over turns away, never past `max`.
 */
export function tiltAngles(px: number, py: number, max = MAX_TILT) {
  return { rx: limit((0.5 - py) * 2 * max, max), ry: limit((px - 0.5) * 2 * max, max) };
}

/**
 * Makes `card` tilt, only under a hovering fine pointer. Call it inside the motion engine's setup,
 * and only while motion is on. Returns the cleanup.
 *
 * The pointer is read on `area`, the box the card sits in (its own parent by default), which does
 * not tilt: a tilted card's edge moves away from a pointer resting on it, and the card would
 * flatten, find the pointer again, and tilt again, over and over.
 */
export function setupTiltCard(card: HTMLElement, max = MAX_TILT, area: HTMLElement = card.parentElement ?? card) {
  if (!matchMedia(FINE_POINTER).matches) return () => {};

  const angles = { rx: 0, ry: 0 };
  let hovering = false;
  const write = () => {
    card.style.setProperty("--rx", `${angles.rx.toFixed(2)}deg`);
    card.style.setProperty("--ry", `${angles.ry.toFixed(2)}deg`);
  };
  const settled = () => {
    if (hovering) return;
    card.removeAttribute("data-tilting");
    card.style.removeProperty("--rx");
    card.style.removeProperty("--ry");
  };
  const follow = { duration: FOLLOW, ease: "power3.out", onUpdate: write };
  const toX = gsap.quickTo(angles, "rx", follow);
  const toY = gsap.quickTo(angles, "ry", { ...follow, onComplete: settled });

  const abort = new AbortController();
  const { signal } = abort;
  area.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      const box = area.getBoundingClientRect();
      hovering = true;
      card.setAttribute("data-tilting", "");
      const { rx, ry } = tiltAngles((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, max);
      toX(rx);
      toY(ry);
    },
    { signal },
  );
  area.addEventListener(
    "pointerleave",
    () => {
      hovering = false;
      toX(0);
      toY(0);
    },
    { signal },
  );
  return () => {
    abort.abort();
    hovering = false;
    gsap.killTweensOf(angles);
    settled();
  };
}

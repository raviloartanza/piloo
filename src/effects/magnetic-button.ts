import { gsap, motionOn } from "./motion-engine";

// Magnetic Button (TOOLKIT.md): a button drifts a short way toward a mouse pointer that is near it,
// and its label a little further, then springs back. It is written as two custom properties the
// button's `transform` reads (`--mx`, `--my`), so nothing around it moves. This module loads only
// under a fine hovering pointer (`docs/ARCHITECTURE.md`, Loading order).

/** Pixels, as in `DESIGN.md` (Effects): the pull is a share of the offset, at most this far. */
export const PULL_X = 0.26;
export const PULL_Y = 0.3;
export const MAX_X = 12;
export const MAX_Y = 9;
/** The pointer pulls the button from this far outside its edge. */
export const MARGIN = 56;
/** How quickly the button follows its target, per second: it closes `1 - exp(-FOLLOW * dt)` of the gap in a frame. */
export const FOLLOW = 14;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** The pull of a pointer `offset` pixels from a button's centre; nothing beyond the margin. */
export function pullFor(offset: { dx: number; dy: number }, size: { width: number; height: number }) {
  const near = Math.abs(offset.dx) < size.width / 2 + MARGIN && Math.abs(offset.dy) < size.height / 2 + MARGIN;
  if (!near) return { x: 0, y: 0 };
  return { x: clamp(offset.dx * PULL_X, -MAX_X, MAX_X), y: clamp(offset.dy * PULL_Y, -MAX_Y, MAX_Y) };
}

/** `value` a frame of `dt` seconds later, on its way to `target`. */
export const follow = (value: number, target: number, dt: number) => value + (target - value) * (1 - Math.exp(-FOLLOW * dt));

type Magnet = { element: HTMLElement; x: number; y: number; targetX: number; targetY: number; moving: boolean };

const magnets = new Set<Magnet>();
const pointer = { x: -9999, y: -9999, inside: false, type: "mouse" };

const track = (event: PointerEvent) => {
  pointer.type = event.pointerType;
  pointer.inside = true;
  pointer.x = event.clientX;
  pointer.y = event.clientY;
};
const leave = () => void (pointer.inside = false);

function tick(_time: number, deltaMs: number) {
  const dt = Math.min(0.05, deltaMs / 1000);
  const live = motionOn() && pointer.inside && pointer.type === "mouse";
  for (const magnet of magnets) {
    if (live) {
      const box = magnet.element.getBoundingClientRect();
      const pull = pullFor(
        { dx: pointer.x - (box.left + box.width / 2), dy: pointer.y - (box.top + box.height / 2) },
        box,
      );
      magnet.targetX = pull.x;
      magnet.targetY = pull.y;
    } else {
      magnet.targetX = 0;
      magnet.targetY = 0;
    }
    const at = magnet.element.style;
    if (Math.abs(magnet.x - magnet.targetX) < 0.02 && Math.abs(magnet.y - magnet.targetY) < 0.02 && magnet.targetX === 0 && magnet.targetY === 0) {
      // At rest: nothing to write, and the layer is let go.
      if (magnet.moving) {
        magnet.moving = false;
        magnet.x = magnet.y = 0;
        at.removeProperty("--mx");
        at.removeProperty("--my");
        at.removeProperty("will-change");
      }
      continue;
    }
    if (!magnet.moving) {
      magnet.moving = true;
      at.willChange = "transform";
    }
    magnet.x = follow(magnet.x, magnet.targetX, dt);
    magnet.y = follow(magnet.y, magnet.targetY, dt);
    at.setProperty("--mx", `${magnet.x.toFixed(2)}px`);
    at.setProperty("--my", `${magnet.y.toFixed(2)}px`);
  }
}

function listen() {
  addEventListener("pointermove", track, { passive: true });
  addEventListener("pointerdown", track, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  addEventListener("blur", leave);
  gsap.ticker.add(tick);
}

function unlisten() {
  removeEventListener("pointermove", track);
  removeEventListener("pointerdown", track);
  document.documentElement.removeEventListener("pointerleave", leave);
  removeEventListener("blur", leave);
  gsap.ticker.remove(tick);
  pointer.inside = false;
}

/** Makes `element` magnetic: it reads `--mx` and `--my` in its transform. Returns the cleanup. */
export function setupMagneticButton(element: HTMLElement) {
  const magnet: Magnet = { element, x: 0, y: 0, targetX: 0, targetY: 0, moving: false };
  if (magnets.size === 0) listen();
  magnets.add(magnet);
  return () => {
    magnets.delete(magnet);
    element.style.removeProperty("--mx");
    element.style.removeProperty("--my");
    element.style.removeProperty("will-change");
    if (magnets.size === 0) unlisten();
  };
}

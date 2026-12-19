import { gsap, motionOn } from "./motion-engine";

// Tilt Card (TOOLKIT.md): a card leans a few degrees toward a mouse pointer, the edge nearest the
// pointer dipping away, while a faint glare follows the pointer across its face; the lean is smoothed
// and the card goes flat again when the pointer leaves. The angles are two custom properties
// (`--rx`, `--ry`) and the glare's place two more (`--gx`, `--gy`), which `projects.css` reads while
// the card carries `data-tilting`; at rest it carries none and has no transform at all. This module
// loads only under a fine hovering pointer (`docs/ARCHITECTURE.md`, Loading order).

/** Degrees, as in `DESIGN.md` (Effects, Ring Carousel 3D): a card with a link in it leans at most this far. */
export const MAX_DEGREES = 6;
/** How quickly the lean follows the pointer, per second: it closes `1 - exp(-FOLLOW * dt)` of the gap in a frame. */
export const FOLLOW = 13;
/** The same when the ring starts to move and the card has to be flat at once: about 110 ms. */
export const FOLLOW_FLAT = 42;
/** An angle this near its target (degrees) has arrived. */
const ARRIVED = 0.02;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** The angles about the horizontal axis (`x`) and the vertical one (`y`) for a pointer at (`px`, `py`), 0 to 1 across the card. */
export function tiltFor(px: number, py: number, max = MAX_DEGREES) {
  return { x: clamp((0.5 - py) * 2, -1, 1) * max, y: clamp((px - 0.5) * 2, -1, 1) * max };
}

/** `value` a frame of `dt` seconds later, on its way to `target`. */
export const followTilt = (value: number, target: number, dt: number, rate: number) =>
  value + (target - value) * (1 - Math.exp(-rate * dt));

export type TiltCard = {
  /** Lets the card lean toward a pointer. A card starts switched off: the ring switches on the one that has come to rest at the front. */
  enable(): void;
  /** Switches the card off and eases it flat. */
  release(): void;
  cleanup(): void;
};

type Tilt = {
  card: HTMLElement;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  hover: boolean;
  off: boolean;
  flat: boolean;
};

// One loop for every card, on the page's ticker only while a card is moving.
const moving = new Set<Tilt>();
let awake = false;

function tick(_time: number, deltaMs: number) {
  const dt = Math.min(0.05, deltaMs / 1000);
  for (const tilt of moving) {
    const rate = tilt.flat ? FOLLOW_FLAT : FOLLOW;
    tilt.x = followTilt(tilt.x, tilt.targetX, dt, rate);
    tilt.y = followTilt(tilt.y, tilt.targetY, dt, rate);
    const arrived = Math.abs(tilt.x - tilt.targetX) < ARRIVED && Math.abs(tilt.y - tilt.targetY) < ARRIVED;
    if (arrived) {
      tilt.x = tilt.targetX;
      tilt.y = tilt.targetY;
    }
    const at = tilt.card.style;
    at.setProperty("--rx", `${tilt.x.toFixed(2)}deg`);
    at.setProperty("--ry", `${tilt.y.toFixed(2)}deg`);
    if (!arrived) continue;
    moving.delete(tilt);
    // Flat and the pointer gone: the card lets go of its transform.
    if (!tilt.hover) clear(tilt);
  }
  if (!moving.size) sleep();
}

function wake(tilt: Tilt) {
  moving.add(tilt);
  if (awake) return;
  awake = true;
  gsap.ticker.add(tick);
}

function sleep() {
  if (!awake) return;
  awake = false;
  gsap.ticker.remove(tick);
}

/** Puts the card back to no transform at all. */
function clear(tilt: Tilt) {
  tilt.x = tilt.y = tilt.targetX = tilt.targetY = 0;
  tilt.flat = false;
  tilt.card.removeAttribute("data-tilting");
  tilt.card.style.removeProperty("--rx");
  tilt.card.style.removeProperty("--ry");
  tilt.card.style.removeProperty("--gx");
  tilt.card.style.removeProperty("--gy");
}

/**
 * Makes `card` a Tilt Card, switched off until `enable` is called. The glare is an `aria-hidden`
 * child the module adds and removes. A touch, a pen, and a page with motion off never tilt it.
 */
export function setupTiltCard(card: HTMLElement, { max = MAX_DEGREES } = {}): TiltCard {
  const glare = document.createElement("span");
  glare.className = "card-glare";
  glare.setAttribute("aria-hidden", "true");
  card.append(glare);
  const tilt: Tilt = { card, x: 0, y: 0, targetX: 0, targetY: 0, hover: false, off: true, flat: false };

  const onMove = (event: PointerEvent) => {
    if (tilt.off || event.pointerType !== "mouse" || !motionOn()) return;
    // The pointer's place on the card's own face: its size is the layout size, and its centre the leaned box's centre. The leaned
    // box is larger at the near edge, so measuring the pointer against it would move the place as the card leans, and feed back into the lean.
    const box = card.getBoundingClientRect();
    const width = card.offsetWidth;
    const height = card.offsetHeight;
    const px = (event.clientX - (box.left + box.width / 2 - width / 2)) / width;
    const py = (event.clientY - (box.top + box.height / 2 - height / 2)) / height;
    const angles = tiltFor(px, py, max);
    tilt.hover = true;
    tilt.flat = false;
    tilt.targetX = angles.x;
    tilt.targetY = angles.y;
    card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    card.setAttribute("data-tilting", "");
    wake(tilt);
  };
  const onLeave = () => {
    tilt.hover = false;
    if (!card.hasAttribute("data-tilting")) return;
    tilt.targetX = tilt.targetY = 0;
    wake(tilt);
  };
  card.addEventListener("pointermove", onMove);
  card.addEventListener("pointerleave", onLeave);

  return {
    enable() {
      tilt.off = false;
    },
    release() {
      tilt.off = true;
      tilt.hover = false;
      if (!card.hasAttribute("data-tilting")) return;
      tilt.targetX = tilt.targetY = 0;
      tilt.flat = true;
      wake(tilt);
    },
    cleanup() {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      moving.delete(tilt);
      if (!moving.size) sleep();
      clear(tilt);
      glare.remove();
    },
  };
}

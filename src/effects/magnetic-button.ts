import type { Plan } from "@/background/frame-plan";
import { motionOn, subscribeMotion } from "./motion-engine";
import { createTickerLoop } from "./ticker-host";

// Magnetic Button (DESIGN.md, Effects): a button drifts a short way toward a mouse pointer that is near it,
// and its label a little further, then springs back. It is written as two custom properties the
// button's `transform` reads (`--mx`, `--my`), so nothing around it moves. This module loads only
// under a fine hovering pointer (`docs/ARCHITECTURE.md`, Loading order).
//
// Its frames ride the page's ticker (`createTickerLoop`) only while a button is on its way to where
// the pointer pulls it. A pointer that moves, a scroll, a resize, or a change of motion wakes the
// loop, and it runs until every button has arrived. A frame reads nothing from the page and makes no
// object: where a button stands is read in the handlers of the pointer, the resize, and the button's
// own transitions (at most every `REMEASURE` s), and a scroll moves it by arithmetic.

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

/** Whether a pointer `dx` and `dy` pixels from a button's centre is within the margin of its edge. */
export const isNear = (dx: number, dy: number, width: number, height: number) =>
  Math.abs(dx) < width / 2 + MARGIN && Math.abs(dy) < height / 2 + MARGIN;

/** The pull along each axis of a pointer that is near: a share of its offset from the centre, at most this far. (Numbers, so a frame makes no object.) */
export const pullX = (dx: number) => clamp(dx * PULL_X, -MAX_X, MAX_X);
export const pullY = (dy: number) => clamp(dy * PULL_Y, -MAX_Y, MAX_Y);

/** `value` a frame of `dt` seconds later, on its way to `target`. */
export const follow = (value: number, target: number, dt: number) => value + (target - value) * (1 - Math.exp(-FOLLOW * dt));

type Magnet = {
  element: HTMLElement;
  /** How far the button is pulled now, and where the pointer pulls it. */
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  moving: boolean;
  /** The button's centre in the page, without its own pull, and its size: read when the pointer or the page asks (`measure`). */
  centreX: number;
  centreY: number;
  width: number;
  height: number;
  measuredAt: number;
};

/** A button's box is read again after this long (ms) when the pointer moves: a transition or an entrance may have moved it. */
const REMEASURE = 100;
/** Closer to its target than this (px), a button has arrived: it is set on it, and its frames stop. (Far below the 0.01 px that its two written decimals show.) */
const ARRIVED = 0.0002;
/** Closer to nothing than this (px), a button that nothing pulls is back where it began. */
const HOME = 0.02;

const magnets: Magnet[] = [];
const pointer = { x: -9999, y: -9999, inside: false, type: "mouse" };
/** Whether motion is on, kept here so a frame asks the motion engine nothing. */
let motion = false;
/** The pointer, the page, or the motion changed since the loop last ran: it runs at least one frame. */
let poked = false;

/** Reads where `magnet` stands in the page. Never in a frame. */
function measure(magnet: Magnet) {
  const box = magnet.element.getBoundingClientRect();
  magnet.centreX = box.left + box.width / 2 + scrollX - magnet.x;
  magnet.centreY = box.top + box.height / 2 + scrollY - magnet.y;
  magnet.width = box.width;
  magnet.height = box.height;
  magnet.measuredAt = performance.now();
}

/** Whether the button has no further to go. */
const arrived = (magnet: Magnet) => magnet.x === magnet.targetX && magnet.y === magnet.targetY;

/** One frame: where the pointer pulls each button now, and a step toward it. The pull moves the button, which moves the pull. */
function step(dt: number) {
  const live = motion && pointer.inside && pointer.type === "mouse";
  poked = false;
  for (let i = 0; i < magnets.length; i++) {
    const magnet = magnets[i];
    magnet.targetX = magnet.targetY = 0;
    if (live) {
      const dx = pointer.x - (magnet.centreX - scrollX + magnet.x);
      const dy = pointer.y - (magnet.centreY - scrollY + magnet.y);
      if (isNear(dx, dy, magnet.width, magnet.height)) {
        magnet.targetX = pullX(dx);
        magnet.targetY = pullY(dy);
      }
    }
    const at = magnet.element.style;
    if (magnet.targetX === 0 && magnet.targetY === 0 && Math.abs(magnet.x) < HOME && Math.abs(magnet.y) < HOME) {
      // At rest: nothing to write, and the layer is let go.
      magnet.x = magnet.y = 0;
      if (magnet.moving) {
        magnet.moving = false;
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
    if (Math.abs(magnet.x - magnet.targetX) < ARRIVED && Math.abs(magnet.y - magnet.targetY) < ARRIVED) {
      magnet.x = magnet.targetX;
      magnet.y = magnet.targetY;
    }
    at.setProperty("--mx", `${magnet.x.toFixed(2)}px`);
    at.setProperty("--my", `${magnet.y.toFixed(2)}px`);
  }
}

/** The loop draws after a change, and while a button is on its way. */
function plan(): Plan {
  if (poked) return "run";
  for (let i = 0; i < magnets.length; i++) if (!arrived(magnets[i])) return "run";
  return "rest";
}

const loop = createTickerLoop("magnetic-button", plan, step);

function poke() {
  poked = true;
  loop.wake();
}

/** Whether a pointer at its place now has anything to do with a button: one is pulled already, or the pointer is near one. */
function engages(mouse: boolean) {
  for (let i = 0; i < magnets.length; i++) {
    const magnet = magnets[i];
    if (magnet.moving) return true;
    if (!mouse) continue;
    const dx = pointer.x - (magnet.centreX - scrollX + magnet.x);
    const dy = pointer.y - (magnet.centreY - scrollY + magnet.y);
    if (isNear(dx, dy, magnet.width, magnet.height)) return true;
  }
  return false;
}

const track = (event: PointerEvent) => {
  pointer.type = event.pointerType;
  pointer.inside = true;
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  if (!motion) return;
  const mouse = event.pointerType === "mouse";
  if (mouse) {
    const now = performance.now();
    for (let i = 0; i < magnets.length; i++) if (now - magnets[i].measuredAt >= REMEASURE) measure(magnets[i]);
  }
  // A pointer far from every button, and every button at rest: nothing to draw, so no frame.
  if (engages(mouse)) poke();
};
const leave = () => {
  pointer.inside = false;
  // A button that is pulled lets go; at rest there is nothing to draw.
  if (engages(false)) poke();
};
// A button moves under a pointer that does not: the page scrolled (it moves by arithmetic), or the window changed size (it is read again).
const scrolled = () => void (pointer.inside && motion && engages(pointer.type === "mouse") && poke());
const resized = () => {
  magnets.forEach(measure);
  scrolled();
};
const syncMotion = () => {
  motion = motionOn();
  // Pointer events were not read while motion was off.
  if (motion) magnets.forEach(measure);
  poke();
};

let stopMotion = () => {};

function listen() {
  motion = motionOn();
  addEventListener("pointermove", track, { passive: true });
  addEventListener("pointerdown", track, { passive: true });
  addEventListener("scroll", scrolled, { passive: true });
  addEventListener("resize", resized);
  document.documentElement.addEventListener("pointerleave", leave);
  addEventListener("blur", leave);
  stopMotion = subscribeMotion(syncMotion);
}

function unlisten() {
  removeEventListener("pointermove", track);
  removeEventListener("pointerdown", track);
  removeEventListener("scroll", scrolled);
  removeEventListener("resize", resized);
  document.documentElement.removeEventListener("pointerleave", leave);
  removeEventListener("blur", leave);
  stopMotion();
  loop.pause();
  pointer.inside = false;
}

/** Makes `element` magnetic: it reads `--mx` and `--my` in its transform. Returns the cleanup. */
export function setupMagneticButton(element: HTMLElement) {
  const magnet: Magnet = {
    element,
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    moving: false,
    centreX: 0,
    centreY: 0,
    width: 0,
    height: 0,
    measuredAt: -Infinity,
  };
  // The hover's own lift (a 0.1 s transition of `translate`) moves the box: it is read again when that ends.
  const settled = (event: TransitionEvent) => {
    if (event.target !== element || event.propertyName !== "translate") return;
    measure(magnet);
    scrolled();
  };
  element.addEventListener("transitionend", settled);
  if (magnets.length === 0) listen();
  magnets.push(magnet);
  return () => {
    element.removeEventListener("transitionend", settled);
    magnets.splice(magnets.indexOf(magnet), 1);
    element.style.removeProperty("--mx");
    element.style.removeProperty("--my");
    element.style.removeProperty("will-change");
    if (magnets.length === 0) unlisten();
  };
}

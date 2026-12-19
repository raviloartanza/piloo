import { clamp, smooth } from "./math";
import { COMET_ANGLE, COMET_DURATION, COMET_GAP, COMET_MAX, COMET_TAIL } from "./settings";

// Shooting Star, in its particle-born form: a floating particle of the near layer brightens and
// swells, then falls to the lower left and grows a tail that the background's shader draws. The
// scheduler below owns when and where, never a chance per frame: a new one is launched 1 to 3 s
// after the last, while fewer than three fly. A comet's particle is hidden while it flies and fades
// back in afterwards, so up to six slots hold a particle: three flying, the rest coming back.

export const COMET_SLOTS = 6;
/** The particle brightens for this long before it falls (s). */
const GLOW = 0.75;
/** The particle fades back in over this long once its comet is gone (s). */
const RETURN = 1.6;
/** A comet's start keeps this far from the ones in the air and the ones of the last few seconds (px, by the window's width). */
const SEPARATION_SHARE = 0.14;
const SEPARATION_MIN = 100;
const SEPARATION_MAX = 210;
/** How long a start is remembered (s). */
const RECENT = 6;

export type Point = { x: number; y: number };

export type CometWorld = {
  /** The particles of the near layer. */
  count: number;
  width(): number;
  height(): number;
  /** Where particle `i` is on screen now. */
  place(i: number, out: Point): Point;
  random(): number;
  /** Whether a point of the screen is behind the cat: no comet starts there, so a star never falls out from behind it. */
  behindCat?(x: number, y: number): boolean;
  /** Particle `i` belongs to comet slot `slot` (its look changes) until `unflag`. */
  flag(i: number, slot: number): void;
  unflag(i: number): void;
};

type Comet = {
  /** The particle it was born from. */
  i: number;
  /** Seconds since its birth. */
  t: number;
  /** The direction it heads in (unit), and how far it goes (px). */
  dx: number;
  dy: number;
  dist: number;
  /** Its tail at full length (px), and how long the whole flight takes (s). */
  tail: number;
  dur: number;
  /** Where it started, and where its head is. */
  sx: number;
  sy: number;
  hx: number;
  hy: number;
};

type Slot = { comet: Comet | null; i: number; back: number };

/**
 * The scheduler and the state the shader reads: `star` (head x, y and direction dx, dy, for each of
 * three comets in flight), `starP` (whether it is on, the tail's length now, its fade), `swell`
 * (how far the particle of each slot has brightened) and `visible` (how far it has faded back in).
 */
export function createComets(world: CometWorld) {
  const star = new Float32Array(COMET_MAX * 4);
  const starP = new Float32Array(COMET_MAX * 4);
  const swell = new Float32Array(COMET_SLOTS);
  const visible = new Float32Array(COMET_SLOTS).fill(1);
  const slots: Slot[] = Array.from({ length: COMET_SLOTS }, () => ({ comet: null, i: -1, back: 0 }));
  const recent: { x: number; y: number; t: number }[] = [];
  const spot: Point = { x: 0, y: 0 };
  let clock = 0;
  let wait = world.random() * 2 + COMET_GAP[0];

  const between = ([from, to]: readonly [number, number]) => from + world.random() * (to - from);
  const inFlight = () => slots.reduce((n, slot) => n + (slot.comet ? 1 : 0), 0);
  const separation = () => clamp(world.width() * SEPARATION_SHARE, SEPARATION_MIN, SEPARATION_MAX);

  function farFromOthers(x: number, y: number) {
    const apart = separation();
    for (const start of recent) if (Math.hypot(x - start.x, y - start.y) < apart) return false;
    for (const { comet } of slots) {
      if (!comet) continue;
      if (Math.hypot(x - comet.sx, y - comet.sy) < apart || Math.hypot(x - comet.hx, y - comet.hy) < apart) return false;
    }
    return true;
  }

  /** A particle in the right of the window, clear of the edges and the top, not used by another comet. */
  function pickParticle() {
    const width = world.width();
    const height = world.height();
    for (let tries = 0; tries < 160; tries++) {
      const i = (world.random() * world.count) | 0;
      if (slots.some((slot) => slot.i === i)) continue;
      world.place(i, spot);
      if (!(spot.x > width * 0.5 && spot.x < width - 50 && spot.y > 90 && spot.y < height * 0.72)) continue;
      if (world.behindCat?.(spot.x, spot.y)) continue;
      if (!farFromOthers(spot.x, spot.y)) continue;
      return i;
    }
    return -1;
  }

  function launch() {
    if (inFlight() >= COMET_MAX) return false;
    const k = slots.findIndex((slot) => !slot.comet && slot.back <= 0 && slot.i < 0);
    if (k < 0) return false;
    const i = pickParticle();
    if (i < 0) return false;
    const angle = (between(COMET_ANGLE) * Math.PI) / 180;
    world.flag(i, k);
    visible[k] = 1;
    world.place(i, spot);
    const dx = -Math.cos(angle);
    const dy = Math.sin(angle);
    // The path ends where its head has left the window, so the fade is seen on screen.
    const toEdge = Math.min((spot.x + 40) / -dx, (world.height() + 40 - spot.y) / dy);
    slots[k].i = i;
    slots[k].comet = {
      i,
      t: 0,
      dx,
      dy,
      dur: between(COMET_DURATION),
      dist: Math.min(1250 + world.random() * 600, toEdge),
      tail: between(COMET_TAIL),
      sx: spot.x,
      sy: spot.y,
      hx: spot.x,
      hy: spot.y,
    };
    recent.push({ x: spot.x, y: spot.y, t: clock });
    return true;
  }

  function end(k: number) {
    const slot = slots[k];
    slot.comet = null;
    swell[k] = 0;
    visible[k] = 0;
    slot.back = RETURN;
  }

  /** Whether any slot holds a comet, or a particle that is not back yet. */
  function busy() {
    for (let k = 0; k < COMET_SLOTS; k++) if (slots[k].comet || slots[k].i >= 0) return true;
    return false;
  }

  /** Every comet gone, every particle back at once. */
  function clear() {
    slots.forEach((slot, k) => {
      slot.comet = null;
      slot.back = 0;
      if (slot.i >= 0) world.unflag(slot.i);
      slot.i = -1;
      swell[k] = 0;
      visible[k] = 1;
    });
    for (let q = 0; q < COMET_MAX; q++) starP[q * 4] = 0;
    recent.length = 0;
  }

  /**
   * Moves every comet on by `dt` seconds. Under `motion` off none flies. A new one is launched only
   * while `launching`: the page is open and the tab is visible.
   */
  function update(dt: number, motion: boolean, launching: boolean) {
    clock += dt;
    if (!motion) {
      if (busy()) clear();
      return;
    }
    let flying = 0;
    for (let k = 0; k < COMET_SLOTS; k++) {
      const slot = slots[k];
      const { comet } = slot;
      if (comet) {
        comet.t += dt;
        if (comet.t < GLOW) {
          // The particle brightens where it floats; it still drifts, so follow it.
          world.place(comet.i, spot);
          comet.sx = comet.hx = spot.x;
          comet.sy = comet.hy = spot.y;
          swell[k] = smooth(0, 0.45, comet.t) * (0.8 + 0.2 * Math.sin(comet.t * 22));
        } else {
          // It falls, a little faster as it goes.
          const u = clamp((comet.t - GLOW) / comet.dur, 0, 1);
          const distance = comet.dist * (0.22 * u + 0.78 * u * u);
          comet.hx = comet.sx + comet.dx * distance;
          comet.hy = comet.sy + comet.dy * distance;
          if (flying < COMET_MAX) {
            const at = flying * 4;
            star[at] = comet.hx;
            star[at + 1] = comet.hy;
            star[at + 2] = comet.dx;
            star[at + 3] = comet.dy;
            // The tail grows, then fades with the comet.
            starP[at] = 1;
            starP[at + 1] = Math.min(comet.tail, 5 + distance * 0.5);
            starP[at + 2] = 1 - smooth(0.84, 1, u);
            starP[at + 3] = 0;
            flying++;
          }
          swell[k] = 0;
          visible[k] = 0;
          if (u >= 1) end(k);
        }
      } else if (slot.back > 0) {
        slot.back -= dt;
        visible[k] = smooth(0, RETURN, RETURN - slot.back);
        if (slot.back <= 0) {
          visible[k] = 1;
          world.unflag(slot.i);
          slot.i = -1;
        }
      }
    }
    for (let q = flying; q < COMET_MAX; q++) starP[q * 4] = 0;
    while (recent.length && clock - recent[0].t > RECENT) recent.shift();
    if (launching) {
      wait -= dt;
      if (wait <= 0) wait = launch() ? between(COMET_GAP) : 0.15;
    }
  }

  return { star, starP, swell, visible, update, clear, inFlight };
}

// The particles of the Thinking Orb Cursor (DESIGN.md, Effects): 64 square particles on a Fibonacci sphere
// that turns about a tilted axis, each pulled toward a target by a damped spring. The target comes
// from the orb's state: the sphere (a globe), an evenly spaced ring (over something clickable), or a
// few particles circling a dot (over text). Everything is a function of the elapsed seconds the
// caller passes in, in fixed arrays that are made once, so a frame creates nothing. This file knows
// no DOM; `thinking-orb-cursor.ts` owns the canvas, the label, and the pointer.

/** The orb's box, in CSS pixels (`DESIGN.md`, Effects, Thinking Orb Cursor). */
export const SIZE = 96;
/** Particles in the orb. */
export const COUNT = 64;
/** Seconds the globe takes for one turn about its axis. */
export const TURN_SECONDS = 9;
/** The globe's radius, in CSS pixels. */
export const GLOBE_RADIUS = 17;
/** The ring's radius over a clickable, in CSS pixels. */
export const RING_RADIUS = 22;
/** How far the globe's axis leans, in radians. */
const TILT = 0.4;
/** The ring turns at this many radians per second of orb time. */
const RING_TURN = 0.5;
/** Over text: this many particles circle the dot, at this radius, this many radians per second. */
export const TEXT_COUNT = 9;
const TEXT_RADIUS = 5.5;
const TEXT_TURN = 1.4;
/** The spring that pulls a particle to its target (per second squared), and how quickly its speed dies (per second). */
const STIFFNESS = 210;
const DAMPING = 12.5;
/** How quickly the swirl starts and stops, per second: it closes `1 - exp(-rate * dt)` of the gap in a frame. */
const SPIN_FOLLOW = 3;
/** The same for a particle's opacity. */
const FADE_FOLLOW = 14;
/** A click throws every particle outward at this speed, plus a random share of the span (CSS pixels per second). */
const BURST_SPEED = 170;
const BURST_SPAN = 190;
/** A spin below this has stopped, once motion is off. */
const SPIN_REST = 0.001;
/** A particle this near its target, this slow, and this close to its opacity has arrived (CSS pixels, CSS pixels per second, opacity). */
const NEAR = 0.05;
const SLOW = 0.5;
const FADED = 0.01;
/** Below this opacity a particle is not drawn. */
const INVISIBLE = 0.03;
/** The side of a particle, in CSS pixels: the nearer half of the globe is larger, and no side is under two device pixels. */
const SIDE = 2;
const NEAR_SIDE = 3;
const MIN_DEVICE_SIDE = 2;

export type OrbMode = "globe" | "ring" | "text";

/** The colour a particle is drawn in: an index into the palette `drawOrb` is given (ink, ink dim, red, red light). */
export const Tone = { Ink: 0, InkDim: 1, Red: 2, RedLight: 3 } as const;

export type Orb = {
  /** Each particle's fixed place on the unit sphere. */
  readonly ux: Float32Array;
  readonly uy: Float32Array;
  readonly uz: Float32Array;
  /** Where each particle is, as an offset from the pointer in CSS pixels, and how fast it moves. */
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  readonly alpha: Float32Array;
  /** Where each particle is going, and how opaque it is to be: the state's target this frame. */
  readonly goalX: Float32Array;
  readonly goalY: Float32Array;
  readonly goalAlpha: Float32Array;
  /** How near the viewer a particle is, -1 to 1; the far half of the globe is drawn first, smaller and dimmer. */
  readonly depth: Float32Array;
  /** A particle's side in CSS pixels. */
  readonly side: Uint8Array;
  readonly tone: Uint8Array;
  /** The particles' indices, far side first: the order they are drawn in. */
  readonly order: Uint8Array;
  /** The globe's angle, the swirl's share of full speed (0 to 1), and the orb's own clock, which only the swirl moves. */
  rot: number;
  spin: number;
  clock: number;
};

export function createOrb(): Orb {
  const orb: Orb = {
    ux: new Float32Array(COUNT),
    uy: new Float32Array(COUNT),
    uz: new Float32Array(COUNT),
    x: new Float32Array(COUNT),
    y: new Float32Array(COUNT),
    vx: new Float32Array(COUNT),
    vy: new Float32Array(COUNT),
    alpha: new Float32Array(COUNT).fill(1),
    goalX: new Float32Array(COUNT),
    goalY: new Float32Array(COUNT),
    goalAlpha: new Float32Array(COUNT),
    depth: new Float32Array(COUNT),
    side: new Uint8Array(COUNT).fill(SIDE),
    tone: new Uint8Array(COUNT),
    order: Uint8Array.from({ length: COUNT }, (_, i) => i),
    rot: 0,
    spin: 0,
    clock: 0,
  };
  for (let i = 0; i < COUNT; i++) {
    // The golden angle spreads the points evenly over the sphere.
    const y = 1 - ((i + 0.5) * 2) / COUNT;
    const r = Math.sqrt(1 - y * y);
    const around = i * 2.399963;
    orb.ux[i] = Math.cos(around) * r;
    orb.uy[i] = y;
    orb.uz[i] = Math.sin(around) * r;
    orb.tone[i] = i % 11 === 0 ? Tone.RedLight : i % 7 === 0 ? Tone.Red : Tone.Ink;
  }
  return orb;
}

/** Throws every particle outward from the pointer; the springs gather them again. */
export function burst(orb: Orb, random: () => number = Math.random) {
  for (let i = 0; i < COUNT; i++) {
    const length = Math.hypot(orb.x[i], orb.y[i]);
    const angle = length < 2 ? random() * Math.PI * 2 : Math.atan2(orb.y[i], orb.x[i]);
    const speed = BURST_SPEED + random() * BURST_SPAN;
    orb.vx[i] += Math.cos(angle) * speed;
    orb.vy[i] += Math.sin(angle) * speed;
  }
}

const sinTilt = Math.sin(TILT);
const cosTilt = Math.cos(TILT);

/** Puts `order` in far-to-near order. The order changes a little each frame, so an insertion sort is a single pass. */
function sortByDepth(orb: Orb) {
  const { order, depth } = orb;
  for (let i = 1; i < COUNT; i++) {
    const held = order[i];
    let at = i - 1;
    while (at >= 0 && depth[order[at]] > depth[held]) {
      order[at + 1] = order[at];
      at--;
    }
    order[at + 1] = held;
  }
}

/**
 * One frame of `dt` seconds. `motion` is whether the page animates: with it off the swirl winds down
 * and the particles only go where the state sends them. Returns whether everything has come to rest,
 * so the caller can stop asking for frames.
 */
export function stepOrb(orb: Orb, mode: OrbMode, dt: number, motion: boolean) {
  orb.spin += ((motion ? 1 : 0) - orb.spin) * Math.min(1, dt * SPIN_FOLLOW);
  if (!motion && orb.spin < SPIN_REST) orb.spin = 0;
  orb.rot += ((Math.PI * 2) / TURN_SECONDS) * dt * orb.spin;
  orb.clock += dt * orb.spin;
  const cosRot = Math.cos(orb.rot);
  const sinRot = Math.sin(orb.rot);
  const fade = Math.min(1, dt * FADE_FOLLOW);
  const keep = Math.exp(-DAMPING * dt);
  let resting = orb.spin === 0;

  for (let i = 0; i < COUNT; i++) {
    let tx: number;
    let ty: number;
    let alpha = 1;
    let side = SIDE;
    let depth: number;
    if (mode === "ring") {
      const angle = (i / COUNT) * Math.PI * 2 + orb.clock * RING_TURN;
      tx = Math.cos(angle) * RING_RADIUS;
      ty = Math.sin(angle) * RING_RADIUS;
      depth = 1;
    } else if (mode === "text") {
      depth = 1;
      if (i < TEXT_COUNT) {
        const angle = (i / TEXT_COUNT) * Math.PI * 2 + orb.clock * TEXT_TURN;
        tx = Math.cos(angle) * TEXT_RADIUS;
        ty = Math.sin(angle) * TEXT_RADIUS;
      } else {
        tx = 0;
        ty = 0;
        alpha = 0;
      }
    } else {
      // The sphere: turn about the vertical axis, then lean the axis.
      const turnedX = orb.ux[i] * cosRot + orb.uz[i] * sinRot;
      depth = -orb.ux[i] * sinRot + orb.uz[i] * cosRot;
      tx = (turnedX * cosTilt - orb.uy[i] * sinTilt) * GLOBE_RADIUS;
      ty = (turnedX * sinTilt + orb.uy[i] * cosTilt) * GLOBE_RADIUS;
      if (depth > 0.05) side = NEAR_SIDE;
      alpha = 0.3 + 0.7 * (0.5 + 0.5 * depth);
    }
    orb.vx[i] += (tx - orb.x[i]) * STIFFNESS * dt;
    orb.vy[i] += (ty - orb.y[i]) * STIFFNESS * dt;
    orb.vx[i] *= keep;
    orb.vy[i] *= keep;
    orb.x[i] += orb.vx[i] * dt;
    orb.y[i] += orb.vy[i] * dt;
    orb.alpha[i] += (alpha - orb.alpha[i]) * fade;
    orb.goalX[i] = tx;
    orb.goalY[i] = ty;
    orb.goalAlpha[i] = alpha;
    orb.side[i] = side;
    orb.depth[i] = depth;
    if (
      Math.abs(tx - orb.x[i]) > NEAR ||
      Math.abs(ty - orb.y[i]) > NEAR ||
      Math.abs(orb.vx[i]) > SLOW ||
      Math.abs(orb.vy[i]) > SLOW ||
      Math.abs(alpha - orb.alpha[i]) > FADED
    ) {
      resting = false;
    }
  }
  // Arrived: the last of the spring's way is made at once, so the orb rests exactly on its target.
  if (resting) {
    for (let i = 0; i < COUNT; i++) {
      orb.x[i] = orb.goalX[i];
      orb.y[i] = orb.goalY[i];
      orb.vx[i] = 0;
      orb.vy[i] = 0;
      orb.alpha[i] = orb.goalAlpha[i];
    }
  }
  sortByDepth(orb);
  return resting;
}

/** The drawing's scale: `dpr` device pixels to a CSS pixel, and the orb's centre in device pixels (a whole number). */
export type OrbView = { dpr: number; centre: number };

/** The far side of the globe is dimmer: an ink particle on it is drawn in ink dim. */
const FAR_DEPTH = -0.05;

/**
 * A device pixel's edge for a position: the nearest one, and the lower of two when it is exactly
 * between them. A particle that rests on a half pixel (the orb over text puts one at 5.5 px) lands
 * where the reference's springs leave it, a hair short of their target.
 */
const edge = (position: number) => Math.ceil(position - 0.5);

/**
 * Draws the orb on a canvas that is `2 * view.centre` device pixels square: far side first, near side
 * over it, and a dot of ink exactly on the pointer. Every particle is one `fillRect` on whole device
 * pixels, never blurred. `palette` is indexed by `Tone`.
 */
export function drawOrb(g: CanvasRenderingContext2D, orb: Orb, view: OrbView, palette: readonly string[]) {
  const { dpr, centre } = view;
  g.clearRect(0, 0, centre * 2, centre * 2);
  for (let k = 0; k < COUNT; k++) {
    const i = orb.order[k];
    const alpha = orb.alpha[i];
    if (alpha < INVISIBLE) continue;
    const side = Math.max(MIN_DEVICE_SIDE, Math.round(orb.side[i] * dpr));
    const tone = orb.depth[i] < FAR_DEPTH && orb.tone[i] === Tone.Ink ? Tone.InkDim : orb.tone[i];
    g.globalAlpha = Math.min(1, alpha);
    g.fillStyle = palette[tone];
    g.fillRect(edge(centre + orb.x[i] * dpr - side / 2), edge(centre + orb.y[i] * dpr - side / 2), side, side);
  }
  g.globalAlpha = 1;
  g.fillStyle = palette[Tone.Ink];
  const heart = Math.max(MIN_DEVICE_SIDE, Math.round(2 * dpr));
  g.fillRect(Math.round(centre - heart / 2), Math.round(centre - heart / 2), heart, heart);
}

import { rng } from "./random";
import { NEAR_SCROLL, PUSH_RADIUS } from "./settings";

// The near layer (Interactive Particle Field + Parallax): every particle drifts along a flow field
// and is pushed away from the pointer, then a spring brings it home. The simulation is plain
// arrays on the CPU; the scene draws them as points.

/** The pointer's push: its strength at the pointer, and the spring that brings a particle home. */
const PUSH = 2600;
const SPRING_K = 18;
const SPRING_C = 6.5;
/** How far the near layer shifts against the pointer at the window's edge (px). */
export const POINTER_SHIFT = 34;
/** A particle that leaves the window by this much comes back in at the opposite edge. */
const MARGIN = 30;

/**
 * The reference draws its numbers for the voxels of the cat first, 5 for each of its 13,195, and
 * then 2 more for each in the second pass: skipping them keeps the field's layout the reference's.
 */
export const CAT_VOXELS = 13195;

export type Field = {
  count: number;
  /** Each particle's seed: its place as a share of the window, then its look (size and colour). */
  seed: Float32Array;
  /** Where each is on the drifting field (px), before parallax and push. */
  x: Float32Array;
  y: Float32Array;
  /** The pointer's push: the offset and its velocity (px). */
  ox: Float32Array;
  oy: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  /** Each particle's own wobble of the flow, and its own speed. */
  jit: Float32Array;
  spd: Float32Array;
};

export function createField(count: number): Field {
  const random = rng(41);
  const field: Field = {
    count,
    seed: new Float32Array(count * 2),
    x: new Float32Array(count),
    y: new Float32Array(count),
    ox: new Float32Array(count),
    oy: new Float32Array(count),
    vx: new Float32Array(count),
    vy: new Float32Array(count),
    jit: new Float32Array(count),
    spd: new Float32Array(count),
  };
  random.skip(CAT_VOXELS * 5);
  for (let i = 0; i < count; i++) {
    field.seed[i * 2] = random();
    field.seed[i * 2 + 1] = random();
    random.skip(2);
  }
  random.skip(CAT_VOXELS * 2);
  for (let i = 0; i < count; i++) {
    field.jit[i] = random() * 2 - 1;
    field.spd[i] = 0.4 + random();
  }
  return field;
}

/** Puts every particle at its seed's place in a window of `width` × `height`. */
export function placeField(field: Field, width: number, height: number) {
  for (let i = 0; i < field.count; i++) {
    field.x[i] = field.seed[i * 2] * width;
    field.y[i] = field.seed[i * 2 + 1] * height;
  }
}

/** Keeps each particle at the same share of a window whose size changed by `kx` and `ky`. */
export function rescaleField(field: Field, kx: number, ky: number) {
  for (let i = 0; i < field.count; i++) {
    field.x[i] *= kx;
    field.y[i] *= ky;
  }
}

export type View = { width: number; height: number; parX: number; scrollY: number };

/** Moves every particle on by `dt` seconds at time `t`; `pointer` pushes them, `null` leaves them be. */
export function stepField(field: Field, dt: number, t: number, view: View, pointer: { x: number; y: number } | null) {
  const { width, height } = view;
  const wrapW = width + MARGIN * 2;
  const wrapH = height + MARGIN * 2;
  const shiftX = -POINTER_SHIFT * view.parX;
  const scroll = view.scrollY * NEAR_SCROLL;
  const reach = PUSH_RADIUS * PUSH_RADIUS;
  for (let i = 0; i < field.count; i++) {
    let x = field.x[i];
    let y = field.y[i];
    const angle =
      Math.sin(x * 0.0045 + t * 0.11) * 2.2 +
      Math.cos(y * 0.0052 - t * 0.09) * 2.2 +
      Math.sin((x + y) * 0.0025 + t * 0.05) * 1.4 +
      field.jit[i] * 0.6;
    const step = (7 + field.spd[i] * 16) * dt * 0.62;
    x += Math.cos(angle) * step;
    y += Math.sin(angle) * step;
    if (x > width + MARGIN) x -= wrapW;
    else if (x < -MARGIN) x += wrapW;
    if (y > height + MARGIN) y -= wrapH;
    else if (y < -MARGIN) y += wrapH;
    field.x[i] = x;
    field.y[i] = y;

    let ox = field.ox[i];
    let oy = field.oy[i];
    let vx = field.vx[i];
    let vy = field.vy[i];
    if (pointer) {
      let top = y - scroll;
      top = ((((top + MARGIN) % wrapH) + wrapH) % wrapH) - MARGIN;
      const dx = x + shiftX + ox - pointer.x;
      const dy = top + oy - pointer.y;
      const squared = dx * dx + dy * dy;
      if (squared < reach) {
        const distance = Math.sqrt(squared) + 0.001;
        const falloff = 1 - distance / PUSH_RADIUS;
        const push = falloff * falloff * PUSH * dt;
        vx += (dx / distance) * push;
        vy += (dy / distance) * push;
      }
    }
    vx += (-ox * SPRING_K - vx * SPRING_C) * dt;
    vy += (-oy * SPRING_K - vy * SPRING_C) * dt;
    ox += vx * dt;
    oy += vy * dt;
    field.ox[i] = ox;
    field.oy[i] = oy;
    field.vx[i] = vx;
    field.vy[i] = vy;
  }
}

/** Puts every particle back on its home place at once, with no velocity. */
export function settleField(field: Field) {
  field.ox.fill(0);
  field.oy.fill(0);
  field.vx.fill(0);
  field.vy.fill(0);
}

/**
 * Where particle `i` is on screen: the vertex shader's arithmetic, without its rounding to device
 * pixels. `parX` and `parY` are the pointer's place, -1 to 1 across the window.
 */
export function screenAt(
  field: Field,
  i: number,
  shift: { parX: number; parY: number; scrollY: number; height: number },
  out: { x: number; y: number },
) {
  const wrapH = shift.height + MARGIN * 2;
  const y = field.y[i] - POINTER_SHIFT * shift.parY - shift.scrollY * NEAR_SCROLL;
  out.x = field.x[i] - POINTER_SHIFT * shift.parX + field.ox[i];
  out.y = ((((y + MARGIN) % wrapH) + wrapH) % wrapH) - MARGIN + field.oy[i];
  return out;
}

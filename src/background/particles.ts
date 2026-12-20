import { smooth } from "./math";
import { rng } from "./random";
import { NEAR_SCROLL, PUSH_RADIUS } from "./settings";

// The near layer (Interactive Particle Field + Parallax): every particle flows across the window
// and is pushed away from the pointer, then a spring brings it home. The simulation is plain arrays
// on the CPU; the scene draws them as points.
//
// The flow is divergence-free, so it cannot collect particles anywhere, and it has no one way: it
// is the curl of a slowly moving potential made of waves across the area the particles wrap round,
// so the currents run in every direction and turn over time, with no drift added, and what leaves
// at one edge comes in at the other at the same rate. Each particle has its own pace and a small
// wobble of its own. Close neighbours keep apart, and for a while of each particle's own cycle it is
// also drawn toward them and moves with them, but only while their group is smaller than a cap:
// groups of up to about ten form, travel, and break up, and none grows past it. A spatial hash
// finds the neighbours.

/** The pointer's push: its strength at the pointer, and the spring that brings a particle home. */
const PUSH = 2600;
const SPRING_K = 18;
const SPRING_C = 6.5;
/** How far the near layer shifts against the pointer at the window's edge (px). */
export const POINTER_SHIFT = 34;
/** A particle that leaves the window by this much comes back in at the opposite edge. */
const MARGIN = 30;

/**
 * The flow, in shares of a particle's own pace (px/s): the curl of a potential of waves. Each wave is
 * `WAVE_M` whole waves across the wrap area and `WAVE_N` down it, so the flow is the same on both sides
 * of an edge; it runs along the wave's crests, one way in one band and the other way in the next, at
 * most `WAVE_SPEED` fast, and the bands move at `WAVE_RATE` rad/s (a period of 110 to 240 s), so a
 * place's current turns over a minute or two while a particle, carried a few hundred px by it, meets
 * a new one. The waves point every way, and the speeds are set so the flow runs as fast across the
 * window as along it: whole bands of the window run up, down, left, right, and across at one moment,
 * and no one way is the window's.
 */
const WAVES = 8;
const WAVE_M = [1, 0, 1, 1, 2, 1, 2, 1] as const;
const WAVE_N = [0, 1, 1, -1, 1, 2, -1, -2] as const;
const WAVE_SPEED = [0.6, 0.35, 0.4, 0.4, 0.6, 0.35, 0.55, 0.45] as const;
const WAVE_RATE = [0.043, -0.032, 0.026, -0.05, 0.037, -0.058, 0.03, -0.045] as const;
const WAVE_PHASE = [0.4, 2.1, 4.0, 5.3, 1.2, 3.1, 0.9, 4.6] as const;

/** A particle's wobble: a circle of this speed (px/s) that it rides at its own rate and phase. */
const WOBBLE = 2.6;

/**
 * Neighbours. The reach is `REACH` times the mean spacing of the particles (about 58 px on a
 * 1440 × 900 window, about 31 px on a phone's, which holds the same number of particles). Within
 * `CLOSE_SHARE` of the reach a neighbour is pushed away. A particle in its cycle's open part, and
 * one that joins groups at all (`social`; a fifth never does), is also drawn to the centre of the
 * neighbours within `GROUP_SHARE` of the reach and takes their way, only while they number fewer
 * than `GROUP_CAP`, so a group stops at about the cap. A crowd in the whole reach, `CROWD` particles
 * or more, is pushed apart over the whole reach, and that push wins.
 */
const REACH = 1.25;
const CLOSE_SHARE = 0.4;
const GROUP_SHARE = 1;
const GROUP_CAP = 10;
const CROWD = 11;
/** The crowd's push rises from nothing at `CROWD - 1` neighbours to all of it over this many more. */
const CROWD_SPAN = 2;
const SEPARATE_CLOSE = 30;
const SEPARATE_GENTLE = 1.2;
const SEPARATE_WIDE = 40;
const COHESION = 0.3;
const ALIGNMENT = 0.6;
/** The share of particles that never join a group, and the span over which the rest rise to joining fully. */
const LONER_SHARE = 0.2;
const SOCIAL_RAMP = 0.3;

/**
 * The reference draws its numbers for the voxels of the cat first, 5 for each of its 13,195, and
 * then 2 more for each in the second pass: skipping them keeps each particle's look and pace the
 * reference's. The cat's own model counts the same voxels.
 */
export const CAT_VOXELS = 13195;
/** The places are dealt from this seed, each jittered by this share of its grid cell. */
const PLACE_SEED = 17;
const JITTER = 0.8;

export type Field = {
  count: number;
  /** Each particle's seed: its look (size and colour). */
  seed: Float32Array;
  /** Where each is on the flow (px), before parallax and push. */
  x: Float32Array;
  y: Float32Array;
  /** The pointer's push: the offset and its velocity (px). */
  ox: Float32Array;
  oy: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  /** Each particle's own wobble (its phase, from -1 to 1 half turns, and its rate) and its own pace. */
  jit: Float32Array;
  spd: Float32Array;
  wobbleRate: Float32Array;
  /** The slow cycle of each particle's pull toward its neighbours: its phase and its rate (rad/s), and how far it joins at all (0 to 1). */
  groupPhase: Float32Array;
  groupRate: Float32Array;
  social: Float32Array;
  /** What a step works with: the flow's velocity (px/s) and the step's own (flow, wobble, and neighbours). */
  hx: Float32Array;
  hy: Float32Array;
  mx: Float32Array;
  my: Float32Array;
  /** The flow's waves and the neighbour grid, made again when the window's size changes. */
  tuned: Tuning;
};

type Tuning = {
  width: number;
  height: number;
  /** Each wave's wave numbers (rad/px) and the velocity it adds at its crest. */
  kx: Float64Array;
  ky: Float64Array;
  ax: Float64Array;
  ay: Float64Array;
  /** The neighbours' reach (px), the hash grid over the wrap area, and the cells' chains of particles. */
  reach: number;
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  head: Int32Array;
  next: Int32Array;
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
    wobbleRate: new Float32Array(count),
    groupPhase: new Float32Array(count),
    groupRate: new Float32Array(count),
    social: new Float32Array(count),
    hx: new Float32Array(count),
    hy: new Float32Array(count),
    mx: new Float32Array(count),
    my: new Float32Array(count),
    tuned: {
      width: 0,
      height: 0,
      kx: new Float64Array(WAVES),
      ky: new Float64Array(WAVES),
      ax: new Float64Array(WAVES),
      ay: new Float64Array(WAVES),
      reach: 0,
      cols: 0,
      rows: 0,
      cellW: 1,
      cellH: 1,
      head: new Int32Array(0),
      next: new Int32Array(count),
    },
  };
  // The looks and the paces are the reference's, drawn in its order after the cat's numbers.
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
  for (let i = 0; i < count; i++) {
    field.wobbleRate[i] = (Math.PI * 2) / (7 + random() * 7);
    field.groupPhase[i] = random() * Math.PI * 2;
    field.groupRate[i] = (Math.PI * 2) / (6 + random() * 14);
  }
  // Not every particle joins: a fifth never does, some only a little, and the rest as far as the cap lets them.
  for (let i = 0; i < count; i++) field.social[i] = Math.min(1, Math.max(0, (random() - LONER_SHARE) / SOCIAL_RAMP));
  return field;
}

/**
 * Spreads the particles evenly over the area they wrap round: one to a cell of a grid that matches
 * the window's shape, each jittered inside its cell, the cells dealt out in a random order so that
 * a particle's look does not follow its place. Plain random places leave dense and empty patches.
 */
export function placeField(field: Field, width: number, height: number) {
  const random = rng(PLACE_SEED);
  const wrapW = width + MARGIN * 2;
  const wrapH = height + MARGIN * 2;
  const cols = Math.max(1, Math.round(Math.sqrt((field.count * wrapW) / wrapH)));
  const rows = Math.ceil(field.count / cols);
  const cells = new Uint32Array(cols * rows);
  for (let i = 0; i < cells.length; i++) cells[i] = i;
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const swap = cells[i];
    cells[i] = cells[j];
    cells[j] = swap;
  }
  for (let i = 0; i < field.count; i++) {
    const column = cells[i] % cols;
    const row = Math.floor(cells[i] / cols);
    field.x[i] = -MARGIN + (column + 0.5 + (random() - 0.5) * JITTER) * (wrapW / cols);
    field.y[i] = -MARGIN + (row + 0.5 + (random() - 0.5) * JITTER) * (wrapH / rows);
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

/** The wave numbers, the neighbours' reach, and the hash grid for a wrap area of `wrapW` × `wrapH`. */
function tune(field: Field, width: number, height: number) {
  const tuned = field.tuned;
  const wrapW = width + MARGIN * 2;
  const wrapH = height + MARGIN * 2;
  tuned.width = width;
  tuned.height = height;
  for (let k = 0; k < WAVES; k++) {
    // The waves are whole turns across the wrap area, so the flow is the same on both sides of an edge.
    const kx = (Math.PI * 2 * WAVE_M[k]) / wrapW;
    const ky = (Math.PI * 2 * WAVE_N[k]) / wrapH;
    const size = Math.hypot(kx, ky);
    tuned.kx[k] = kx;
    tuned.ky[k] = ky;
    // The curl of `sin(kx x + ky y)` runs along the wave's crests: (ky, -kx), scaled to the wave's speed.
    tuned.ax[k] = (WAVE_SPEED[k] * ky) / size;
    tuned.ay[k] = (-WAVE_SPEED[k] * kx) / size;
  }
  const reach = Math.min(REACH * Math.sqrt((wrapW * wrapH) / field.count), Math.min(wrapW, wrapH) / 3);
  tuned.reach = reach;
  tuned.cols = Math.max(3, Math.floor(wrapW / reach));
  tuned.rows = Math.max(3, Math.floor(wrapH / reach));
  tuned.cellW = wrapW / tuned.cols;
  tuned.cellH = wrapH / tuned.rows;
  if (tuned.head.length !== tuned.cols * tuned.rows) tuned.head = new Int32Array(tuned.cols * tuned.rows);
}

/** The flow's velocity at (`x`, `y`) at time `t`, before a particle's pace: written to `FLOW`. */
const FLOW = new Float64Array(2);
function flowAt(tuned: Tuning, x: number, y: number, t: number) {
  let u = 0;
  let v = 0;
  for (let k = 0; k < WAVES; k++) {
    const crest = Math.cos(tuned.kx[k] * x + tuned.ky[k] * y + WAVE_RATE[k] * t + WAVE_PHASE[k]);
    u += tuned.ax[k] * crest;
    v += tuned.ay[k] * crest;
  }
  FLOW[0] = u;
  FLOW[1] = v;
}

/** Moves every particle on by `dt` seconds at time `t`; `pointer` pushes them, `null` leaves them be. */
export function stepField(field: Field, dt: number, t: number, view: View, pointer: { x: number; y: number } | null) {
  const { width, height } = view;
  const tuned = field.tuned;
  if (tuned.width !== width || tuned.height !== height) tune(field, width, height);
  const wrapW = width + MARGIN * 2;
  const wrapH = height + MARGIN * 2;
  const shiftX = -POINTER_SHIFT * view.parX;
  const scroll = view.scrollY * NEAR_SCROLL;
  const reach = PUSH_RADIUS * PUSH_RADIUS;
  const { count } = field;

  // The flow's velocity for each particle: its own pace along the flow, read at the middle of the step's time.
  const half = dt * 0.5;
  for (let i = 0; i < count; i++) {
    const pace = (7 + field.spd[i] * 16) * 0.62;
    flowAt(tuned, field.x[i], field.y[i], t + half);
    field.hx[i] = FLOW[0] * pace;
    field.hy[i] = FLOW[1] * pace;
  }

  // The hash grid: each cell holds a chain of the particles in it.
  const { cols, rows, cellW, cellH, head, next } = tuned;
  head.fill(-1);
  for (let i = 0; i < count; i++) {
    const column = Math.min(cols - 1, Math.max(0, Math.floor((field.x[i] + MARGIN) / cellW)));
    const row = Math.min(rows - 1, Math.max(0, Math.floor((field.y[i] + MARGIN) / cellH)));
    next[i] = head[row * cols + column];
    head[row * cols + column] = i;
  }

  // Each particle's step: the flow, its wobble, and its neighbours.
  const near = tuned.reach;
  const nearSquared = near * near;
  const close = near * CLOSE_SHARE;
  const group = near * GROUP_SHARE;
  const groupSquared = group * group;
  const halfW = wrapW / 2;
  const halfH = wrapH / 2;
  for (let i = 0; i < count; i++) {
    const xi = field.x[i];
    const yi = field.y[i];
    const column = Math.min(cols - 1, Math.max(0, Math.floor((xi + MARGIN) / cellW)));
    const row = Math.min(rows - 1, Math.max(0, Math.floor((yi + MARGIN) / cellH)));
    let n = 0;
    let members = 0;
    let centreX = 0;
    let centreY = 0;
    let wayX = 0;
    let wayY = 0;
    let closeX = 0;
    let closeY = 0;
    let wideX = 0;
    let wideY = 0;
    for (let dr = -1; dr <= 1; dr++) {
      const r = (row + dr + rows) % rows;
      for (let dc = -1; dc <= 1; dc++) {
        const c = (column + dc + cols) % cols;
        for (let j = head[r * cols + c]; j >= 0; j = next[j]) {
          if (j === i) continue;
          let dx = field.x[j] - xi;
          let dy = field.y[j] - yi;
          if (dx > halfW) dx -= wrapW;
          else if (dx < -halfW) dx += wrapW;
          if (dy > halfH) dy -= wrapH;
          else if (dy < -halfH) dy += wrapH;
          const squared = dx * dx + dy * dy;
          if (squared >= nearSquared || squared === 0) continue;
          const distance = Math.sqrt(squared);
          n++;
          if (squared < groupSquared) {
            members++;
            centreX += dx;
            centreY += dy;
            wayX += field.hx[j];
            wayY += field.hy[j];
          }
          const wide = 1 - distance / near;
          wideX -= (dx / distance) * wide;
          wideY -= (dy / distance) * wide;
          if (distance < close) {
            const narrow = 1 - distance / close;
            closeX -= (dx / distance) * narrow * narrow;
            closeY -= (dy / distance) * narrow * narrow;
          }
        }
      }
    }

    const wobble = field.jit[i] * Math.PI + field.wobbleRate[i] * t;
    let moveX = field.hx[i] + Math.cos(wobble) * WOBBLE;
    let moveY = field.hy[i] + Math.sin(wobble) * WOBBLE;
    if (n > 0) {
      // A crowd in the whole reach is pushed apart over all of it; below that only the close ones are.
      const over = Math.min(1, Math.max(0, (n - (CROWD - 1)) / CROWD_SPAN));
      const wide = SEPARATE_GENTLE + (SEPARATE_WIDE - SEPARATE_GENTLE) * over;
      moveX += closeX * (1 - over) * SEPARATE_CLOSE + wideX * wide;
      moveY += closeY * (1 - over) * SEPARATE_CLOSE + wideY * wide;
      // In the open part of its cycle, and while its group is small, the particle joins its neighbours.
      const open =
        field.social[i] *
        smooth(0, 0.6, Math.sin(field.groupRate[i] * t + field.groupPhase[i])) *
        Math.min(1, Math.max(0, (GROUP_CAP - members) / 2)) *
        (1 - over);
      if (open > 0 && members > 0) {
        moveX += (centreX / members) * COHESION * open;
        moveY += (centreY / members) * COHESION * open;
        const follow = Math.min(1, ALIGNMENT * open);
        moveX += (wayX / members - field.hx[i]) * follow;
        moveY += (wayY / members - field.hy[i]) * follow;
      }
    }
    field.mx[i] = moveX;
    field.my[i] = moveY;
  }

  for (let i = 0; i < count; i++) {
    let x = field.x[i] + field.mx[i] * dt;
    let y = field.y[i] + field.my[i] * dt;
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

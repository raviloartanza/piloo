import { STEP } from "./model";

// The toy ball of the cat's play, as a small piece of physics. The ball lives in the cat's model space
// (voxel units), on the floor, and moves along one line: the screen's horizontal (a model direction
// that projects to exactly one pixel per voxel and no depth), so a cat that steps sideways can always
// follow it. `s` is its place along that line (positive: toward the screen's left, the way the cat
// faces), `v` its speed, `y` its height above the floor. A paw that meets it gives it an impulse away
// from the paw (`hit`); it then rolls with friction (a constant slowing, the way a ball on a floor
// stops), spinning exactly as fast as it travels (rolling without slipping: omega = v / R about the
// axis across its path), hops a little at the hit and bounces with a low restitution, and bounces off
// the edges of the space it may stay in (the hero's right of the text, the window's right edge).

/** The ball's radius, in voxels. */
export const BALL_R = 3.1 / STEP;
/** Gravity (voxels/s²), the bounce's restitution, the rolling friction's slowing, the wall's restitution, and the hop at a hit. */
const G = 240;
const REST = 0.42;
const FRIC = 78;
const WALL = 0.55;
const HOP = 0.7;

const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const product = new Float64Array(9);
const turn = new Float64Array(9);

/** The speed that sends the ball `d` voxels: it rolls v² / (2 FRIC) on the floor and flies on during its hop (the time up and down is 2 HOP v / G, no friction in the air). */
export const speedFor = (d: number) => Math.sqrt(d / (1 / (2 * FRIC) + (2 * HOP) / G));

/** `e1`: the model direction of the ball's line, [x, 0, z] (unit). */
export function createBall(e1: [number, number, number]) {
  const b = {
    on: false,
    s: 0,
    v: 0,
    y: 0,
    vy: 0,
    /** Its turn, a 3 × 3 matrix, and its spin. */
    R: Float64Array.from(IDENTITY),
    om: [0, 0, 0],
    walk0: 0,
    armed: false,
    v0: 0,
    hits: 0,
    shown: false,
    start(walkNow: number) {
      b.on = true;
      b.s = 0;
      b.v = 0;
      b.y = 0;
      b.vy = 0;
      b.om[0] = b.om[1] = b.om[2] = 0;
      b.walk0 = walkNow;
      b.armed = false;
      b.shown = false;
      b.hits = 0;
    },
    arm(v0: number) {
      b.armed = true;
      b.v0 = v0;
    },
    /** The impulse of a paw: the ball leaves the paw along its line with the speed the swat gives it, and hops a little. */
    hit() {
      b.armed = false;
      b.v = b.v0;
      b.vy = HOP * b.v0;
      b.hits++;
    },
    get onFloor() {
      return b.y <= 0.001 && Math.abs(b.vy) < 0.5;
    },
    step(dt: number, sMin: number, sMax: number) {
      b.vy -= G * dt;
      b.y += b.vy * dt;
      if (b.y <= 0) {
        b.y = 0;
        b.vy = b.vy < -8 ? -b.vy * REST : 0;
      }
      const floor = b.y <= 0.001 && Math.abs(b.vy) < 0.5;
      if (floor) {
        const d = FRIC * dt;
        if (Math.abs(b.v) <= d) b.v = 0;
        else b.v -= Math.sign(b.v) * d;
      }
      b.s += b.v * dt;
      if (b.s > sMax) {
        b.s = sMax;
        if (b.v > 0) b.v = -b.v * WALL;
      }
      if (b.s < sMin) {
        b.s = sMin;
        if (b.v < 0) b.v = -b.v * WALL;
      }
      if (floor) {
        // Rolling without slipping: omega = (vz, 0, -vx) / R.
        b.om[0] = (b.v * e1[2]) / BALL_R;
        b.om[1] = 0;
        b.om[2] = (-b.v * e1[0]) / BALL_R;
      }
      const w = Math.hypot(b.om[0], b.om[1], b.om[2]);
      if (w > 1e-4) {
        // Rodrigues: the turn of w · dt about the unit axis, then R = turn · R.
        const th = w * dt;
        const c = Math.cos(th);
        const s = Math.sin(th);
        const t = 1 - c;
        const x = b.om[0] / w;
        const y = b.om[1] / w;
        const z = b.om[2] / w;
        turn[0] = t * x * x + c; turn[1] = t * x * y - s * z; turn[2] = t * x * z + s * y;
        turn[3] = t * x * y + s * z; turn[4] = t * y * y + c; turn[5] = t * y * z - s * x;
        turn[6] = t * x * z - s * y; turn[7] = t * y * z + s * x; turn[8] = t * z * z + c;
        for (let r = 0; r < 3; r++)
          for (let q = 0; q < 3; q++) product[r * 3 + q] = turn[r * 3] * b.R[q] + turn[r * 3 + 1] * b.R[3 + q] + turn[r * 3 + 2] * b.R[6 + q];
        b.R.set(product);
      }
    },
  };
  return b;
}

export type Ball = ReturnType<typeof createBall>;

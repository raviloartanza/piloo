// The toy ball of the cat's play, as a small piece of physics. The ball lives in the cat's model space (voxel units), on the floor, and moves along one line:
// the screen's horizontal (a model direction that projects to exactly one pixel per voxel and no depth), so a cat that steps sideways can always follow it.
// s is its place along that line (positive: toward the screen's left, the way the cat faces), v its speed, y its height above the floor.
// A paw that meets it gives it an impulse away from the paw (hit); it then rolls with friction (a constant slowing, the way a ball on a floor stops), spinning
// exactly as fast as it travels (rolling without slipping: omega = v / R about the axis across its path), hops a little at the hit and bounces with a low
// restitution, and bounces off the edges of the space it may stay in (the hero's right of the text, the window's right edge).
import { STEP } from './cat.js';

export const BALL_R = 3.1 / STEP;                // voxels
const G = 240, REST = 0.42, FRIC = 78, WALL = 0.55, HOP = 0.7;       // voxels/s^2 (gravity), the bounce's restitution, the rolling friction's slowing, the wall's restitution

const mul = (A, B) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; return o; };
function rot(a, th) {                            // Rodrigues: the turn of th about the unit axis a
  const c = Math.cos(th), s = Math.sin(th), t = 1 - c, [x, y, z] = a;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
}

// e1: the model direction of the ball's line, [x, 0, z] (unit)
export function createBall(e1) {
  const b = {
    on: false, s: 0, v: 0, y: 0, vy: 0, R: [1, 0, 0, 0, 1, 0, 0, 0, 1], om: [0, 0, 0], walk0: 0, armed: false, v0: 0, hits: 0, shown: false,
    start(walkNow) { b.on = true; b.s = 0; b.v = 0; b.y = 0; b.vy = 0; b.om = [0, 0, 0]; b.walk0 = walkNow; b.armed = false; b.shown = false; b.hits = 0; },
    arm(v0) { b.armed = true; b.v0 = v0; },
    // the impulse of a paw: the ball leaves the paw along its line with the speed the swat gives it, and hops a little
    hit() { b.armed = false; b.v = b.v0; b.vy = HOP * b.v0; b.hits++; },
    get onFloor() { return b.y <= 0.001 && Math.abs(b.vy) < 0.5; },
    step(dt, sMin, sMax) {
      b.vy -= G * dt; b.y += b.vy * dt;
      if (b.y <= 0) { b.y = 0; b.vy = b.vy < -8 ? -b.vy * REST : 0; }
      const floor = b.y <= 0.001 && Math.abs(b.vy) < 0.5;
      if (floor) { const d = FRIC * dt; if (Math.abs(b.v) <= d) b.v = 0; else b.v -= Math.sign(b.v) * d; }
      b.s += b.v * dt;
      if (b.s > sMax) { b.s = sMax; if (b.v > 0) b.v = -b.v * WALL; }
      if (b.s < sMin) { b.s = sMin; if (b.v < 0) b.v = -b.v * WALL; }
      if (floor) b.om = [b.v * e1[2] / BALL_R, 0, -b.v * e1[0] / BALL_R];       // rolling without slipping: omega = (vz, 0, -vx) / R
      const w = Math.hypot(...b.om);
      if (w > 1e-4) b.R = mul(rot([b.om[0] / w, b.om[1] / w, b.om[2] / w], w * dt), b.R);
    },
  };
  return b;
}
// the speed that sends the ball d voxels: it rolls v^2 / (2 FRIC) on the floor and flies on during its hop (the time up and down is 2 HOP v / G, no friction in the air)
export const speedFor = (d) => Math.sqrt(d / (1 / (2 * FRIC) + 2 * HOP / G));

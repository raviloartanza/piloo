import { clamp } from "../math";
import { BONE, BONES, NB, STEP, type Vec3 } from "./model";
import { POSES, restTraits, STRIDE, TRAITS, type Traits } from "./poses";

// The cat's skeleton: poses are bone transforms (a translation and three turns per bone) plus a few
// traits, blended with eased, staggered interpolation and evaluated forward through the bone chain, so
// the body moves as an animated character does. Nothing here ever moves a voxel off its body part.

const D = Math.PI / 180;

/** Each bone starts a little after its parent and settles with a touch of overshoot: head, paws, ears and tail follow through. */
const DELAY: Record<string, number> = {
  hips: 0, torso: 0.03, chest: 0.06, head: 0.12, earN: 0.16, earP: 0.18, jaw: 0.14, upperN: 0.05, upperP: 0.09, lowerN: 0.1,
  lowerP: 0.14, thighN: 0.02, thighP: 0.04, footN: 0.05, footP: 0.07, tail0: 0.08, tail1: 0.12, tail2: 0.16, tail3: 0.2, tail4: 0.24, ball: 0.1,
};
const OVER: Record<string, number> = {
  head: 0.35, upperN: 0.2, upperP: 0.3, lowerN: 0.3, lowerP: 0.4, earN: 0.3, earP: 0.3, tail0: 0.25, tail1: 0.3, tail2: 0.35, tail3: 0.4, tail4: 0.45,
};
const MAXD = 0.26;
// The gait: the share of the cycle a paw is in the air, the swing of the fore and hind legs (rad),
// the elbow's fold (rad), and the haunch's lift (design units).
const SWING = 0.4;
const LEG_F = 0.34;
const LEG_H = 0.34;
const ELBOW = 0.95;
const HIND_LIFT = 1.8;
/** The middle of the body, which the turn is about (voxel units). */
const TURN_C: Vec3 = [-2.5 / STEP, 0, 0];
const TWO_PI = Math.PI * 2;
const wrapPi = (a: number) => {
  while (a > Math.PI) a -= TWO_PI;
  while (a < -Math.PI) a += TWO_PI;
  return a;
};
const smooth3 = (u: number) => u * u * (3 - 2 * u);
/** How much each bone counts in the distance between two poses. */
/** The index of a tail bone (`tail1` is 1), else -1, found once. */
const TAIL = BONES.map((b) => (b.n.startsWith("tail") ? +b.n.slice(4) : -1));
const BW = BONES.map((b) => (b.n.startsWith("tail") ? 0.25 : b.n.startsWith("ear") ? 0.3 : b.n === "jaw" || b.n === "ball" ? 0 : 1));
/** Seconds a blend takes: a small change is quick, a big change of posture takes up to 0.9 s. */
export const blendFor = (distance: number) => clamp(0.3 + distance / 380, 0.3, 0.9);

function ease(u: number, over: number) {
  const e = smooth3(u);
  if (!over) return e;
  const c = 1.2;
  const c3 = c + 1;
  const back = 1 + c3 * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); // easeOutBack
  return e + (back - e) * over * 0.5;
}

// 3 × 3 matrices, row-major, written into scratch arrays so that a frame makes none.
type Mat3 = Float64Array;
function mulInto(o: Mat3, A: Mat3, B: Mat3) {
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
}
const RY = new Float64Array(9);
const RZ = new Float64Array(9);
const RX = new Float64Array(9);
const RYZ = new Float64Array(9);
/** `o` = Ry · Rz · Rx for the three turns. */
function turnInto(o: Mat3, rx: number, ry: number, rz: number) {
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  RY[0] = cy; RY[1] = 0; RY[2] = sy; RY[3] = 0; RY[4] = 1; RY[5] = 0; RY[6] = -sy; RY[7] = 0; RY[8] = cy;
  RZ[0] = cz; RZ[1] = -sz; RZ[2] = 0; RZ[3] = sz; RZ[4] = cz; RZ[5] = 0; RZ[6] = 0; RZ[7] = 0; RZ[8] = 1;
  RX[0] = 1; RX[1] = 0; RX[2] = 0; RX[3] = 0; RX[4] = cx; RX[5] = -sx; RX[6] = 0; RX[7] = sx; RX[8] = cx;
  mulInto(RYZ, RY, RZ);
  mulInto(o, RYZ, RX);
}

/** What the solve adds on top of the pose: the clock, whether motion is on, and where the head looks. */
export type SolveInput = { t: number; motion: boolean; yaw: number; pitch: number; yaw0: number };

export function createRig() {
  const cur = new Float32Array(NB * STRIDE);
  const from = new Float32Array(NB * STRIDE);
  const to = new Float32Array(NB * STRIDE);
  const glob = restTraits();
  const gFrom = restTraits();
  const gTo = restTraits();
  /** World matrices, three rows of four a bone, uploaded to the shader. */
  const W = new Float32Array(NB * 12);
  let k = 1;
  let dur = 1;
  let name = "sit";
  let pose = POSES.sit;
  /** The stride cycle (0 to 1 and round again; the scene advances it by the ground the cat covers) and how big the steps are. */
  const gait = { phase: 0, amp: 0 };
  /** Breathing phase, so a change of breathing speed never jumps. */
  let bph = 0;
  cur.set(POSES.sit.a);
  from.set(cur);
  to.set(cur);

  /** How far a pose is from where the body is now (bone turns in degrees, offsets in design units, the lighter bones counting less), for the blend's length. */
  function distTo(a: Float32Array, t: Traits) {
    let distance = 0;
    for (let b = 0; b < NB; b++) {
      const w = BW[b];
      if (!w) continue;
      const o = b * STRIDE;
      distance +=
        w *
        (3 * (Math.abs(cur[o] - a[o]) + Math.abs(cur[o + 1] - a[o + 1]) + Math.abs(cur[o + 2] - a[o + 2])) +
          Math.abs(cur[o + 3] - a[o + 3]) +
          Math.abs(cur[o + 4] - a[o + 4]) +
          Math.abs(cur[o + 5] - a[o + 5]));
    }
    return distance + Math.abs(glob.turn - t.turn) * 0.8;
  }

  /** A new target starts from where the body is right now (never a snap); `d` omitted, the blend is as long as the move is big. */
  function target(n: string, d?: number) {
    const P = POSES[n];
    if (!P) return false;
    const length = d == null ? blendFor(distTo(P.a, P.t)) : d;
    from.set(cur);
    Object.assign(gFrom, glob);
    name = n;
    pose = P;
    to.set(pose.a);
    Object.assign(gTo, pose.t);
    k = 0;
    dur = Math.max(0.05, length);
    return true;
  }

  function snap(n: string) {
    const P = POSES[n];
    if (!P) return;
    name = n;
    pose = P;
    cur.set(pose.a);
    from.set(cur);
    to.set(cur);
    k = 1;
    Object.assign(glob, pose.t);
    Object.assign(gFrom, pose.t);
    Object.assign(gTo, pose.t);
  }

  function step(dt: number) {
    if (k < 1) k = Math.min(1, k + dt / dur);
    for (let b = 0; b < NB; b++) {
      const nm = BONES[b].n;
      const u = clamp((k - (DELAY[nm] || 0)) / (1 - MAXD), 0, 1);
      const e = ease(u, OVER[nm] || 0);
      for (let q = 0; q < STRIDE; q++) cur[b * STRIDE + q] = from[b * STRIDE + q] + (to[b * STRIDE + q] - from[b * STRIDE + q]) * e;
    }
    // The traits follow the torso's timing.
    const ug = ease(clamp((k - 0.1) / (1 - MAXD), 0, 1), 0);
    for (let i = 0; i < TRAITS.length; i++) {
      const key = TRAITS[i];
      glob[key] = gFrom[key] + (gTo[key] - gFrom[key]) * ug;
    }
    bph += dt * glob.bfreq;
  }

  // The legs of the gait, written in place: [swing, lift].
  const legN: [number, number] = [0, 0];
  const legP: [number, number] = [0, 0];
  const legHN: [number, number] = [0, 0];
  const legHP: [number, number] = [0, 0];
  function legInto(out: [number, number], ph: number, off: number) {
    let u = (ph - off) % 1;
    if (u < 0) u += 1;
    if (u < SWING) {
      const q = u / SWING;
      out[0] = -1 + 2 * smooth3(q);
      out[1] = Math.sin(Math.PI * q);
    } else {
      out[0] = 1 - (2 * (u - SWING)) / (1 - SWING);
      out[1] = 0;
    }
  }

  const R = new Float64Array(9);
  const Rh = new Float64Array(9);
  const Rm = new Float64Array(9);
  const A = new Float64Array(9);

  /** Forward kinematics: adds breathing, the repeating motions and the head's look-at on top of the pose. */
  function solve(extra: SolveInput) {
    const t = extra.t || 0;
    const mo = extra.motion;
    const wg = Math.sin(t * 13) * glob.wig;
    const wg2 = Math.sin(t * 13 - 0.9) * glob.wig;
    const flk = Math.max(0, Math.sin(t * 3.3)) ** 2 * glob.flick;
    // The gait: a four-beat walk, each leg a quarter of a cycle after the one before (hind, fore on the
    // same side, the other hind, the other fore). A leg swings forward and up for the first 40% of its
    // cycle and then sweeps back along the ground, so the foot stays still on the floor.
    const gw = glob.walk * gait.amp;
    const ph = gait.phase;
    const gaitOn = gw > 0.001;
    if (gaitOn) {
      legInto(legN, ph, 0.25);
      legInto(legP, ph, 0.75);
      legInto(legHN, ph, 0);
      legInto(legHP, ph, 0.5);
    }
    const psi = glob.turn * D;
    for (let b = 0; b < NB; b++) {
      const o = b * STRIDE;
      const px = cur[o];
      let py = cur[o + 1];
      const pz = cur[o + 2];
      let rx = cur[o + 3] * D;
      let ry = cur[o + 4] * D;
      let rz = cur[o + 5] * D;
      const s = cur[o + 6];
      const nm = BONES[b].n;
      if (mo) {
        const br = Math.sin(bph) * glob.breath;
        if (nm === "torso") py += br * 0.35;
        else if (nm === "chest") py += br * 0.65;
        if (TAIL[b] >= 0) {
          const j = TAIL[b];
          ry += Math.sin(t * 1.7 + j * 0.9) * glob.tail * 0.075;
          rz += Math.sin(t * 1.1 + j * 0.7) * glob.tail * 0.05;
          // The tail swishes with the wiggle.
          ry += wg2 * (j < 3 ? 0.07 : 0.1);
          // The tip flicks, and quivers.
          if (j >= 3) {
            ry += Math.sin(t * 15 + j) * flk * 0.34;
            rz += Math.sin(t * 11 + j) * flk * 0.12;
            ry += Math.sin(t * 41 + j * 2) * glob.trem * 0.06;
            rz += Math.sin(t * 37 + j) * glob.trem * 0.1;
          }
        }
        // The butt wiggle: the rear swings, the front stays.
        if (nm === "hips") ry += wg * 0.13;
        if (nm === "torso") {
          ry -= wg * 0.11;
          py += Math.sin(t * 43) * glob.trem * 0.09;
        }
        if (nm === "chest") py += Math.sin(t * 43 + 1) * glob.trem * 0.09;
        if (nm === "head") {
          ry += Math.sin(t * 17) * glob.shake * 0.2 + Math.sin(t * 2.6) * glob.rub * 0.13;
          rz += Math.sin(t * 8.5) * glob.lick * 0.06;
          rx += Math.sin(t * 2.6 + 1.5) * glob.rub * 0.1;
        }
        if (nm === "lowerN") rz += Math.sin(t * 8.5 + 1) * glob.lick * 0.07;
        if (gaitOn) {
          // The legs (shoulder swing, elbow folding while the paw is in the air, haunch swing and lift),
          // the body's bob and twist, the tail's balance.
          const c2 = Math.sin(ph * TWO_PI * 2);
          if (nm === "upperN") rz += legN[0] * gw * LEG_F;
          else if (nm === "upperP") rz += legP[0] * gw * LEG_F;
          else if (nm === "lowerN") rz -= legN[1] * gw * ELBOW;
          else if (nm === "lowerP") rz -= legP[1] * gw * ELBOW;
          else if (nm === "thighN") {
            rz += legHN[0] * gw * LEG_H;
            py += legHN[1] * gw * HIND_LIFT;
          } else if (nm === "thighP") {
            rz += legHP[0] * gw * LEG_H;
            py += legHP[1] * gw * HIND_LIFT;
          } else if (nm === "footN") {
            // Flat on the floor against the haunch's swing, toe down as it lifts.
            rz += -legHN[0] * gw * LEG_H - legHN[1] * gw * 0.35;
            py += legHN[1] * gw * 1.0;
          } else if (nm === "footP") {
            rz += -legHP[0] * gw * LEG_H - legHP[1] * gw * 0.35;
            py += legHP[1] * gw * 1.0;
          } else if (nm === "hips") {
            ry += Math.sin(ph * TWO_PI) * gw * 0.06;
            py += c2 * gw * 0.22;
          } else if (nm === "torso") {
            ry -= Math.sin(ph * TWO_PI) * gw * 0.05;
            py += c2 * gw * 0.18;
          } else if (nm === "chest") py += c2 * gw * 0.16;
          else if (nm === "head") {
            ry += Math.sin(ph * TWO_PI + 0.6) * gw * 0.06;
            rz += c2 * gw * 0.03;
            py -= c2 * gw * 0.1;
          } else if (TAIL[b] >= 0) {
            const j = TAIL[b];
            ry += Math.sin(ph * TWO_PI - 0.5 - j * 0.55) * gw * 0.15;
            rz += Math.sin(ph * TWO_PI * 2 - j * 0.6) * gw * 0.04;
          }
        }
      }
      if (nm === "jaw") rz -= glob.mouth * 30 * D;
      turnInto(R, rx, ry, rz);
      let M = R;
      if (nm === "head") {
        // Look-at: yaw about the up axis, pitch about the side axis, applied before the pose's own
        // turn. Look 0 faces the rest direction, look 1 the pointer; on a turned body the pointer's
        // direction is taken relative to the body (and kept within what a neck allows).
        const aim = psi === 0 ? extra.yaw : clamp(wrapPi(extra.yaw - psi), -0.95, 1.7);
        const bias = extra.yaw0 * clamp(1 - Math.abs(psi) / 0.8, 0, 1);
        turnInto(Rh, 0, bias + (aim - bias) * glob.look, extra.pitch * glob.look);
        mulInto(Rm, Rh, R);
        M = Rm;
      }
      const pv = BONES[b].piv;
      const vx = pv[0] / STEP;
      const vy = pv[1] / STEP;
      const vz = pv[2] / STEP;
      // local = T(piv + p) · R · S · T(-piv)
      for (let i = 0; i < 9; i++) A[i] = M[i] * s;
      const tx = vx + px / STEP - (A[0] * vx + A[1] * vy + A[2] * vz);
      const ty = vy + py / STEP - (A[3] * vx + A[4] * vy + A[5] * vz);
      const tz = vz + pz / STEP - (A[6] * vx + A[7] * vy + A[8] * vz);
      const par = BONES[b].par;
      const w = b * 12;
      if (par < 0) {
        W[w] = A[0]; W[w + 1] = A[1]; W[w + 2] = A[2]; W[w + 3] = tx;
        W[w + 4] = A[3]; W[w + 5] = A[4]; W[w + 6] = A[5]; W[w + 7] = ty;
        W[w + 8] = A[6]; W[w + 9] = A[7]; W[w + 10] = A[8]; W[w + 11] = tz;
        if (psi !== 0) {
          // The whole body turns about the up axis through its middle: R · (p - c) + c.
          const cs = Math.cos(psi);
          const sn = Math.sin(psi);
          for (let q = 0; q < 4; q++) {
            const x0 = W[w + q];
            const z0 = W[w + 8 + q];
            W[w + q] = cs * x0 + sn * z0;
            W[w + 8 + q] = -sn * x0 + cs * z0;
          }
          W[w + 3] += TURN_C[0] - (cs * TURN_C[0] + sn * TURN_C[2]);
          W[w + 11] += TURN_C[2] - (-sn * TURN_C[0] + cs * TURN_C[2]);
        }
      } else {
        const p = par * 12;
        for (let r = 0; r < 3; r++) {
          const a0 = W[p + r * 4];
          const a1 = W[p + r * 4 + 1];
          const a2 = W[p + r * 4 + 2];
          const at = W[p + r * 4 + 3];
          W[w + r * 4] = a0 * A[0] + a1 * A[3] + a2 * A[6];
          W[w + r * 4 + 1] = a0 * A[1] + a1 * A[4] + a2 * A[7];
          W[w + r * 4 + 2] = a0 * A[2] + a1 * A[5] + a2 * A[8];
          W[w + r * 4 + 3] = a0 * tx + a1 * ty + a2 * tz + at;
        }
      }
    }
    return W;
  }

  // The toy ball is physics, not a pose: its place and turn are set from outside (Rm: a 3 × 3 turn,
  // C: where its middle is, voxel units); the pose only gives its scale.
  const BALL_C0: Vec3 = [34 / STEP, 3.1 / STEP, 0];
  const BALL = BONE.ball;
  function placeBall(turn: ArrayLike<number>, C: Vec3) {
    const sc = cur[BALL * STRIDE + 6];
    const w = BALL * 12;
    for (let i = 0; i < 9; i++) A[i] = turn[i] * sc;
    W[w] = A[0]; W[w + 1] = A[1]; W[w + 2] = A[2]; W[w + 3] = C[0] - (A[0] * BALL_C0[0] + A[1] * BALL_C0[1] + A[2] * BALL_C0[2]);
    W[w + 4] = A[3]; W[w + 5] = A[4]; W[w + 6] = A[5]; W[w + 7] = C[1] - (A[3] * BALL_C0[0] + A[4] * BALL_C0[1] + A[5] * BALL_C0[2]);
    W[w + 8] = A[6]; W[w + 9] = A[7]; W[w + 10] = A[8]; W[w + 11] = C[2] - (A[6] * BALL_C0[0] + A[7] * BALL_C0[1] + A[8] * BALL_C0[2]);
  }
  /** A point of the rest model (voxel units) carried by a bone, written into `o`. */
  function carry(b: number, p: Vec3, o: Vec3) {
    const w = b * 12;
    o[0] = W[w] * p[0] + W[w + 1] * p[1] + W[w + 2] * p[2] + W[w + 3];
    o[1] = W[w + 4] * p[0] + W[w + 5] * p[1] + W[w + 6] * p[2] + W[w + 7];
    o[2] = W[w + 8] * p[0] + W[w + 9] * p[1] + W[w + 10] * p[2] + W[w + 11];
    return o;
  }

  return {
    target,
    snap,
    step,
    solve,
    carry,
    placeBall,
    glob,
    gait,
    W,
    get ballScale() {
      return cur[BALL * STRIDE + 6];
    },
    get dur() {
      return dur;
    },
    get moving() {
      return k < 1;
    },
    get name() {
      return name;
    },
    get k() {
      return k;
    },
  };
}

export type Rig = ReturnType<typeof createRig>;

import { rng } from "../random";

// The cat's model (Virtual Pet, DESIGN.md, Effects): a procedural voxel Scottish Fold, sampled once in its
// sitting pose as a set of rigid voxel groups (bones): hips, torso, chest, head, two front legs, two
// hind legs, a five-link tail and the toy ball. Every voxel belongs to one bone and never changes
// bone; poses are bone transforms (`rig.ts`), so no voxel ever leaves its body part. Each bone is
// sampled as its own hollow shell, so a part that turns away from its neighbour is still closed.
// Model space: x forward (the cat faces +x), y up, z to the side. Positions are in voxel units
// (STEP design units each).

/** A point or a direction, in voxel units or design units as the module says. */
export type Vec3 = [number, number, number];
type Box = [number, number, number, number, number, number];

/** The body's yaw (the cat faces the screen's lower left), and its pitch (a little from above). */
export const VIEW_YAW = -2.35;
export const VIEW_PITCH = 0.2;
/** Design units a voxel is wide, and the model's height in voxels, for the voxel size. */
export const STEP = 0.8;
export const MODEL_HEIGHT = 62;

/** Palette slots of a voxel's tone (the colours are read in the cat's scene). */
export const T = {
  FUR_DARK: 0,
  FUR_MID: 1,
  FUR_LIGHT: 2,
  PALE_DARK: 3,
  PALE_MID: 4,
  PALE_LIGHT: 5,
  PUPIL: 6,
  IRIS: 7,
  RIM: 8,
  SPARK: 9,
  NOSE: 10,
  BALL: 11,
  EAR: 12,
  TONGUE: 13,
  MOUTH: 14,
} as const;
// Tone codes 0 to 14 are fixed slots. FUR and PALE are lit by the shader from the voxel's turned normal.
const FUR = 20;
const PALE = 21;

// ---------------------------------------------------------------- solids

type Solid = { box: Box; fn: (x: number, y: number, z: number) => boolean; prio?: number; kind?: number; tone?: number; zone?: number };
type SolidOptions = { prio?: number; kind?: number; tone?: number; zone?: number };

const ell = (cx: number, cy: number, cz: number, a: number, b: number, c: number, o: SolidOptions = {}): Solid => ({
  ...o,
  box: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c],
  fn: (x, y, z) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 + ((z - cz) / c) ** 2 <= 1,
});

function cap(p: Vec3, q: Vec3, r0: number, r1: number, o: SolidOptions = {}): Solid {
  const ab: Vec3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  const l2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
  const R = Math.max(r0, r1);
  return {
    ...o,
    box: [
      Math.min(p[0], q[0]) - R,
      Math.max(p[0], q[0]) + R,
      Math.min(p[1], q[1]) - R,
      Math.max(p[1], q[1]) + R,
      Math.min(p[2], q[2]) - R,
      Math.max(p[2], q[2]) + R,
    ],
    fn: (x, y, z) => {
      const t = Math.max(0, Math.min(1, ((x - p[0]) * ab[0] + (y - p[1]) * ab[1] + (z - p[2]) * ab[2]) / l2));
      const r = r0 + (r1 - r0) * t;
      return (x - (p[0] + ab[0] * t)) ** 2 + (y - (p[1] + ab[1] * t)) ** 2 + (z - (p[2] + ab[2] * t)) ** 2 <= r * r;
    },
  };
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const orth = (a: Vec3, n: Vec3): Vec3 => {
  const d = dot(a, n);
  return norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
};

type Frame = { pos: Vec3; toLocal(x: number, y: number, z: number): Vec3; toWorld(l: Vec3): Vec3 };

/** The head's frame: R = Ry(yaw) Rz(-pitch) Rx(roll); a pitch above 0 looks down. */
function frame(pos: Vec3, yaw = 0, pitch = 0, roll = 0): Frame {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(-pitch);
  const sp = Math.sin(-pitch);
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const mul = (A: number[][], B: number[][]) =>
    A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]];
  const Rz = [[cp, -sp, 0], [sp, cp, 0], [0, 0, 1]];
  const Rx = [[1, 0, 0], [0, cr, -sr], [0, sr, cr]];
  const R = mul(mul(Ry, Rz), Rx);
  return {
    pos,
    toLocal: (x, y, z) => {
      const v = [x - pos[0], y - pos[1], z - pos[2]];
      return [
        R[0][0] * v[0] + R[1][0] * v[1] + R[2][0] * v[2],
        R[0][1] * v[0] + R[1][1] * v[1] + R[2][1] * v[2],
        R[0][2] * v[0] + R[1][2] * v[1] + R[2][2] * v[2],
      ];
    },
    toWorld: (l) => [
      pos[0] + R[0][0] * l[0] + R[0][1] * l[1] + R[0][2] * l[2],
      pos[1] + R[1][0] * l[0] + R[1][1] * l[1] + R[1][2] * l[2],
      pos[2] + R[2][0] * l[0] + R[2][1] * l[1] + R[2][2] * l[2],
    ],
  };
}

/** A solid given in a frame's own coordinates. */
function hs(f: Frame, fn: (x: number, y: number, z: number) => boolean, o: SolidOptions = {}): Solid {
  const [px, py, pz] = f.pos;
  const R = 17;
  return {
    prio: 2,
    ...o,
    box: [px - R, px + R, py - R, py + R, pz - R, pz + R],
    fn: (x, y, z) => {
      const l = f.toLocal(x, y, z);
      return fn(l[0], l[1], l[2]);
    },
  };
}
const lell = (cx: number, cy: number, cz: number, a: number, b: number, c: number) => (x: number, y: number, z: number) =>
  ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 + ((z - cz) / c) ** 2 <= 1;

// The head: skull, cheeks, upper muzzle, nose (head bone); the folded ears (flat flaps hugging the
// skull, pointing forward and down, each its own bone); the lower jaw: the chin and the lower part of
// the muzzle, cut at CUT, so the mouth can open and show its inside (jaw bone, and a tongue).
const HEAD = frame([10.5, 33.6, 0], 0, 0.06, 0);
/** The mouth line, head-local y. */
const CUT = -4.5;
const MUZZLE = lell(9.4, -3.7, 0, 4.2, 3.2, 5);

function headSolids(f: Frame) {
  const S: Solid[] = [];
  S.push(hs(f, lell(0, 0, 0, 11.2, 9.8, 11.8)));
  // The cheeks: slim, inside the skull's width.
  for (const s of [-1, 1]) S.push(hs(f, lell(3.6, -3.4, s * 6.1, 6.4, 4.8, 4.2)));
  S.push(hs(f, (x, y, z) => y >= CUT && MUZZLE(x, y, z), { kind: 1, prio: 3 }));
  S.push(hs(f, lell(12.9, -1.7, 0, 1.5, 1.1, 2.1), { prio: 4, tone: T.NOSE }));
  return S;
}

function earSolids(f: Frame, s: number) {
  const n = norm([0.12, 0.78, s * 0.62]);
  const fw = orth([1, -0.42, s * 0.28], n);
  const sd = cross(n, fw);
  const c: Vec3 = [2.4, 8.2, s * 6.9];
  return [
    hs(
      f,
      (x, y, z) => {
        const d: Vec3 = [x - c[0], y - c[1], z - c[2]];
        return (dot(d, n) / 1.7) ** 2 + (dot(d, fw) / 4.4) ** 2 + (dot(d, sd) / 3.7) ** 2 <= 1;
      },
      { prio: 3, tone: T.EAR },
    ),
  ];
}

function jawSolids(f: Frame) {
  return [
    hs(f, lell(8.2, -6.9, 0, 3.2, 2.4, 3.5), { kind: 1, prio: 3 }),
    hs(f, (x, y, z) => y < CUT && MUZZLE(x, y, z), { kind: 1, prio: 3 }),
    // The tongue: hidden until it is put out.
    hs(f, lell(13.0, -5.1, 0, 3.2, 0.85, 1.7), { prio: 2, tone: T.TONGUE, zone: 4 }),
  ];
}

// Face painting in head-local coordinates. Normal cat proportions: the eye is a round disc about 28%
// of the head's width; its colours are decided in the shader from the eye's own coordinates (u across,
// outward positive; v up; in eye radii), so the lids, the happy arcs, the pupils and the wide-eyed look
// are all one voxel pattern. Returns the tone, the zone (1 eye, 2 roof of the mouth, 3 floor of the
// mouth, 6 back of the mouth) and the eye coordinates.
const EYE_R = 3.3;
const EYE_Z = 5.5;
const EYE_Y = 0.2;
/** The eye is a little wider across, so it looks round in the hero's three-quarter view. */
const EYE_W = 1.22;

type Paint = { tone: number | null; zone: number; u: number; v: number; side: number };

function facePaint(l: Vec3, isJaw: boolean): Paint {
  const [lx, ly, lz] = l;
  const out: Paint = { tone: null, zone: 0, u: 0, v: 0, side: 0 };
  if (isJaw) {
    if (ly > CUT - 1.3 && lx > 4 && Math.abs(lz) < 4.9) out.zone = 3;
    return out;
  }
  if (lx > 4.5) {
    const s = lz >= 0 ? 1 : -1;
    const u = ((lz - s * EYE_Z) * s) / (EYE_R * EYE_W);
    const v = (ly - EYE_Y) / EYE_R;
    if (Math.hypot(u, v) < 1.3) {
      out.zone = 1;
      out.u = u;
      out.v = v;
      out.side = s;
      return out;
    }
  }
  // The roof of the mouth, and its back.
  if (lx > 5 && ly >= CUT && ly < CUT + 1.0 && Math.abs(lz) < 5) {
    out.zone = 2;
    return out;
  }
  if (lx > 5.5 && lx < 11 && ly > CUT - 4.5 && ly < CUT + 0.5 && Math.abs(lz) < 4.2) {
    out.zone = 6;
    return out;
  }
  // A small mouth under the nose.
  if (lx > 9.6 && ly < -2.2 && ly > -5 && Math.abs(lz) < 3.6) {
    const yc = -3.2 - 0.95 * Math.abs(Math.sin(lz * 0.9));
    if (Math.abs(ly - yc) < 0.55) {
      out.tone = T.PUPIL;
      return out;
    }
    if (Math.abs(lz) < 0.55 && ly > yc - 0.2 && ly < -2.4) {
      out.tone = T.PUPIL;
      return out;
    }
  }
  // A single mark on the forehead, no brows.
  if (lx > -2 && ly > 4.6 && ly < 8.4 && lx < 9 && Math.abs(lz) < 0.7) out.tone = T.FUR_DARK;
  return out;
}

// ---------------------------------------------------------------- tail curve

function catmull(pts: Vec3[], n: number) {
  const out: Vec3[] = [];
  const g = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const segs = pts.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * segs;
    const i = Math.min(segs - 1, Math.floor(u));
    const t = u - i;
    const p0 = g(i - 1);
    const p1 = g(i);
    const p2 = g(i + 1);
    const p3 = g(i + 2);
    out.push(
      [0, 1, 2].map(
        (a) =>
          0.5 *
          (2 * p1[a] +
            (-p0[a] + p2[a]) * t +
            (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t +
            (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t * t * t),
      ) as Vec3,
    );
  }
  return out;
}
const TAIL_PTS: Vec3[] = [[-17, 8, 0], [-25, 9, 2], [-30, 14, 3.5], [-30, 22, 3], [-25, 29, 1.5], [-21, 31.5, 0.5]];
const TAIL_R = [3.8, 2.1];
const TAIL_N = 5;
const TAIL_CURVE = catmull(TAIL_PTS, 60);
const tailAt = (s: number) => TAIL_CURVE[Math.round(s * 60)];

// ---------------------------------------------------------------- bones

/** `par` is the parent's index (-1 for none); `piv` is the joint (model space, design units) the bone turns about. */
export type Bone = { n: string; par: number; piv: Vec3 };
type BoneDef = { n: string; par: string | null; piv: Vec3 };

const hw = (p: Vec3) => HEAD.toWorld(p);
const SHOULDER = (s: number): Vec3 => [6.8, 14.5, s * 5.7];
const ELBOW = (s: number): Vec3 => [7.7, 7.9, s * 5.7];

const DEFS: BoneDef[] = [
  { n: "hips", par: null, piv: [-8, 6, 0] },
  { n: "torso", par: "hips", piv: [-3, 12, 0] },
  { n: "chest", par: "torso", piv: [3, 19, 0] },
  { n: "head", par: "chest", piv: [5, 25.5, 0] },
  { n: "earN", par: "head", piv: hw([1.5, 7.0, -6.0]) },
  { n: "earP", par: "head", piv: hw([1.5, 7.0, 6.0]) },
  { n: "jaw", par: "head", piv: hw([3.5, CUT, 0]) },
  { n: "upperN", par: "torso", piv: SHOULDER(-1) },
  { n: "lowerN", par: "upperN", piv: ELBOW(-1) },
  { n: "upperP", par: "torso", piv: SHOULDER(1) },
  { n: "lowerP", par: "upperP", piv: ELBOW(1) },
  { n: "thighN", par: "hips", piv: [-8, 13, -9] },
  { n: "thighP", par: "hips", piv: [-8, 13, 9] },
  // The hind foot, with the short lower leg above it: it turns about the ankle, so it can stay flat on the floor as the haunch swings.
  { n: "footN", par: "thighN", piv: [-1.5, 3.4, -10] },
  { n: "footP", par: "thighP", piv: [-1.5, 3.4, 10] },
  ...Array.from({ length: TAIL_N }, (_, k) => ({
    n: `tail${k}`,
    par: k === 0 ? "hips" : `tail${k - 1}`,
    piv: tailAt(k / TAIL_N),
  })),
  { n: "ball", par: null, piv: [34, 3.1, 0] },
];

export const NB = DEFS.length;
export const BONE: Record<string, number> = Object.fromEntries(DEFS.map((b, i) => [b.n, i]));
export const BONES: Bone[] = DEFS.map((b) => ({ n: b.n, par: b.par === null ? -1 : BONE[b.par], piv: b.piv }));

export const REST_HEAD = HEAD.pos.map((v) => v / STEP) as Vec3;
export const REST_BUBBLE: Vec3 = [HEAD.pos[0] / STEP, HEAD.toWorld([0, 13.5, 0])[1] / STEP, HEAD.pos[2] / STEP];
/** The tongue is drawn pulled back to here when it is not put out (voxel units). */
export const TONGUE_BASE_X = (HEAD.pos[0] + 7.5) / STEP;

function boneSolids() {
  const B: Solid[][] = Array.from({ length: NB }, () => []);
  B[BONE.hips].push(ell(-8, 9.5, 0, 13.4, 9.7, 12.4, { prio: 0 }));
  B[BONE.torso].push(ell(3.6, 15, 0, 10.2, 10.8, 10.6, { prio: 0 }), ell(9.4, 15.4, 0, 5.4, 10.4, 8.6, { prio: 1, kind: 1 }));
  B[BONE.chest].push(ell(6.6, 24.2, 0, 7.8, 5.6, 8, { prio: 0 }));
  B[BONE.head].push(...headSolids(HEAD));
  for (const s of [-1, 1]) {
    const ub = s < 0 ? BONE.upperN : BONE.upperP;
    const lb = s < 0 ? BONE.lowerN : BONE.lowerP;
    const tb = s < 0 ? BONE.thighN : BONE.thighP;
    const eb = s < 0 ? BONE.earN : BONE.earP;
    // The foreleg in two links, with an elbow.
    B[ub].push(cap([6.8, 13, s * 5.7], [7.7, 7.9, s * 5.7], 3.7, 3.45, { prio: 0 }));
    B[lb].push(cap([7.7, 7.9, s * 5.7], [8.6, 2.8, s * 5.7], 3.45, 3.2, { prio: 0 }), ell(10.4, 1.7, s * 5.7, 4.6, 1.8, 3.5, { prio: 1, kind: 1 }));
    const fb = s < 0 ? BONE.footN : BONE.footP;
    B[tb].push(ell(-7.5, 8.8, s * 10, 9.6, 8.8, 5.6, { prio: 0 }));
    B[fb].push(cap([-5.5, 6.6, s * 10], [-0.8, 2.4, s * 10.2], 3.0, 2.4, { prio: 0 }), ell(2.6, 1.6, s * 10.2, 6.2, 1.9, 3.1, { prio: 1, kind: 1 }));
    B[eb].push(...earSolids(HEAD, s));
  }
  B[BONE.jaw].push(...jawSolids(HEAD));
  // The toy ball: red with six white spots (one on each axis), so a turning ball shows its turn.
  B[BONE.ball].push(ell(34, 3.1, 0, 3.1, 3.1, 3.1, { prio: 5, tone: T.BALL }));
  for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
    const px = 34 + dx * 3.1;
    const py = 3.1 + dy * 3.1;
    const pz = dz * 3.1;
    const r = 1.55;
    B[BONE.ball].push({
      prio: 6,
      tone: T.SPARK,
      box: [px - r, px + r, py - r, py + r, pz - r, pz + r],
      fn: (x, y, z) => (x - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2 <= r * r && (x - 34) ** 2 + (y - 3.1) ** 2 + z ** 2 <= 3.1 * 3.1,
    });
  }
  return B;
}

// ---------------------------------------------------------------- sampling

const X0 = -42;
const X1 = 46;
const Y0 = 0;
const Y1 = 60;
const Z0 = -26;
const Z1 = 28;
const NX = Math.ceil((X1 - X0) / STEP);
const NY = Math.ceil((Y1 - Y0) / STEP);
const NZ = Math.ceil((Z1 - Z0) / STEP);
const cxl = (i: number) => X0 + (i + 0.5) * STEP;
const cyl = (j: number) => Y0 + (j + 0.5) * STEP;
const czl = (k: number) => Z0 + (k + 0.5) * STEP;
const id = (i: number, j: number, k: number) => (k * NY + j) * NX + i;
const range = (a: number, b: number, o: number, n: number) => [Math.max(0, Math.floor((a - o) / STEP)), Math.min(n - 1, Math.ceil((b - o) / STEP))];

/** The sun in model space: the old view-space light turned back through the cat's view. */
export const LIGHT_DIR: Vec3 = (() => {
  const cyw = Math.cos(VIEW_YAW);
  const syw = Math.sin(VIEW_YAW);
  const cp = Math.cos(VIEW_PITCH);
  const sp = Math.sin(VIEW_PITCH);
  const Lv = [-0.45, 0.8, 0.55];
  const lx = Lv[0];
  const ly = Lv[1] * cp + Lv[2] * sp;
  const lz = -Lv[1] * sp + Lv[2] * cp;
  const L: Vec3 = [lx * cyw - lz * syw, ly, lx * syw + lz * cyw];
  const ll = Math.hypot(...L);
  return L.map((v) => v / ll) as Vec3;
})();

type Extra = { x: number; y: number; z: number; s: number; r: number };

type Out = {
  pos: number[];
  bone: number[];
  nrm: number[];
  code: number[];
  zone: number[];
  puff: number[];
  face: number[];
  rnd: number[];
};

/** The sampling grid: one cell per voxel place, what occupies it, and how it is painted. */
function createGrid() {
  const N = NX * NY * NZ;
  return {
    occ: new Uint8Array(N),
    kind: new Uint8Array(N),
    prio: new Int8Array(N),
    tone: new Int8Array(N),
    wgt: new Float32Array(N),
    tailBand: new Uint8Array(N),
    zon: new Int8Array(N),
    tailW: new Float32Array(N),
  };
}

function sampleBone(
  grid: ReturnType<typeof createGrid>,
  bi: number,
  solids: Solid[],
  extra: Extra[] | null,
  out: Out,
  rand: () => number,
) {
  const { occ, kind, prio, tone, wgt, tailBand, zon, tailW } = grid;
  // Rasterise this bone alone.
  let bi0 = 1e9;
  let bi1 = -1;
  let bj0 = 1e9;
  let bj1 = -1;
  let bk0 = 1e9;
  let bk1 = -1;
  const touched: number[] = [];
  const mark = (i0: number, i1: number, j0: number, j1: number, k0: number, k1: number) => {
    bi0 = Math.min(bi0, i0);
    bi1 = Math.max(bi1, i1);
    bj0 = Math.min(bj0, j0);
    bj1 = Math.max(bj1, j1);
    bk0 = Math.min(bk0, k0);
    bk1 = Math.max(bk1, k1);
  };
  for (const s of solids) {
    const [i0, i1] = range(s.box[0], s.box[1], X0, NX);
    const [j0, j1] = range(s.box[2], s.box[3], Y0, NY);
    const [k0, k1] = range(s.box[4], s.box[5], Z0, NZ);
    mark(i0, i1, j0, j1, k0, k1);
    const pr = s.prio ?? 0;
    for (let k = k0; k <= k1; k++)
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const n = id(i, j, k);
          if (occ[n] && prio[n] > pr) continue;
          if (!s.fn(cxl(i), cyl(j), czl(k))) continue;
          if (!occ[n]) touched.push(n);
          occ[n] = 1;
          kind[n] = s.kind ?? 0;
          prio[n] = pr;
          tone[n] = s.tone ?? -1;
          wgt[n] = 0;
          tailBand[n] = 0;
          zon[n] = s.zone ?? 0;
          tailW[n] = 0;
        }
  }
  if (extra) {
    for (const e of extra) {
      const [i0, i1] = range(e.x - e.r, e.x + e.r, X0, NX);
      const [j0, j1] = range(e.y - e.r, e.y + e.r, Y0, NY);
      const [k0, k1] = range(e.z - e.r, e.z + e.r, Z0, NZ);
      mark(i0, i1, j0, j1, k0, k1);
      for (let k = k0; k <= k1; k++)
        for (let j = j0; j <= j1; j++)
          for (let i = i0; i <= i1; i++) {
            if (cyl(j) < 0.4) continue;
            if ((cxl(i) - e.x) ** 2 + (cyl(j) - e.y) ** 2 + (czl(k) - e.z) ** 2 > e.r * e.r) continue;
            const n = id(i, j, k);
            if (!occ[n]) touched.push(n);
            occ[n] = 1;
            kind[n] = e.s > 0.9 ? 1 : 0;
            prio[n] = 0;
            tone[n] = -1;
            wgt[n] = e.s;
            tailBand[n] = Math.floor(e.s * 9) % 2 === 1 ? 1 : 0;
            zon[n] = 0;
            tailW[n] = 0.7 + 0.3 * e.s;
          }
    }
  }
  const at = (i: number, j: number, k: number) => (i < 0 || j < 0 || k < 0 || i >= NX || j >= NY || k >= NZ ? 0 : occ[id(i, j, k)]);
  for (let k = bk0; k <= bk1; k++)
    for (let j = bj0; j <= bj1; j++)
      for (let i = bi0; i <= bi1; i++) {
        const n = id(i, j, k);
        if (!occ[n]) continue;
        // A voxel wholly inside the solid is never seen: only the shell is kept.
        if (at(i + 1, j, k) && at(i - 1, j, k) && at(i, j + 1, k) && at(i, j - 1, k) && at(i, j, k + 1) && at(i, j, k - 1)) continue;
        let nx = 0;
        let ny = 0;
        let nz = 0;
        for (let c = -2; c <= 2; c++)
          for (let b = -2; b <= 2; b++)
            for (let a = -2; a <= 2; a++) {
              if (!a && !b && !c) continue;
              if (at(i + a, j + b, k + c)) {
                nx -= a;
                ny -= b;
                nz -= c;
              }
            }
        const nl = Math.hypot(nx, ny, nz) || 1;
        let code = tone[n] >= 0 ? tone[n] : kind[n] ? PALE : FUR;
        let zone = zon[n];
        let fu = 0;
        let fv = 0;
        let fs = 0;
        if ((bi === BONE.head || bi === BONE.jaw) && tone[n] < 0 && zone === 0) {
          const p = facePaint(HEAD.toLocal(cxl(i), cyl(j), czl(k)), bi === BONE.jaw);
          if (p.tone !== null) code = p.tone;
          zone = p.zone;
          fu = p.u;
          fv = p.v;
          fs = p.side;
        }
        out.pos.push(cxl(i) / STEP, cyl(j) / STEP, czl(k) / STEP);
        out.bone.push(bi);
        out.nrm.push(nx / nl, ny / nl, nz / nl, tailBand[n]);
        out.code.push(code);
        out.zone.push(zone);
        out.puff.push(tailW[n]);
        out.rnd.push(rand());
        out.face.push(fu, fv, fs, 0);
      }
  for (const n of touched) {
    occ[n] = 0;
    tone[n] = -1;
    zon[n] = 0;
  }
}

/** The finished model: flat arrays, one entry per voxel. */
export type CatModel = {
  /** How many voxels the cat has. */
  count: number;
  /** Place in voxel units, three numbers a voxel. */
  pos: Float32Array;
  /** The bone each voxel belongs to. */
  bone: Float32Array;
  /** The turned normal, and whether the voxel is in a tail's lighter band; four numbers a voxel. */
  nrm: Float32Array;
  /** Tone code, zone, how much a puffed tail spreads it, and a random number a voxel. */
  code: Float32Array;
  zone: Float32Array;
  puff: Float32Array;
  rnd: Float32Array;
  /** The eye's coordinates: across, up, side; four numbers a voxel. */
  face: Float32Array;
};

/** Builds the model once, yielding to the browser after each bone so that it causes no long task. */
export async function buildCat(onBone?: () => void): Promise<CatModel> {
  const rand = rng(7);
  const solids = boneSolids();
  const grid = createGrid();
  const out: Out = { pos: [], bone: [], nrm: [], code: [], zone: [], puff: [], face: [], rnd: [] };
  for (let b = 0; b < NB; b++) {
    let extra: Extra[] | null = null;
    if (BONES[b].n.startsWith("tail")) {
      const k = +BONES[b].n.slice(4);
      // A little overlap so a bent joint stays closed.
      const s0 = Math.max(0, k / TAIL_N - 0.03);
      const s1 = Math.min(1, (k + 1) / TAIL_N + 0.03);
      extra = [];
      for (let q = Math.round(s0 * 60); q <= Math.round(s1 * 60); q++) {
        const s = q / 60;
        const [x, y, z] = TAIL_CURVE[q];
        extra.push({ x, y, z, s, r: TAIL_R[0] + (TAIL_R[1] - TAIL_R[0]) * s });
      }
    }
    sampleBone(grid, b, solids[b], extra, out, rand);
    onBone?.();
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return {
    count: out.bone.length,
    pos: Float32Array.from(out.pos),
    bone: Float32Array.from(out.bone),
    nrm: Float32Array.from(out.nrm),
    code: Float32Array.from(out.code),
    zone: Float32Array.from(out.zone),
    puff: Float32Array.from(out.puff),
    face: Float32Array.from(out.face),
    rnd: Float32Array.from(out.rnd),
  };
}

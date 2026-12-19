import { smooth } from "@/background/math";
import { rng } from "@/background/random";
import { snap } from "./device-pixels";
import { hash } from "./loader-layout";

// The plan of the rift (Pixel Transition, rift form, in `TOOLKIT.md`): a grid of square blocks whose
// centre block is the centre of the screen; a crack one block thick that runs from it to both edges
// in stuttering bursts, the right half the left one mirrored with small changes; and, behind the
// crack, columns that open in chunks, so the gap's edge is ragged and every block still vanishes at
// once. It is the reference's own plan (`design/prototype/src/rift.js`), seeded, with the horizontal
// crack only. The plan is a function of its size, its block, and its seed; its state is a function
// of time (`advance`), so any moment can be set and read on its own.
//
// The settings that `DESIGN.md` (Effects) gives are named in seconds, and become milliseconds where
// the plan uses them (`ms`): the plan's own arithmetic, like the frame loop's clock, is in
// milliseconds, as the reference writes it.

/** The square block, in CSS pixels. */
export const BLOCK = 12;
/** The rift is open this long after its first block: any time from `OPENS_FROM` to `OPENS_TO`, in seconds. */
export const OPENS_FROM = 3.7;
export const OPENS_TO = 4.4;
/** A column opens this long after the crack passed it, in seconds. */
export const COLUMN_LAG = 0.65;

const MS = 1000;
/** Whole milliseconds in `seconds`: a named setting at its point of use. */
export const ms = (seconds: number) => Math.round(seconds * MS);
/** How far, as a share of a column's opening time, a chunk's moment may stray; and how the opening speeds up (depth grows as time to the power 1/GAMMA). */
const STRAY = 0.12;
const GAMMA = 1.55;
/** The crack takes at most this long from the centre to an edge, and this long at least, in seconds. */
const CRACK_MAX = 1.25;
const CRACK_MIN = 0.7;
/** Nothing opens in the last stretch of the rift: the last chunk is gone this long before it ends, in seconds. */
const LAST_CHUNK = 0.15;

/** The block in whole device pixels. */
export const blockFor = (dpr: number) => snap(BLOCK, dpr);

type Branch = { at: number; L2: number; dy2: number; delay: number };
type Segment = { L: number; dy: number; gap: number; sweep: number; split: boolean; micro: number; br: Branch | null };
type Column = { lo: number; hi: number; t: number };
/** One block of the crack: its column `u` from the centre, its row `y`, the moment it appears (ms), and whether it is a branch. */
export type CrackBlock = { i: number; u: number; y: number; t: number; branch: boolean; n: number };

const vnoise = (x: number, seed: number) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i * 31 + seed) * (1 - u) + hash((i + 1) * 31 + seed) * u;
};

/** What a block of the lip burns as. */
export const HEAT = { none: 0, white: 1, orange: 2, red: 3 } as const;
/** The outer edge of each colour, in blocks from the gap (jittered per block). */
const BAND = { white: 1.9, orange: 4.2, red: 7 };
/** How often, in seconds, a block of the lip, of the crack line, or of its embers re-rolls; by how many blocks at most a band edge strays; and the share of blocks just ahead of the fire that glow. */
export const FLICKER_EVERY = 0.11;
const FLICKER_MS = ms(FLICKER_EVERY);
const FLICKER = 1.1;
const EMBER = 0.075;

/**
 * What the block `k` blocks from the gap burns as, `idx` being its place on the lip, `age` ms after
 * its column opened, at `t` ms: White nearest the gap, then Orange, then Red, then the cover, with
 * a few embers just beyond. A young column burns narrow, and the edges flicker block by block.
 */
export function heatBand(k: number, idx: number, age: number, t: number) {
  const spread = 0.25 + 0.75 * smooth(0, 400, age);
  const slot = Math.floor(t / FLICKER_MS + hash(idx * 5 + 3) * 4);
  const reach = (k + (hash(idx * 3 + 17) * 2 - 1) * 0.9 + (hash(idx * 13 + slot * 977) - 0.5) * FLICKER) / spread;
  if (reach < BAND.white) return HEAT.white;
  if (reach < BAND.orange) return HEAT.orange;
  if (reach < BAND.red) return HEAT.red;
  if (reach < BAND.red + 2.6 && hash(idx * 17 + Math.floor(t / 170) * 331) < EMBER) return hash(idx * 19 + 5) < 0.3 ? HEAT.orange : HEAT.red;
  return HEAT.none;
}

export type RiftPlan = ReturnType<typeof createRiftPlan>;

/**
 * Plans the rift on a screen of `width` by `height` device pixels, in blocks of `block` device
 * pixels: the crack's blocks and when each appears, and when each column opens and how its gap
 * deepens. `advance(t)` sets the state to `t` ms after the first block.
 */
export function createRiftPlan({ width, height, block, seed }: { width: number; height: number; block: number; seed: number }) {
  const rand = rng(seed);
  const sw = (rand() * 1000) | 0;

  // ---- the grid: the centre block is centred on the screen, blocks run -halfColumns..halfColumns and -halfRows..halfRows from it
  const NU = Math.ceil((width / 2 - block / 2) / block);
  const NV = Math.ceil((height / 2 - block / 2) / block);
  const NC = 2 * NU + 1;
  const gx0 = Math.round(width / 2 - block / 2) - NU * block;
  const gy0 = Math.round(height / 2 - block / 2) - NV * block;
  const gx = (c: number) => gx0 + (c + NU) * block;
  const gy = (r: number) => gy0 + (r + NV) * block;

  /**
   * Writes into `out` the pixel box (x, y, width, height) of column `u` from row `v0` up to, not
   * including, row `v1`, cut to the screen, and tells whether any of it is on the screen. `v0` and
   * `v1` may be infinite.
   */
  function rect(u: number, v0: number, v1: number, out: Int32Array) {
    const x0 = Math.max(0, gx(u));
    const x1 = Math.min(width, gx(u) + block);
    const y0 = Math.max(0, v0 === -Infinity ? 0 : gy(v0));
    const y1 = Math.min(height, v1 === Infinity ? height : gy(v1));
    if (x1 <= x0 || y1 <= y0) return false;
    out[0] = x0;
    out[1] = y0;
    out[2] = x1 - x0;
    out[3] = y1 - y0;
    return true;
  }

  // ---- 1. the crack line
  const crack = Math.min(ms(CRACK_MAX), ms(CRACK_MIN) + NU * 9) * (0.97 + rand() * 0.06);
  const ymax = Math.max(3, Math.min(6, Math.floor(NV * 0.14)));
  const branchOf = (dy: number): Branch => ({
    at: Math.floor(rand() * 3),
    L2: 2 + Math.floor(rand() * 4),
    dy2: dy === 0 ? (rand() < 0.5 ? -1 : 1) : rand() < 0.35 ? -2 * Math.sign(dy) : -Math.sign(dy),
    delay: 20 + rand() * 40,
  });
  /** A list of segments: a run of columns that rise, fall, or run level, with how each is timed. */
  function segments(len: number) {
    const segs: Segment[] = [];
    let cols = 0;
    let y = 0;
    let sign = rand() < 0.5 ? -1 : 1;
    while (cols < len + 8) {
      const L = 2 + Math.floor(rand() * 7);
      const r = rand();
      const mag = r < 0.26 ? 0 : r < 0.8 ? 1 : 2;
      if (rand() < 0.62) sign = -sign;
      if (y >= ymax) sign = -1;
      else if (y <= -ymax) sign = 1;
      const dy = sign * mag;
      y += dy * L;
      cols += L;
      segs.push({
        L,
        dy,
        gap: rand() < 0.14 ? 120 + rand() * 90 : 28 + rand() * 55,
        sweep: 7 + rand() * 8,
        split: rand() < 0.3,
        micro: 30 + rand() * 70,
        br: rand() < 0.3 ? branchOf(dy) : null,
      });
    }
    return segs;
  }
  /** The same line seen from the other side, with small irregularities: a segment a block longer, a branch missing, a different pause. */
  function mirror(segs: Segment[]) {
    return segs.map((s) => {
      const o = { ...s };
      if (rand() < 0.14) o.L = Math.max(2, s.L + (rand() < 0.5 ? -1 : 1));
      if (rand() < 0.07) o.dy = s.dy === 0 ? (rand() < 0.5 ? -1 : 1) : rand() < 0.5 ? 0 : s.dy;
      o.gap = s.gap * (0.82 + rand() * 0.36);
      o.micro = s.micro * (0.8 + rand() * 0.4);
      o.sweep = s.sweep * (0.85 + rand() * 0.3);
      o.br = s.br
        ? rand() < 0.72
          ? { ...s.br, L2: Math.max(2, s.br.L2 + (rand() < 0.3 ? 1 : 0)), delay: s.br.delay * (0.7 + rand() * 0.6) }
          : null
        : rand() < 0.06
          ? branchOf(o.dy)
          : null;
      return o;
    });
  }
  type Cell = { a: number; y: number; t: number; br: boolean };
  /** Columns a = 1.. outward: the rows [lo, hi] the line fills in each and the moment it appears; and every block of it. */
  function build(segs: Segment[], len: number) {
    const col: Column[] = [{ lo: 0, hi: 0, t: 0 }];
    const cells: Cell[] = [];
    let a = 0;
    let y = 0;
    let t = 0;
    const span = (y0: number, dy: number): [number, number] => (dy > 0 ? [y0 + 1, y0 + dy] : dy < 0 ? [y0 + dy, y0 - 1] : [y0, y0]);
    for (const s of segs) {
      if (a >= len) break;
      // The line keeps within ymax blocks of the middle: a run that would leave that band turns the other way, and is cut to the room it has.
      let dy = s.dy;
      let L = s.L;
      if (dy !== 0) {
        if ((dy > 0 ? ymax - y : ymax + y) < Math.abs(dy)) dy = -dy;
        L = Math.max(1, Math.min(L, Math.floor((dy > 0 ? ymax - y : ymax + y) / Math.abs(dy))));
      }
      const first = s.split ? Math.min(2, L - 1) : L;
      let tt = t + s.gap;
      for (let k = 0; k < L && a < len; k++) {
        if (k > 0) tt += k === first ? s.micro : s.sweep;
        const y0 = y;
        a++;
        y += dy;
        const [lo, hi] = span(y0, dy);
        col[a] = { lo, hi, t: tt };
        for (let yy = lo; yy <= hi; yy++) cells.push({ a, y: yy, t: tt + (dy >= 0 ? yy - lo : hi - yy) * 3, br: false });
        if (s.br && s.br.at === k) {
          // A short branch forks off here and dies.
          let by = y;
          const bt = tt + s.br.delay;
          for (let j = 1; j <= s.br.L2 && a + j <= len; j++) {
            const b0 = by;
            by += s.br.dy2;
            const [blo, bhi] = span(b0, s.br.dy2);
            for (let yy = blo; yy <= bhi; yy++) cells.push({ a: a + j, y: yy, t: bt + j * 16 + Math.abs(yy - b0) * 4, br: true });
          }
        }
      }
      t = tt;
    }
    // Fit the whole run to its length, so a roll of the dice never makes it quick or slow.
    const k = crack / (col[len] ? col[len].t : crack);
    col.forEach((c) => void (c.t *= k));
    cells.forEach((c) => void (c.t *= k));
    return { col, cells };
  }
  const len = NU + 1;
  const planLeft = segments(len);
  const planRight = mirror(planLeft);
  const left = build(planLeft, len);
  const right = build(planRight, len);
  const ylo = new Int16Array(NC);
  const yhi = new Int16Array(NC);
  const tCrack = new Float32Array(NC);
  for (let i = 0; i < NC; i++) {
    const u = i - NU;
    const c = (u < 0 ? left : right).col[Math.abs(u)] || { lo: 0, hi: 0, t: crack };
    ylo[i] = c.lo;
    yhi[i] = c.hi;
    tCrack[i] = c.t;
  }
  const everyCell: CrackBlock[] = [
    ...left.cells.map((c) => ({ i: NU - c.a, u: -c.a, y: c.y, t: c.t, branch: c.br, n: 0 })),
    ...right.cells.map((c) => ({ i: NU + c.a, u: c.a, y: c.y, t: c.t, branch: c.br, n: 0 })),
    { i: NU, u: 0, y: 0, t: 0, branch: false, n: 0 },
  ];
  everyCell.forEach((c, n) => void (c.n = n));
  // The plan runs one column past each edge, so the crack reaches it; what is off the screen draws nothing.
  const cells = everyCell.filter((c) => Math.abs(c.u) <= NU);

  // ---- 2. the opening
  const total = ms(OPENS_FROM) + rand() * (ms(OPENS_TO) - ms(OPENS_FROM));
  const cap = total - ms(LAST_CHUNK);
  const tOp = new Float32Array(NC);
  for (let i = 0; i < NC; i++) tOp[i] = tCrack[i] + ms(COLUMN_LAG) + (hash(i * 7 + sw) - 0.5) * 70;
  // Chunks: groups of 1 to 4 neighbouring columns, each cut across the crack into bands 1 to 3 blocks high at its own offset (the same groups on both sides: they are mirrored).
  const group = new Int16Array(NU + 4);
  const bandHeight = [1];
  const bandOffset = [0];
  const sum = [0];
  const count = [1];
  {
    let g = 1;
    let a = 1;
    while (a < NU + 4) {
      const w = [1, 2, 2, 3, 4, 5][Math.floor(rand() * 6)];
      const hh = [1, 1, 2, 2, 3, 4][Math.floor(rand() * 6)];
      bandHeight[g] = hh;
      bandOffset[g] = Math.floor(rand() * hh);
      sum[g] = 0;
      count[g] = 0;
      for (let k = 0; k < w && a < NU + 4; k++, a++) {
        group[a] = g;
        sum[g] += a;
        count[g]++;
      }
      g++;
    }
  }
  const middle = sum.map((s, g) => Math.round(s / count[g]));
  const jitter = (g: number, band: number, tag: number, side: number) => {
    const shared = 0.55 * (vnoise(g * 0.9 + band * 0.45, sw + tag * 53) * 2 - 1) + 0.45 * (hash(g * 131 + band * 17 + tag * 7919 + sw) * 2 - 1);
    const own = hash(g * 977 + band * 31 + tag * 13 + side * 4001 + 5) * 2 - 1;
    return shared * 0.88 + own * 0.12;
  };
  /** When the gap reaches each block above (`up`) and below the crack's own rows, for every column. */
  const reachUp: Float32Array[] = [];
  const reachDown: Float32Array[] = [];
  for (let i = 0; i < NC; i++) {
    const u = i - NU;
    const a = Math.abs(u);
    const side = u < 0 ? 0 : 1;
    const g = group[a];
    // The group's middle column on this side: every column of the group shares its time.
    const ref = NU + (u < 0 ? -1 : 1) * Math.min(NU, middle[g]);
    const opensG = g === 0 ? tOp[i] : tOp[ref];
    const spanG = (cap - opensG) / (1 + STRAY);
    const make = (D: number, tag: number) => {
      const T = new Float32Array(D + 1);
      T[0] = tOp[i];
      for (let d = 1; d <= D; d++) {
        const hh = bandHeight[g];
        const band = Math.floor((d + bandOffset[g]) / hh);
        const rep = Math.max(1, band * hh - bandOffset[g] + hh / 2);
        const x = Math.min(1, rep / NV);
        const v = opensG + spanG * Math.pow(x, GAMMA) + STRAY * spanG * jitter(g, band, tag, side);
        T[d] = Math.min(cap, Math.max(v, T[d - 1], tOp[i] + 40));
      }
      return T;
    };
    reachUp[i] = make(Math.max(0, ylo[i] + NV), 0);
    reachDown[i] = make(Math.max(0, NV - yhi[i]), 1);
  }

  // ---- the state at a moment: which columns are open, and how far (in blocks) the gap reaches up and down from the crack's own blocks
  const open = new Uint8Array(NC);
  const upTo = new Int16Array(NC);
  const downTo = new Int16Array(NC);
  const shU = new Int16Array(NC).fill(-1);
  const shD = new Int16Array(NC).fill(-1);
  const raw = new Int16Array(NC);
  let last = 0;
  /**
   * Moves one front, up or down, to `t`: which columns are open, and how far the gap reaches in
   * each (`at`, from the schedule `reach`); then `sh` holds the front as the screen shows it.
   */
  function front(reach: Float32Array[], at: Int16Array, sh: Int16Array, t: number) {
    for (let i = 0; i < NC; i++) {
      open[i] = t >= tOp[i] ? 1 : 0;
      if (!open[i]) {
        raw[i] = -1;
        continue;
      }
      const T = reach[i];
      while (at[i] < T.length - 1 && T[at[i] + 1] <= t) at[i]++;
      raw[i] = at[i];
    }
    // A column never juts out of its neighbours by more than 4 blocks or lags more than 4 behind them, and a front never moves back.
    for (let i = 0; i < NC; i++) {
      if (raw[i] < 0) continue;
      const a = i > 0 ? raw[i - 1] : raw[i];
      const b = i < NC - 1 ? raw[i + 1] : raw[i];
      let q = Math.min(raw[i], Math.max(a, b) + 4);
      q = Math.max(q, Math.min(a, b) - 4);
      if (q > sh[i]) sh[i] = q;
    }
  }
  /** Sets the state to `t` ms after the first block. Going back in time starts the gap again. */
  function advance(t: number) {
    if (t < last) {
      upTo.fill(0);
      downTo.fill(0);
      shU.fill(-1);
      shD.fill(-1);
    }
    last = t;
    front(reachUp, upTo, shU, t);
    front(reachDown, downTo, shD, t);
  }

  return { width, height, columns: NC, halfColumns: NU, halfRows: NV, rect, crack, total, cells, ylo, yhi, tOp, open, shU, shD, advance };
}

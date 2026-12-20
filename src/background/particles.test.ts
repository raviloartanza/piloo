import { beforeAll, describe, expect, it } from "vitest";
import { createField, placeField, rescaleField, screenAt, settleField, stepField, type Field } from "./particles";
import { NEAR_SCROLL, PARTICLES, PUSH_RADIUS } from "./settings";

const W = 1440;
const H = 900;
const still = { width: W, height: H, parX: 0, scrollY: 0 };

function placed(count = PARTICLES): Field {
  const field = createField(count);
  placeField(field, W, H);
  return field;
}
const at = (field: Field, i: number) => screenAt(field, i, { parX: 0, parY: 0, scrollY: 0, height: H }, { x: 0, y: 0 });

describe("the field's layout", () => {
  it("keeps the reference's look and pace for each particle: the seeds, and the pace of the first and the last", () => {
    const field = createField(PARTICLES);
    expect(field.count).toBe(660);
    expect([field.seed[0], field.seed[1]]).toEqual([Math.fround(0.906830906867981), Math.fround(0.9898985028266907)]);
    expect([field.jit[0], field.spd[0]]).toEqual([Math.fround(-0.4889173209667206), Math.fround(1.127792239189148)]);
    expect([field.seed[2], field.seed[3]]).toEqual([Math.fround(0.9072873592376709), Math.fround(0.8515759706497192)]);
    const last = PARTICLES - 1;
    expect([field.seed[last * 2], field.seed[last * 2 + 1]]).toEqual([
      Math.fround(0.21088442206382751),
      Math.fround(0.7149993181228638),
    ]);
    expect([field.jit[last], field.spd[last]]).toEqual([Math.fround(0.18362011015415192), Math.fround(0.7750805020332336)]);
  });

  it("gives each particle its own pace, within today's range, and its own wobble and cycle", () => {
    const field = createField(PARTICLES);
    expect(Math.min(...field.spd)).toBeGreaterThanOrEqual(0.4);
    expect(Math.max(...field.spd)).toBeLessThanOrEqual(1.4);
    // Each runs a cycle of 6 to 20 s and a wobble of 7 to 14 s.
    for (let i = 0; i < field.count; i++) {
      expect((Math.PI * 2) / field.groupRate[i]).toBeGreaterThanOrEqual(6 - 1e-4);
      expect((Math.PI * 2) / field.groupRate[i]).toBeLessThanOrEqual(20 + 1e-4);
      expect((Math.PI * 2) / field.wobbleRate[i]).toBeGreaterThanOrEqual(7 - 1e-4);
      expect((Math.PI * 2) / field.wobbleRate[i]).toBeLessThanOrEqual(14 + 1e-4);
    }
    expect(new Set(Array.from(field.groupRate)).size).toBeGreaterThan(600);
  });

  it("makes some particles loners and some joiners: a fifth never join a group, and about half join as far as the cap lets them", () => {
    const field = createField(PARTICLES);
    const never = Array.from(field.social).filter((social) => social === 0).length / field.count;
    const fully = Array.from(field.social).filter((social) => social === 1).length / field.count;
    expect(never).toBeGreaterThan(0.15);
    expect(never).toBeLessThan(0.25);
    expect(fully).toBeGreaterThan(0.45);
    expect(fully).toBeLessThan(0.55);
    for (const social of field.social) expect(social >= 0 && social <= 1).toBe(true);
  });

  it("keeps each particle at the same share of a window whose size changed", () => {
    const field = placed();
    const [x, y] = [field.x[0], field.y[0]];
    rescaleField(field, 0.5, 2);
    expect(field.x[0]).toBeCloseTo(0.5 * x, 3);
    expect(field.y[0]).toBeCloseTo(2 * y, 3);
  });

  it("places every particle on the area it wraps round, on a laptop's window and a phone's", () => {
    for (const [width, height] of [
      [W, H],
      [390, 844],
    ]) {
      const field = createField(PARTICLES);
      placeField(field, width, height);
      for (let i = 0; i < field.count; i++) {
        expect(field.x[i]).toBeGreaterThanOrEqual(-30);
        expect(field.x[i]).toBeLessThanOrEqual(width + 30);
        expect(field.y[i]).toBeGreaterThanOrEqual(-30);
        expect(field.y[i]).toBeLessThanOrEqual(height + 30);
      }
    }
  });

  it("does not tie a particle's place to its look: the same field is placed the same way twice, and the looks are untouched", () => {
    const a = placed();
    const b = placed();
    expect(Array.from(a.x)).toEqual(Array.from(b.x));
    expect(a.seed[0]).toBe(Math.fround(0.906830906867981));
  });
});

describe("stepField", () => {
  it("pushes a particle away from a pointer within the radius", () => {
    const field = placed(1);
    const home = at(field, 0);
    stepField(field, 1 / 60, 0, still, { x: home.x - 30, y: home.y });
    expect(field.ox[0]).toBeGreaterThan(0);
    expect(Math.abs(field.oy[0])).toBeLessThan(Math.abs(field.ox[0]));
  });

  it("leaves a particle alone beyond the radius", () => {
    const field = placed(1);
    const home = at(field, 0);
    stepField(field, 1 / 60, 0, still, { x: home.x - PUSH_RADIUS - 10, y: home.y });
    expect(field.ox[0]).toBe(0);
    expect(field.oy[0]).toBe(0);
  });

  it("pushes harder the nearer the pointer is", () => {
    const near = placed(1);
    const far = placed(1);
    const home = at(near, 0);
    stepField(near, 1 / 60, 0, still, { x: home.x - 10, y: home.y });
    stepField(far, 1 / 60, 0, still, { x: home.x - 90, y: home.y });
    expect(near.vx[0]).toBeGreaterThan(far.vx[0]);
  });

  it("springs back home once the pointer is gone, without snapping", () => {
    const field = placed(1);
    const home = at(field, 0);
    for (let frame = 0; frame < 30; frame++) stepField(field, 1 / 60, frame / 60, still, { x: home.x - 20, y: home.y });
    const pushed = Math.hypot(field.ox[0], field.oy[0]);
    expect(pushed).toBeGreaterThan(20);
    stepField(field, 1 / 60, 0.5, still, null);
    expect(Math.hypot(field.ox[0], field.oy[0])).toBeGreaterThan(pushed * 0.8);
    for (let frame = 0; frame < 180; frame++) stepField(field, 1 / 60, 1 + frame / 60, still, null);
    expect(Math.hypot(field.ox[0], field.oy[0])).toBeLessThan(0.5);
  });

  it("drifts every particle with time, and wraps one that leaves the window", () => {
    const field = placed();
    const before = field.x.slice();
    for (let frame = 0; frame < 600; frame++) stepField(field, 1 / 60, frame / 60, still, null);
    expect(field.x.some((x, i) => Math.abs(x - before[i]) > 5)).toBe(true);
    for (let i = 0; i < field.count; i++) {
      expect(field.x[i]).toBeGreaterThanOrEqual(-30 - 40);
      expect(field.x[i]).toBeLessThanOrEqual(W + 30 + 40);
    }
  });
});

describe("the flow", () => {
  it("is the same on both sides of the edge a particle wraps round, so what leaves comes in at the same rate", () => {
    // A step across the wrap is the step the other way round.
    const around = (step: number, wrap: number) => ((((step + wrap / 2) % wrap) + wrap) % wrap) - wrap / 2;
    const left = placed(1);
    const right = placed(1);
    left.x[0] = -30;
    right.x[0] = W + 30;
    left.y[0] = right.y[0] = 400;
    stepField(left, 1 / 20, 7, still, null);
    stepField(right, 1 / 20, 7, still, null);
    // Each moved on by the same step, whichever way the flow ran: one of them may have wrapped to the other side.
    expect(around(left.x[0] + 30, WRAP_W)).toBeCloseTo(around(right.x[0] - (W + 30), WRAP_W), 4);
    expect(around(left.y[0] - 400, WRAP_H)).toBeCloseTo(around(right.y[0] - 400, WRAP_H), 4);
    // The same at the top and the bottom.
    const top = placed(1);
    const bottom = placed(1);
    top.x[0] = bottom.x[0] = 700;
    top.y[0] = -30;
    bottom.y[0] = H + 30;
    stepField(top, 1 / 20, 7, still, null);
    stepField(bottom, 1 / 20, 7, still, null);
    expect(around(top.x[0] - 700, WRAP_W)).toBeCloseTo(around(bottom.x[0] - 700, WRAP_W), 4);
    expect(around(top.y[0] + 30, WRAP_H)).toBeCloseTo(around(bottom.y[0] - (H + 30), WRAP_H), 4);
  });

  it("keeps two particles that are close apart", () => {
    const field = placed(2);
    field.x[0] = 600;
    field.y[0] = 400;
    field.x[1] = 600;
    field.y[1] = 406;
    for (let frame = 0; frame < 30; frame++) stepField(field, 1 / 30, frame / 30, still, null);
    expect(Math.hypot(field.x[0] - field.x[1], field.y[0] - field.y[1])).toBeGreaterThan(20);
  });

  it("goes on when the window changes size, and the particles stay on the area they wrap round", () => {
    const field = placed();
    for (let frame = 0; frame < 60; frame++) stepField(field, 1 / 60, frame / 60, still, null);
    rescaleField(field, 390 / W, 844 / H);
    const phone = { width: 390, height: 844, parX: 0, scrollY: 0 };
    for (let frame = 0; frame < 600; frame++) stepField(field, 1 / 60, 1 + frame / 60, phone, null);
    for (let i = 0; i < field.count; i++) {
      expect(Number.isFinite(field.x[i]) && Number.isFinite(field.y[i])).toBe(true);
      expect(field.x[i]).toBeGreaterThanOrEqual(-30);
      expect(field.x[i]).toBeLessThanOrEqual(390 + 30);
      expect(field.y[i]).toBeGreaterThanOrEqual(-30);
      expect(field.y[i]).toBeLessThanOrEqual(844 + 30);
    }
  });
});

describe("settleField", () => {
  it("puts every particle back on its home place at once", () => {
    const field = placed(1);
    const home = at(field, 0);
    stepField(field, 1 / 60, 0, still, { x: home.x - 20, y: home.y });
    expect(field.vx[0]).not.toBe(0);
    settleField(field);
    expect([field.ox[0], field.oy[0], field.vx[0], field.vy[0]]).toEqual([0, 0, 0, 0]);
  });
});

describe("screenAt", () => {
  it("shifts the near layer by 0.30 of the scroll and wraps it round the window", () => {
    const field = placed(1);
    const base = at(field, 0);
    const scrolled = screenAt(field, 0, { parX: 0, parY: 0, scrollY: 100, height: H }, { x: 0, y: 0 });
    expect(NEAR_SCROLL).toBe(0.3);
    // The particle sits near the bottom edge, so a shift up keeps it in the window.
    expect(scrolled.y).toBeCloseTo(base.y - 30, 3);
    const wrapped = screenAt(field, 0, { parX: 0, parY: 0, scrollY: 100000, height: H }, { x: 0, y: 0 });
    expect(wrapped.y).toBeGreaterThanOrEqual(-30);
    expect(wrapped.y).toBeLessThan(H + 30);
  });

  it("moves 34 px against the pointer at the window's edge", () => {
    const field = placed(1);
    const base = at(field, 0);
    const shifted = screenAt(field, 0, { parX: 1, parY: 0, scrollY: 0, height: H }, { x: 0, y: 0 });
    expect(shifted.x).toBeCloseTo(base.x - 34, 3);
  });
});

// ---- the flow over many minutes (the PO's notes on the near layer): the currents run every way, not
// one, and the particles still travel far across the window; they stay spread evenly, and the groups
// that form are bigger, held to a cap, and do not last.

const MARGIN = 30;
/** The window the particles wrap round (px). */
const WRAP_W = W + MARGIN * 2;
const WRAP_H = H + MARGIN * 2;
/** A group's neighbourhood: the particles within this many px of one, and the cap on a group (about 10). */
const REACH_PX = 58;
const CAP = 10;
/** Particles within this many px of one another are linked into a group; one with a neighbour this close is "close". */
const LINK = 30;
const NEAR = 20;
const MINUTES = 10;
const FRAME = 1 / 20;
const SAMPLE_EVERY = 30;

type Sample = {
  /** The fullest and the emptiest cell of a coarse and a fine division, against the mean. */
  coarse: { max: number; min: number };
  fine: { max: number; min: number };
  /** How many particles are within `REACH_PX` of the 90th and 99th most crowded, and of the most crowded. */
  crowd: { p90: number; p99: number; max: number };
  /** The share of particles in each 45 degree sector of the way they go (from the left, turning clockwise), and the mean velocity against the mean speed. */
  sectors: number[];
  drift: number;
  /** The share in a group of six or more (particles within `LINK` px linked), and the share alone (no one within `LINK`). */
  inGroups: number;
  alone: number;
  /** Who has a neighbour within `NEAR`. */
  close: Uint8Array;
};

/** How many particles sit in each cell of a `cols` × `rows` division of the wrap area: the fullest and the emptiest, as shares of the mean. */
function evenness(field: Field, cols: number, rows: number) {
  const counts = new Array<number>(cols * rows).fill(0);
  for (let i = 0; i < field.count; i++) {
    const column = Math.min(cols - 1, Math.floor(((field.x[i] + MARGIN) / WRAP_W) * cols));
    const row = Math.min(rows - 1, Math.floor(((field.y[i] + MARGIN) / WRAP_H) * rows));
    counts[row * cols + column]++;
  }
  const mean = field.count / counts.length;
  return { max: Math.max(...counts) / mean, min: Math.min(...counts) / mean };
}

/** Whether particles `i` and `j` are within `reach` px, across the wrap. */
function within(field: Field, i: number, j: number, reach: number) {
  let dx = Math.abs(field.x[i] - field.x[j]);
  let dy = Math.abs(field.y[i] - field.y[j]);
  if (dx > WRAP_W / 2) dx = WRAP_W - dx;
  if (dy > WRAP_H / 2) dy = WRAP_H - dy;
  return dx * dx + dy * dy < reach * reach;
}

/** Each particle's number of neighbours within `reach` px, across the wrap. */
function neighbours(field: Field, reach: number) {
  const counts = new Uint8Array(field.count);
  for (let i = 0; i < field.count; i++) {
    for (let j = i + 1; j < field.count; j++) {
      if (within(field, i, j, reach)) {
        counts[i]++;
        counts[j]++;
      }
    }
  }
  return counts;
}

/** The size of the group each particle is in, groups being particles linked by `LINK` px. */
function groupSizes(field: Field) {
  const parent = Array.from({ length: field.count }, (_, i) => i);
  const root = (a: number): number => (parent[a] === a ? a : (parent[a] = root(parent[a])));
  for (let i = 0; i < field.count; i++) {
    for (let j = i + 1; j < field.count; j++) if (within(field, i, j, LINK)) parent[root(i)] = root(j);
  }
  const sizes = new Map<number, number>();
  for (let i = 0; i < field.count; i++) sizes.set(root(i), (sizes.get(root(i)) ?? 0) + 1);
  return Array.from({ length: field.count }, (_, i) => sizes.get(root(i))!);
}

/** The way the particles go at this step: the share in each 45 degree sector, and the mean velocity against the mean speed. */
function headings(field: Field) {
  const sectors = new Array<number>(8).fill(0);
  let sumX = 0;
  let sumY = 0;
  let speed = 0;
  for (let i = 0; i < field.count; i++) {
    const angle = Math.atan2(field.my[i], field.mx[i]);
    sectors[Math.min(7, Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 8))]++;
    sumX += field.mx[i];
    sumY += field.my[i];
    speed += Math.hypot(field.mx[i], field.my[i]);
  }
  return { sectors: sectors.map((count) => count / field.count), drift: Math.hypot(sumX, sumY) / speed };
}

function sample(field: Field): Sample {
  const crowded = Array.from(neighbours(field, REACH_PX)).sort((a, b) => a - b);
  const pick = (share: number) => crowded[Math.min(crowded.length - 1, Math.floor(crowded.length * share))];
  const sizes = groupSizes(field);
  return {
    coarse: evenness(field, 6, 4),
    fine: evenness(field, 12, 8),
    crowd: { p90: pick(0.9), p99: pick(0.99), max: crowded[crowded.length - 1] },
    ...headings(field),
    inGroups: sizes.filter((size) => size >= 6).length / field.count,
    alone: sizes.filter((size) => size === 1).length / field.count,
    close: neighbours(field, NEAR).map((n) => (n >= 1 ? 1 : 0)),
  };
}

const share = (flags: Uint8Array) => flags.reduce((sum, flag) => sum + flag, 0) / flags.length;
const mean = (values: ArrayLike<number>) => Array.from(values).reduce((sum, value) => sum + value, 0) / values.length;

describe("the field over ten simulated minutes", () => {
  const samples: Sample[] = [];
  const start = placed();
  const field = placed();
  /** Where each particle has been from where it started, following it across the wrap: how far it got (px), and the length of its path. */
  const reached = new Float64Array(field.count);
  const path = new Float64Array(field.count);

  beforeAll(() => {
    const before = new Float32Array(field.count * 2);
    const away = new Float64Array(field.count * 2);
    let t = 0;
    for (let step = 0; step < (MINUTES * 60) / FRAME; step++) {
      for (let i = 0; i < field.count; i++) {
        before[i * 2] = field.x[i];
        before[i * 2 + 1] = field.y[i];
      }
      stepField(field, FRAME, t, still, null);
      t += FRAME;
      for (let i = 0; i < field.count; i++) {
        // The step across the wrap is a step of a few px the other way round.
        let dx = field.x[i] - before[i * 2];
        let dy = field.y[i] - before[i * 2 + 1];
        if (dx > WRAP_W / 2) dx -= WRAP_W;
        else if (dx < -WRAP_W / 2) dx += WRAP_W;
        if (dy > WRAP_H / 2) dy -= WRAP_H;
        else if (dy < -WRAP_H / 2) dy += WRAP_H;
        away[i * 2] += dx;
        away[i * 2 + 1] += dy;
        reached[i] = Math.max(reached[i], Math.hypot(away[i * 2], away[i * 2 + 1]));
        path[i] += Math.hypot(dx, dy);
      }
      if (Math.round(t * 1000) % (SAMPLE_EVERY * 1000) < FRAME * 1000 - 1 && t > 1) samples.push(sample(field));
    }
  }, 180000);

  it("starts spread evenly: no cell of the window holds twice the mean or less than half of it", () => {
    const seeds = sample(start);
    expect(seeds.fine.max).toBeLessThanOrEqual(1.7);
    expect(seeds.fine.min).toBeGreaterThanOrEqual(0.5);
  });

  it("flows every way, not one: at every sample each 45 degree sector holds at least 5% of the particles, and the mean velocity is a small part of the mean speed", () => {
    expect(samples.length).toBeGreaterThanOrEqual(MINUTES * 2 - 1);
    for (const [index, each] of samples.entries()) {
      for (const [sector, held] of each.sectors.entries()) expect(held, `sector ${sector}, sample ${index}`).toBeGreaterThanOrEqual(0.05);
      expect(each.drift, `drift, sample ${index}`).toBeLessThan(0.2);
    }
  });

  it("turns the currents over time: the way the particles go at one minute is not the way they go at five", () => {
    const [early, late] = [samples[1], samples[9]];
    const apart = early.sectors.reduce((sum, held, sector) => sum + Math.abs(held - late.sectors[sector]), 0);
    expect(apart).toBeGreaterThan(0.08);
  });

  it("keeps the density even: the fullest cell stays within 2.3 times the mean, and none runs nearly empty", () => {
    for (const [index, each] of samples.entries()) {
      expect(each.coarse.max, `coarse, sample ${index}`).toBeLessThanOrEqual(2.3);
      expect(each.coarse.min, `coarse, sample ${index}`).toBeGreaterThanOrEqual(0.15);
      expect(each.fine.max, `fine, sample ${index}`).toBeLessThanOrEqual(3.5);
    }
  });

  it("keeps travelling far across the window, never hovering: each particle gets more than 400 px from where it started and half of them more than 1000 px, and each keeps its own pace", () => {
    expect(Math.min(...reached)).toBeGreaterThan(400);
    expect(Array.from(reached).sort((a, b) => a - b)[field.count >> 1]).toBeGreaterThan(1000);
    // The faster a particle's own speed, the farther it went.
    const speeds = Array.from(field.spd);
    const [ms, mp] = [mean(speeds), mean(path)];
    let covariance = 0;
    let vs = 0;
    let vp = 0;
    speeds.forEach((speed, i) => {
      covariance += (speed - ms) * (path[i] - mp);
      vs += (speed - ms) ** 2;
      vp += (path[i] - mp) ** 2;
    });
    expect(covariance / Math.sqrt(vs * vp)).toBeGreaterThan(0.6);
  });

  it("holds a group to about the cap of ten: nine in ten particles have at most the cap within 58 px, and none a crowd of twice it", () => {
    for (const [index, each] of samples.entries()) {
      expect(each.crowd.p90, `p90, sample ${index}`).toBeLessThanOrEqual(CAP + 1);
      expect(each.crowd.p99, `p99, sample ${index}`).toBeLessThanOrEqual(CAP + 5);
      expect(each.crowd.max, `most, sample ${index}`).toBeLessThanOrEqual(CAP * 2);
    }
  });

  it("has bigger groups: four in ten particles are in a group of six or more, and the crowded ones have the cap's worth of neighbours", () => {
    expect(mean(samples.map((each) => each.inGroups))).toBeGreaterThan(0.35);
    expect(Math.max(...samples.map((each) => each.crowd.p99))).toBeGreaterThanOrEqual(CAP);
  });

  it("has groups at any moment, and loners too, and the groups change", () => {
    for (const [index, each] of samples.entries()) {
      // A fair share has a close neighbour, and a fair share is in no group at all.
      expect(share(each.close), `close, sample ${index}`).toBeGreaterThan(0.15);
      expect(share(each.close), `close, sample ${index}`).toBeLessThan(0.65);
      expect(each.alone, `alone, sample ${index}`).toBeGreaterThan(0.1);
      expect(each.alone, `alone, sample ${index}`).toBeLessThan(0.45);
      expect(each.inGroups, `in groups, sample ${index}`).toBeGreaterThan(0.2);
    }
    // Who has a close neighbour is not the same from one sample to the next, thirty seconds apart.
    const turnover = samples.slice(1).map((each, index) => {
      let changed = 0;
      each.close.forEach((flag, i) => (changed += flag === samples[index].close[i] ? 0 : 1));
      return changed / each.close.length;
    });
    expect(Math.min(...turnover)).toBeGreaterThan(0.15);
  });
});

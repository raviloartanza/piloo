import { describe, expect, it } from "vitest";
import {
  burst,
  COUNT,
  createOrb,
  drawOrb,
  GLOBE_RADIUS,
  RING_RADIUS,
  SIZE,
  stepOrb,
  TEXT_COUNT,
  TURN_SECONDS,
  Tone,
  type Orb,
  type OrbMode,
} from "./orb-particles";

const FRAME = 1 / 60;

/** Steps the orb `seconds` long, in frames of 1/60 s; returns whether the last frame found it at rest. */
function run(orb: Orb, mode: OrbMode, seconds: number, motion: boolean) {
  let resting = false;
  for (let t = 0; t < seconds; t += FRAME) resting = stepOrb(orb, mode, FRAME, motion);
  return resting;
}
const radius = (orb: Orb, i: number) => Math.hypot(orb.x[i], orb.y[i]);
const furthest = (orb: Orb) => Math.max(...Array.from({ length: COUNT }, (_, i) => radius(orb, i)));

describe("the orb's settings", () => {
  it("is 96 px with 64 particles, a turn every 9 s, and a ring of 22 px", () => {
    expect(SIZE).toBe(96);
    expect(COUNT).toBe(64);
    expect(TURN_SECONDS).toBe(9);
    expect(RING_RADIUS).toBe(22);
  });

  it("puts the particles evenly over a sphere", () => {
    const orb = createOrb();
    for (let i = 0; i < COUNT; i++) expect(Math.hypot(orb.ux[i], orb.uy[i], orb.uz[i])).toBeCloseTo(1, 5);
    // Evenly: as many on the upper half as on the lower.
    expect(orb.uy.filter((y) => y > 0)).toHaveLength(COUNT / 2);
  });

  it("colours a few particles red and red light, and the rest ink", () => {
    const { tone } = createOrb();
    expect(tone.filter((t) => t === Tone.RedLight).length).toBeGreaterThan(0);
    expect(tone.filter((t) => t === Tone.Red).length).toBeGreaterThan(0);
    expect(tone.filter((t) => t === Tone.Ink).length).toBeGreaterThan(COUNT / 2);
  });
});

describe("the states", () => {
  it("gathers into a globe no wider than its radius", () => {
    const orb = createOrb();
    run(orb, "globe", 2, true);
    expect(furthest(orb)).toBeLessThanOrEqual(GLOBE_RADIUS + 0.5);
    expect(furthest(orb)).toBeGreaterThan(GLOBE_RADIUS - 3);
  });

  it("tightens into a ring of 22 px", () => {
    const orb = createOrb();
    run(orb, "globe", 1, true);
    run(orb, "ring", 1, true);
    for (let i = 0; i < COUNT; i++) expect(radius(orb, i)).toBeCloseTo(RING_RADIUS, 0);
  });

  it("shrinks to a few particles over text, and lets the rest fade", () => {
    const orb = createOrb();
    run(orb, "globe", 1, true);
    run(orb, "text", 1.5, true);
    const shown = Array.from(orb.alpha).filter((a) => a >= 0.03);
    expect(shown).toHaveLength(TEXT_COUNT);
    expect(furthest(orb)).toBeLessThan(8);
  });

  it("is most of the way to a new state in a quarter of a second, and there in about 0.7 s", () => {
    const orb = createOrb();
    run(orb, "globe", 1, true);
    run(orb, "ring", 0.25, true);
    for (let i = 0; i < COUNT; i++) expect(Math.abs(radius(orb, i) - RING_RADIUS)).toBeLessThan(9);
    run(orb, "ring", 0.45, true);
    for (let i = 0; i < COUNT; i++) expect(Math.abs(radius(orb, i) - RING_RADIUS)).toBeLessThan(1);
  });
});

describe("the swirl", () => {
  it("turns once in 9 s at full speed", () => {
    const orb = createOrb();
    orb.spin = 1;
    for (let t = 0; t < TURN_SECONDS; t += FRAME) stepOrb(orb, "globe", FRAME, true);
    expect(orb.rot / (Math.PI * 2)).toBeCloseTo(1, 1);
  });

  it("is still with motion off, from the start: no turn and nothing to draw", () => {
    const orb = createOrb();
    expect(run(orb, "globe", 2, false)).toBe(true);
    expect(orb.rot).toBe(0);
    expect(orb.clock).toBe(0);
  });

  it("winds down when motion goes off, and rests", () => {
    const orb = createOrb();
    run(orb, "globe", 3, true);
    expect(orb.spin).toBeCloseTo(1, 2);
    expect(run(orb, "globe", 8, false)).toBe(true);
    expect(orb.spin).toBe(0);
  });

  it("never rests with motion on", () => {
    const orb = createOrb();
    expect(run(orb, "globe", 10, true)).toBe(false);
  });

  it("rests in a ring and over text too, with motion off, once the particles have arrived", () => {
    for (const mode of ["ring", "text"] as const) {
      const orb = createOrb();
      expect(stepOrb(orb, mode, FRAME, false), mode).toBe(false);
      expect(run(orb, mode, 3, false), mode).toBe(true);
    }
  });

  it("lands exactly on its targets when it rests, so a still orb is the same still image each time", () => {
    for (const mode of ["globe", "ring", "text"] as const) {
      const orb = createOrb();
      expect(run(orb, mode, 4, false), mode).toBe(true);
      for (let i = 0; i < COUNT; i++) {
        expect([orb.x[i], orb.y[i], orb.alpha[i]]).toEqual([orb.goalX[i], orb.goalY[i], orb.goalAlpha[i]]);
        expect([orb.vx[i], orb.vy[i]]).toEqual([0, 0]);
      }
    }
  });

  it("takes a long frame as a short one, so a stall does not throw the particles", () => {
    const orb = createOrb();
    stepOrb(orb, "globe", 0.05, true);
    run(orb, "globe", 1, true);
    expect(furthest(orb)).toBeLessThanOrEqual(GLOBE_RADIUS + 0.5);
  });
});

describe("a click", () => {
  it("throws the particles outward, no further than twice the globe, and gathers them within 0.4 s", () => {
    const orb = createOrb();
    run(orb, "globe", 1, true);
    burst(orb, () => 1);
    let widest = 0;
    for (let t = 0; t < 0.4; t += FRAME) {
      stepOrb(orb, "globe", FRAME, true);
      widest = Math.max(widest, furthest(orb));
    }
    expect(widest).toBeGreaterThan(GLOBE_RADIUS * 1.2);
    expect(widest).toBeLessThanOrEqual(GLOBE_RADIUS * 2);
    expect(furthest(orb)).toBeLessThanOrEqual(GLOBE_RADIUS + 3);
  });

  it("throws each particle away from the centre", () => {
    const orb = createOrb();
    run(orb, "ring", 1, true);
    const before = { x: orb.x.slice(), y: orb.y.slice() };
    burst(orb, () => 0.5);
    for (let i = 0; i < COUNT; i++) expect(orb.vx[i] * before.x[i] + orb.vy[i] * before.y[i]).toBeGreaterThan(0);
  });

  it("throws particles that sit on the centre in a random direction", () => {
    const orb = createOrb();
    burst(orb, () => 0.25);
    expect(orb.vx[0]).toBeCloseTo(0, 3);
    expect(orb.vy[0]).toBeGreaterThan(100);
  });
});

describe("the draw order", () => {
  it("is far side first", () => {
    const orb = createOrb();
    run(orb, "globe", 1.3, true);
    for (let k = 1; k < COUNT; k++) expect(orb.depth[orb.order[k]]).toBeGreaterThanOrEqual(orb.depth[orb.order[k - 1]]);
    expect(new Set(orb.order).size).toBe(COUNT);
  });
});

/** A canvas context that records each fill. */
function recorder() {
  const fills: { x: number; y: number; w: number; h: number; style: string; alpha: number }[] = [];
  const g = {
    globalAlpha: 1,
    fillStyle: "",
    clearRect() {},
    fillRect(x: number, y: number, w: number, h: number) {
      fills.push({ x, y, w, h, style: this.fillStyle, alpha: this.globalAlpha });
    },
  };
  return { g: g as unknown as CanvasRenderingContext2D, fills };
}
const PALETTE = ["ink", "ink dim", "red", "red light"];

describe("drawing", () => {
  it("is under a hundred fillRect calls, each on whole device pixels, at any display scaling", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      const orb = createOrb();
      run(orb, "globe", 1.7, true);
      const { g, fills } = recorder();
      drawOrb(g, orb, { dpr, centre: Math.round(SIZE * dpr) / 2 }, PALETTE);
      expect(fills.length).toBeGreaterThan(40);
      expect(fills.length).toBeLessThanOrEqual(COUNT + 1);
      for (const { x, y, w, h } of fills) {
        for (const value of [x, y, w, h]) expect(Number.isInteger(value)).toBe(true);
        expect(w).toBeGreaterThanOrEqual(2);
        expect(h).toBe(w);
      }
    }
  });

  it("draws the far side first and the dot on the pointer last, in ink", () => {
    const orb = createOrb();
    run(orb, "globe", 1.3, true);
    const { g, fills } = recorder();
    drawOrb(g, orb, { dpr: 1, centre: 48 }, PALETTE);
    const heart = fills.at(-1)!;
    expect(heart).toMatchObject({ x: 47, y: 47, w: 2, h: 2, style: "ink", alpha: 1 });
    // A far particle of ink is dim; a near one is not.
    const far = fills.find((_, k) => orb.depth[orb.order[k]] < -0.05 && orb.tone[orb.order[k]] === Tone.Ink)!;
    expect(far.style).toBe("ink dim");
  });

  it("puts a particle that rests on a half pixel on the lower pixel: over text, the first particle is at 5.5 px", () => {
    const orb = createOrb();
    run(orb, "globe", 1, false);
    run(orb, "text", 3, false);
    const { g, fills } = recorder();
    drawOrb(g, orb, { dpr: 1, centre: 48 }, PALETTE);
    // Red light, 5.5 px right of the centre: its 2 px square starts at 48 + 5.5 - 1 = 52.5, which is the pixel 52.
    expect(fills.find((fill) => fill.style === "red light")).toMatchObject({ x: 52, y: 47, w: 2, h: 2 });
  });

  it("leaves out the particles that have faded", () => {
    const orb = createOrb();
    run(orb, "globe", 1, true);
    run(orb, "text", 1.5, true);
    const { g, fills } = recorder();
    drawOrb(g, orb, { dpr: 1, centre: 48 }, PALETTE);
    expect(fills).toHaveLength(TEXT_COUNT + 1);
  });
});

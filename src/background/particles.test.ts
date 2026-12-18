import { describe, expect, it } from "vitest";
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
  it("is the reference's: the seeds of the first and the last particle", () => {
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

  it("puts each particle at its seed's share of the window, and keeps its place when the window is resized", () => {
    const field = placed();
    expect(field.x[0]).toBeCloseTo(0.906830906867981 * W, 3);
    expect(field.y[0]).toBeCloseTo(0.9898985028266907 * H, 3);
    rescaleField(field, 0.5, 2);
    expect(field.x[0]).toBeCloseTo(0.5 * 0.906830906867981 * W, 3);
    expect(field.y[0]).toBeCloseTo(2 * 0.9898985028266907 * H, 3);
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

import { describe, expect, it } from "vitest";
import { damp, DEPTH, shift, shiftInDevicePixels } from "./parallax";

const centre = { x: 0, y: 0 };

describe("the parallax of the two layers", () => {
  it("shifts the near layer more than the far one, by scroll and by pointer", () => {
    expect(DEPTH.mid.scroll).toBeGreaterThan(DEPTH.far.scroll);
    expect(DEPTH.mid.pointer).toBeGreaterThan(DEPTH.far.pointer);
    const edge = { x: 1, y: -1 };
    const far = shift("far", 1000, edge);
    const mid = shift("mid", 1000, edge);
    expect(Math.abs(mid.x)).toBeGreaterThan(Math.abs(far.x));
    expect(Math.abs(mid.y)).toBeGreaterThan(Math.abs(far.y));
  });

  it("does not shift with the pointer at the centre of the window or the page at its top", () => {
    for (const layer of ["far", "mid"] as const) {
      const { x, y } = shift(layer, 0, centre);
      // Not minus zero either: a uniform of minus zero would differ from the still frame's zero.
      expect([Object.is(x, 0), Object.is(y, 0)]).toEqual([true, true]);
    }
  });

  it("shifts with the scroll alone when the pointer is at the centre, and with the pointer alone at the top", () => {
    expect(shift("mid", 500, centre).y).toBeCloseTo(500 * DEPTH.mid.scroll, 10);
    expect(shift("mid", 0, { x: 0.5, y: 0 }).x).toBeCloseTo(-0.5 * DEPTH.mid.pointer, 10);
  });

  it("snaps the shift to whole device pixels, and never to minus zero", () => {
    for (const dpr of [1, 1.25, 1.5, 1.75]) {
      for (const scroll of [0, 1, 333, 4021]) {
        const { x, y } = shiftInDevicePixels("mid", scroll, { x: 0.37, y: -0.61 }, dpr);
        expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true);
      }
    }
    expect(Object.is(shiftInDevicePixels("mid", 0, centre, 1).x, 0)).toBe(true);
  });
});

describe("the ease toward a target", () => {
  it("does not move with no time and gets as near as the time allows", () => {
    expect(damp(0, 1, 3, 0)).toBe(0);
    expect(damp(0, 1, 3, 1)).toBeCloseTo(1 - Math.exp(-3), 10);
  });

  it("arrives at the same place whether it is taken in one step or in two halves", () => {
    const once = damp(0, 1, 3, 0.2);
    const twice = damp(damp(0, 1, 3, 0.1), 1, 3, 0.1);
    expect(twice).toBeCloseTo(once, 10);
  });
});

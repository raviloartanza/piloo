import { describe, expect, it } from "vitest";
import { BAYER8, clamp, ez, lerp } from "./draw-math";

describe("the Bayer matrix", () => {
  it("holds 64 distinct thresholds in 0 to 1", () => {
    const flat = BAYER8.flat();
    expect(BAYER8).toHaveLength(8);
    expect(new Set(flat).size).toBe(64);
    expect(Math.min(...flat)).toBeGreaterThan(0);
    expect(Math.max(...flat)).toBeLessThan(1);
  });
});

describe("the shared numbers", () => {
  it("clamp and lerp", () => {
    expect([clamp(-1, 0, 1), clamp(2, 0, 1), clamp(0.5, 0, 1)]).toEqual([0, 1, 0.5]);
    expect(lerp(2, 6, 0.25)).toBe(3);
  });

  it("looks up a GSAP ease as a function of 0 to 1", () => {
    expect(ez("power2.out")(0)).toBe(0);
    expect(ez("power2.out")(1)).toBe(1);
    expect(ez("power2.out")(0.5)).toBeGreaterThan(0.5);
  });
});

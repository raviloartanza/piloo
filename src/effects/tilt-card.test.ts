import { describe, expect, it } from "vitest";
import { MAX_TILT, tiltAngles } from "./tilt-card";

describe("the turn of a card toward the pointer", () => {
  it("is flat with the pointer at the centre", () => {
    expect(tiltAngles(0.5, 0.5)).toEqual({ rx: 0, ry: 0 });
  });

  it("dips the edge the pointer is over: the right edge back when it is on the right, the top back when it is on top", () => {
    expect(tiltAngles(1, 0.5).ry).toBeCloseTo(MAX_TILT);
    expect(tiltAngles(0, 0.5).ry).toBeCloseTo(-MAX_TILT);
    expect(tiltAngles(0.5, 0).rx).toBeCloseTo(MAX_TILT);
    expect(tiltAngles(0.5, 1).rx).toBeCloseTo(-MAX_TILT);
  });

  it("grows with the distance from the centre", () => {
    expect(tiltAngles(0.75, 0.5).ry).toBeCloseTo(MAX_TILT / 2);
  });

  it("never turns a card past its maximum, even with the pointer outside it", () => {
    for (const [px, py] of [[2, 2], [-3, 0.5], [0.5, 9], [1, 1], [0, 0]]) {
      const { rx, ry } = tiltAngles(px, py);
      expect(Math.abs(rx)).toBeLessThanOrEqual(MAX_TILT);
      expect(Math.abs(ry)).toBeLessThanOrEqual(MAX_TILT);
    }
  });

  it("holds a slot to 6 degrees (DESIGN.md, Effects), and takes another maximum for another card", () => {
    expect(MAX_TILT).toBe(6);
    expect(tiltAngles(1, 0.5, 8).ry).toBeCloseTo(8);
  });
});

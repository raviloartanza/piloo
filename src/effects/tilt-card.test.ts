import { describe, expect, it } from "vitest";
import { FOLLOW, FOLLOW_FLAT, followTilt, MAX_DEGREES, tiltFor } from "./tilt-card";

describe("the Tilt Card's angles", () => {
  it("leans at most 6 degrees, at the card's edge", () => {
    expect(MAX_DEGREES).toBe(6);
    expect(tiltFor(0, 0)).toEqual({ x: 6, y: -6 });
    expect(tiltFor(1, 1)).toEqual({ x: -6, y: 6 });
  });

  it("is flat when the pointer is at the card's centre", () => {
    const { x, y } = tiltFor(0.5, 0.5);
    expect(Math.abs(x)).toBe(0);
    expect(Math.abs(y)).toBe(0);
  });

  it("dips the edge nearest the pointer: the right edge turns away (positive about the vertical axis), the top edge turns away (positive about the horizontal one)", () => {
    expect(tiltFor(1, 0.5).y).toBeGreaterThan(0);
    expect(tiltFor(0, 0.5).y).toBeLessThan(0);
    expect(tiltFor(0.5, 0).x).toBeGreaterThan(0);
    expect(tiltFor(0.5, 1).x).toBeLessThan(0);
  });

  it("never passes 6 degrees, even for a pointer a little outside the card", () => {
    expect(tiltFor(1.3, -0.4)).toEqual({ x: 6, y: 6 });
  });
});

describe("the follow", () => {
  it("closes the same share of the gap whatever the frame rate", () => {
    const one = followTilt(0, 6, 1 / 30, FOLLOW);
    const two = followTilt(followTilt(0, 6, 1 / 60, FOLLOW), 6, 1 / 60, FOLLOW);
    expect(one).toBeCloseTo(two, 6);
  });

  it("never overshoots its target", () => {
    expect(followTilt(0, 6, 10, FOLLOW)).toBeLessThanOrEqual(6);
    expect(followTilt(6, -6, 10, FOLLOW)).toBeGreaterThanOrEqual(-6);
  });

  it("eases a card flat in about 110 ms when the ring moves", () => {
    let angle = 6;
    for (let frame = 0; frame < 7; frame++) angle = followTilt(angle, 0, 1 / 60, FOLLOW_FLAT);
    expect(Math.abs(angle)).toBeLessThan(0.1);
  });
});

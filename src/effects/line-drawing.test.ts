import { describe, expect, it } from "vitest";
import { frameSchedule, SIDE_DURATION, SIDE_GAP } from "./line-drawing";

describe("a frame drawing itself", () => {
  it("draws the four sides clockwise, each from the corner where the one before ends", () => {
    const sides = frameSchedule(0);
    expect(sides.map(({ side, origin }) => [side, origin])).toEqual([
      ["top", "0% 50%"],
      ["right", "50% 0%"],
      ["bottom", "100% 50%"],
      ["left", "50% 100%"],
    ]);
    expect(sides.map(({ prop }) => prop)).toEqual(["scaleX", "scaleY", "scaleX", "scaleY"]);
  });

  it("starts each side 0.11 s after the one before and takes 0.5 s for each (DESIGN.md, Effects)", () => {
    expect(SIDE_GAP).toBe(0.11);
    expect(SIDE_DURATION).toBe(0.5);
    expect(frameSchedule(0.2).map(({ at }) => at)).toEqual([0.2, 0.2 + 0.11, 0.2 + 0.22, 0.2 + 0.33].map((at) => expect.closeTo(at, 6)));
  });

  it("takes a side time of its own, as the Contacts panel's 0.6 s", () => {
    expect(frameSchedule(0, 0.6)[3].at).toBeCloseTo(0.33);
    expect(frameSchedule(0, 0.6).every(({ duration }) => duration === 0.6)).toBe(true);
  });
});

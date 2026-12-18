import { describe, expect, it } from "vitest";
import { budget, MAX_PIXEL_RATIO, PHONE_PIXEL_RATIO } from "./quality";

describe("budget", () => {
  it("draws at the screen's own pixel ratio up to 2 on the laptop and the tablet", () => {
    expect(budget(1440, 1).pixelRatio).toBe(1);
    expect(budget(1440, 1.25).pixelRatio).toBe(1.25);
    expect(budget(1440, 3).pixelRatio).toBe(MAX_PIXEL_RATIO);
    expect(budget(820, 2).pixelRatio).toBe(2);
    expect(budget(1023, 3).pixelRatio).toBe(MAX_PIXEL_RATIO);
  });

  it("draws at a pixel ratio of at most 1.5 below 768 px", () => {
    expect(PHONE_PIXEL_RATIO).toBe(1.5);
    expect(budget(767, 3).pixelRatio).toBe(1.5);
    expect(budget(390, 2).pixelRatio).toBe(1.5);
    expect(budget(360, 1).pixelRatio).toBe(1);
    expect(budget(768, 3).pixelRatio).toBe(MAX_PIXEL_RATIO);
  });

  it("keeps 660 particles unless the budget needs fewer, and never fewer than 330", () => {
    for (const width of [360, 390, 767, 768, 820, 1440]) {
      const { particles } = budget(width, 2);
      expect(particles).toBeGreaterThanOrEqual(330);
      expect(particles).toBeLessThanOrEqual(660);
    }
  });
});

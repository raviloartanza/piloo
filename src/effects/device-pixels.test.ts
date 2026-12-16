import { describe, expect, it } from "vitest";
import { deviceStep, snap } from "./device-pixels";

describe("a length on whole device pixels", () => {
  it("is the length itself where the display has one device pixel to the CSS pixel", () => {
    expect(snap(2, 1)).toBe(2);
    expect(snap(38, 1)).toBe(38);
  });

  it("rounds down to a whole number of device pixels, as the browser does a border, at 125%, 150%, and 175%", () => {
    // 2 px is 2.5, 3, and 3.5 device pixels: 2, 3, and 3 of them.
    expect(snap(2, 1.25)).toBeCloseTo(2 / 1.25, 10);
    expect(snap(2, 1.5)).toBeCloseTo(3 / 1.5, 10);
    expect(snap(2, 1.75)).toBeCloseTo(3 / 1.75, 10);
  });

  it("is not thrown off by float error: 45 px at 140% is 63 device pixels, though 45 * 1.4 is 62.99999999999999", () => {
    expect(snap(45, 1.4) * 1.4).toBeCloseTo(63, 8);
  });

  it("always comes to a whole number of device pixels, and never to none", () => {
    for (const scale of [1, 1.1, 1.25, 1.5, 1.75, 2, 2.25, 3]) {
      for (const length of [0.3, 1, 2, 38, 327.6]) {
        const device = snap(length, scale) * scale;
        expect(device).toBeCloseTo(Math.round(device), 8);
        expect(device).toBeGreaterThanOrEqual(1 - 1e-9);
      }
    }
  });
});

describe("the CSS pixel's step on the device", () => {
  it("is one device pixel written as a length, for the stylesheet to round to", () => {
    expect(deviceStep(1)).toBe("1px");
    expect(deviceStep(1.25)).toBe("0.8px");
    expect(parseFloat(deviceStep(1.5))).toBeCloseTo(2 / 3, 5);
  });
});

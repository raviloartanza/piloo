import { describe, expect, it } from "vitest";
import type { Poly } from "./loader-film";
import { bandsOf, samplesFor, shutterTimes, splitByMovement, movedInWindow } from "./loader-canvas";

// The motion blur of the film and the dive: several moments of one shutter, averaged.

describe("the moments of a shutter", () => {
  it("is one moment for a shape at rest, and more the faster it moves", () => {
    expect(samplesFor(0, 51)).toBe(1);
    expect(samplesFor(0.4, 51)).toBe(1);
    expect(samplesFor(3, 51)).toBeGreaterThanOrEqual(3);
    expect(samplesFor(40, 51)).toBeGreaterThan(samplesFor(8, 51));
    expect(samplesFor(4000, 51)).toBe(51);
  });

  it("keeps the moments no further apart than 2 pixels, where the limit allows", () => {
    for (let moved = 1; moved <= 100; moved++) {
      const count = samplesFor(moved, 51);
      expect(moved / count).toBeLessThanOrEqual(2);
    }
  });

  it("only uses counts that divide 255, so the averaged colour is never darkened by rounding", () => {
    for (const max of [5, 17, 51]) {
      for (let moved = 0; moved < 200; moved += 0.7) {
        const count = samplesFor(moved, max);
        expect(255 % count).toBe(0);
        expect(count).toBeLessThanOrEqual(max);
      }
    }
  });

  it("spreads them evenly over half a frame, around the frame's time", () => {
    expect(shutterTimes(1, 1)).toEqual([1]);
    const times = shutterTimes(1, 5);
    expect(times).toHaveLength(5);
    expect(times[2]).toBeCloseTo(1, 10);
    expect(times[4] - times[0]).toBeCloseTo((1 / 120) * (4 / 5), 10);
  });
});

describe("the tunnel, averaged over a shutter", () => {
  const colours = { black: [18, 14, 12], layers: [[200, 100, 90], [180, 60, 50], [100, 40, 30]] } as const;

  it("is the Black of the hole inside it before the hole clears", () => {
    const bands = bandsOf([{ holes: [100, 100, 100, 100], clear: 0 }], colours);
    expect(bands).toEqual([{ outer: 100, inner: 0, keep: 0, colour: [18, 14, 12], alpha: 1 }]);
  });

  it("is empty inside the hole once it has cleared, and the three layers stand between the holes", () => {
    const bands = bandsOf([{ holes: [100, 90, 80, 70], clear: 1 }], colours);
    expect(bands.map((band) => [band.outer, band.inner, band.alpha])).toEqual([
      [100, 90, 1],
      [90, 80, 1],
      [80, 70, 1],
      [70, 0, 0],
    ]);
    expect(bands.map((band) => band.colour).slice(0, 3)).toEqual(colours.layers);
    for (const band of bands) expect(band.keep).toBe(0);
  });

  it("averages the moments: half a pixel row of face and of layer is half of each, and nothing is lost", () => {
    const bands = bandsOf(
      [
        { holes: [100, 90, 80, 70], clear: 1 },
        { holes: [110, 99, 88, 77], clear: 1 },
      ],
      colours,
    );
    // Between 100 and 110: outside the hole in the first moment, in the first layer in the second.
    const rim = bands.find((band) => band.outer === 110)!;
    expect(rim.inner).toBe(100);
    expect(rim.keep).toBe(0.5);
    expect(rim.alpha).toBe(0.5);
    expect(rim.colour).toEqual(colours.layers[0]);
    for (const band of bands) expect(band.keep + band.alpha).toBeLessThanOrEqual(1 + 1e-9);
    // The bands tile the window from the outermost hole to the centre, without a gap.
    for (let i = 1; i < bands.length; i++) expect(bands[i].outer).toBe(bands[i - 1].inner);
    expect(bands.at(-1)!.inner).toBe(0);
  });
});

describe("the shapes of one smear", () => {
  const square = (x: number): Poly => [
    [x, 0],
    [x + 10, 0],
    [x + 10, 10],
    [x, 10],
  ];

  it("keeps a shape that stays put apart, to be drawn once and sharp, from the slow and the fast ones", () => {
    const moments = [0, 1, 2].map((i) => [square(0), square(100 + 2 * i), square(200 + 30 * i)]);
    const { still, slow, fast } = splitByMovement(moments);
    expect(still).toEqual([square(0)]);
    expect(slow).toEqual([[square(100)], [square(102)], [square(104)]]);
    expect(fast).toEqual([[square(200)], [square(230)], [square(260)]]);
  });

  it("takes every shape for fast when one appears or goes during the shutter, so none is lost", () => {
    const moments = [[square(0)], [square(0), square(100)]];
    expect(splitByMovement(moments)).toEqual({ still: [], slow: [], fast: moments });
  });

  it("leaves a group with no shapes empty", () => {
    const moments = [[square(0)], [square(0)]];
    expect(splitByMovement(moments)).toEqual({ still: [square(0)], slow: [], fast: [] });
  });
});

describe("how far a shape moves where it can be seen", () => {
  const box = (half: number): Poly => [
    [50 - half, 50 - half],
    [50 + half, 50 - half],
    [50 + half, 50 + half],
    [50 - half, 50 + half],
  ];

  it("is the furthest corner's way, for a shape inside the window", () => {
    expect(movedInWindow([box(10)], [box(20)], 100, 100)).toBeCloseTo(Math.hypot(10, 10), 5);
  });

  it("is nothing for a shape whose every corner is beyond the same sides of the window before and after", () => {
    expect(movedInWindow([box(200)], [box(400)], 100, 100)).toBe(0);
  });
});

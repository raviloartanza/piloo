import { describe, expect, it } from "vitest";
import { OVERLAP, STRIPS, STRIP_APART, STRIP_DURATION, stripDuration, stripEdges } from "./stripe-wipe";

describe("Stripe Wipe settings", () => {
  it("are DESIGN.md's: 12 strips of 0.18 s, 11 ms apart, so the wipe takes 0.3 s", () => {
    expect(STRIPS).toBe(12);
    expect(STRIP_DURATION).toBe(0.18);
    expect(STRIP_APART).toBe(0.011);
    expect(STRIP_DURATION + (STRIPS - 1) * STRIP_APART).toBeCloseTo(0.301, 10);
  });
});

describe("stripDuration", () => {
  it("is a full strip's time for a full run and less for a shorter one, never zero", () => {
    expect(stripDuration(1)).toBeCloseTo(STRIP_DURATION, 10);
    expect(stripDuration(0.5)).toBeLessThan(stripDuration(1));
    expect(stripDuration(0)).toBeGreaterThan(0);
    expect(stripDuration(0)).toBeCloseTo(0.45 * STRIP_DURATION, 10);
  });

  it("grows with the distance, so a wipe turned round in the middle loses no time", () => {
    const steps = [0, 0.2, 0.4, 0.6, 0.8, 1].map(stripDuration);
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
  });
});

describe("stripEdges", () => {
  const widths = [280, 499.5, 701.8, 1280.25];
  const ratios = [1, 1.25, 1.5, 2, 3];

  it("makes 12 strips that start at the row's left edge and reach its right edge", () => {
    for (const width of widths) {
      for (const dpr of ratios) {
        const edges = stripEdges(width, dpr);
        expect(edges).toHaveLength(12);
        expect(edges[0].left).toBe(0);
        const last = edges.at(-1)!;
        expect(last.left + last.width).toBeCloseTo(Math.round(width * dpr) / dpr, 6);
      }
    }
  });

  it("puts every edge on a whole device pixel", () => {
    for (const width of widths) {
      for (const dpr of ratios) {
        for (const { left, width: wide } of stripEdges(width, dpr)) {
          expect(left * dpr).toBeCloseTo(Math.round(left * dpr), 6);
          expect(wide * dpr).toBeCloseTo(Math.round(wide * dpr), 6);
        }
      }
    }
  });

  it("runs each strip but the last under its right neighbour by two device pixels, so no hairline shows", () => {
    for (const dpr of ratios) {
      const edges = stripEdges(701.8, dpr);
      edges.slice(0, -1).forEach(({ left, width }, i) => {
        expect(left + width - edges[i + 1].left).toBeCloseTo(OVERLAP / dpr, 6);
      });
    }
    const last = stripEdges(701.8, 2).at(-1)!;
    expect(last.left + last.width).toBeCloseTo(Math.round(701.8 * 2) / 2, 6);
  });
});

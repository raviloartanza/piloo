import { describe, expect, it } from "vitest";
import { gridEdges, snap, stroke } from "./device-pixels";

describe("device pixels", () => {
  it("puts a position on the whole-pixel grid and keeps a stroke at one device pixel or more", () => {
    expect(snap(10.3, 1)).toBe(10);
    expect(snap(10.3, 1.25)).toBe(13);
    expect(snap(10.3, 1.5)).toBe(15);
    expect(stroke(0.2, 1)).toBe(1);
    expect(stroke(2, 1.5)).toBe(3);
  });

  it("cuts a length into cells whose edges all fall on whole device pixels", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      const edges = gridEdges(17, 119.3, dpr);
      expect(edges).toHaveLength(18);
      expect(edges[0]).toBe(0);
      expect(edges[17]).toBe(snap(119.3, dpr));
      edges.forEach((edge, at) => {
        expect(Number.isInteger(edge)).toBe(true);
        if (at) expect(edge).toBeGreaterThan(edges[at - 1]);
      });
    }
  });

  it("keeps the cells of one row within one device pixel of each other in size", () => {
    const edges = gridEdges(17, 119.3, 1.25);
    const sizes = edges.slice(1).map((edge, at) => edge - edges[at]);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
  });
});

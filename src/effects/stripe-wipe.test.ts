import { describe, expect, it } from "vitest";
import { STRIPS, STRIP_STAGGER, STRIP_TIME, stripLayout } from "./stripe-wipe";

describe("the Stripe Wipe of a Contacts row", () => {
  it("uses 12 strips, 11 ms apart, 0.18 s each, so it ends in about 0.3 s", () => {
    expect(STRIPS).toBe(12);
    expect(STRIP_STAGGER).toBe(0.011);
    expect(STRIP_TIME).toBe(0.18);
    expect((STRIPS - 1) * STRIP_STAGGER + STRIP_TIME).toBeGreaterThan(0.25);
    expect((STRIPS - 1) * STRIP_STAGGER + STRIP_TIME).toBeLessThan(0.35);
  });

  it.each([1, 1.25, 1.5])("lays the strips edge to edge on whole device pixels at %s", (dpr) => {
    const strips = stripLayout(719.37, dpr);
    expect(strips).toHaveLength(STRIPS);
    expect(strips[0].left).toBe(0);
    strips.forEach(({ left, width }, at) => {
      expect(Number.isInteger(Math.round(left * dpr * 1e6) / 1e6)).toBe(true);
      expect(Number.isInteger(Math.round(width * dpr * 1e6) / 1e6)).toBe(true);
      if (at < STRIPS - 1) {
        // Each strip runs two device pixels under its right neighbour, so no hairline shows between them.
        expect((left + width) * dpr).toBeCloseTo(strips[at + 1].left * dpr + 2, 6);
      }
    });
    const last = strips[STRIPS - 1];
    expect((last.left + last.width) * dpr).toBeCloseTo(Math.round(719.37 * dpr), 6);
  });
});

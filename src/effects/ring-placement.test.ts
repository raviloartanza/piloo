import { describe, expect, it } from "vitest";
import { placeInRing, placeInRow, slotStep, veilAt, wrapDistance, mod } from "./ring-placement";

const N = 10;
const CARD = 720;

describe("slotStep", () => {
  it("is the distance the front slot's centre travels on the circle, about 1.257 card widths", () => {
    expect(slotStep(CARD, N)).toBe(905);
    expect(slotStep(CARD, N) / CARD).toBeCloseTo(1.257, 3);
  });

  it("is a whole number of pixels, so the scroller rests on whole pixels", () => {
    for (const width of [250, 331.5, 600, 720]) expect(Number.isInteger(slotStep(width, N))).toBe(true);
  });
});

describe("wrapDistance and mod", () => {
  it("measures a distance round the ring, so the ring loops", () => {
    expect(wrapDistance(0, N)).toBe(0);
    expect(wrapDistance(3, N)).toBe(3);
    expect(wrapDistance(6, N)).toBe(-4);
    expect(wrapDistance(-6, N)).toBe(4);
    expect(wrapDistance(10, N)).toBe(0);
    expect(wrapDistance(5, N)).toBe(-5);
  });

  it("wraps an index into 0 to n - 1, whatever its sign", () => {
    expect(mod(-1, N)).toBe(9);
    expect(mod(10, N)).toBe(0);
    expect(mod(23, N)).toBe(3);
  });
});

describe("veilAt", () => {
  it("is 40% at the first neighbour and nothing at the front", () => {
    expect(veilAt(0)).toBe(0);
    expect(veilAt(1)).toBeCloseTo(0.4, 5);
    expect(veilAt(0.5)).toBeCloseTo(0.2, 5);
  });

  it("eases down to 34% for the far slots and never goes below it", () => {
    expect(veilAt(2)).toBeLessThan(0.4);
    expect(veilAt(2)).toBeGreaterThan(veilAt(3));
    expect(veilAt(5)).toBeGreaterThanOrEqual(0.34);
    expect(veilAt(5)).toBeCloseTo(0.34, 2);
  });
});

describe("placeInRing", () => {
  it("leaves the front slot with no transform at all, and no veil", () => {
    const front = placeInRing(0, CARD, N);
    expect(front.transform).toBe("none");
    expect(front.veil).toBe(0);
    expect(front.back).toBe(false);
  });

  it("puts a slot on the circle: radius two card widths, 36 degrees apart, the ring behind the screen plane", () => {
    // R = 2.0 × 720 = 1440 px; the first neighbour has come forward 0.35 card width = 252 px out of the ring.
    expect(placeInRing(1, CARD, N).transform).toBe("translateZ(-1692px) rotateY(36.000deg) translateZ(1440px)");
    expect(placeInRing(-1, CARD, N).transform).toBe("translateZ(-1692px) rotateY(-36.000deg) translateZ(1440px)");
    expect(placeInRing(2, CARD, N).transform).toContain("rotateY(72.000deg)");
  });

  it("brings the front slot out of the ring a smooth step at a time between the front and the first neighbour", () => {
    const half = placeInRing(0.5, CARD, N).transform;
    // pop = 252 × smoothstep(0.5) = 126 px
    expect(half).toBe("translateZ(-1566px) rotateY(18.000deg) translateZ(1440px)");
  });

  it("turns the far half half a turn about its own axis so it reads the right way round", () => {
    const near = placeInRing(2, CARD, N);
    const far = placeInRing(3, CARD, N);
    expect(near.back).toBe(false);
    expect(near.transform).not.toContain("rotateY(180deg)");
    expect(far.back).toBe(true);
    expect(far.transform.endsWith("translateZ(1440px) rotateY(180deg)")).toBe(true);
    expect(placeInRing(-5, CARD, N).transform.endsWith("rotateY(180deg)")).toBe(true);
  });

  it("stacks by depth: the front slot on top, the far side underneath", () => {
    expect(placeInRing(0, CARD, N).z).toBeGreaterThan(placeInRing(1, CARD, N).z);
    expect(placeInRing(1, CARD, N).z).toBeGreaterThan(placeInRing(3, CARD, N).z);
    expect(placeInRing(3, CARD, N).z).toBeGreaterThan(placeInRing(5, CARD, N).z);
    expect(placeInRing(1, CARD, N).z).toBe(placeInRing(-1, CARD, N).z);
  });

  it("veils every slot but the front one", () => {
    expect(placeInRing(1, CARD, N).veil).toBeCloseTo(0.4, 5);
    expect(placeInRing(4, CARD, N).veil).toBeLessThan(0.4);
    expect(placeInRing(-1, CARD, N).veil).toBeCloseTo(0.4, 5);
  });

  it("scales with the card: the same slot on a phone sits on a smaller circle", () => {
    expect(placeInRing(1, 300, N).transform).toBe("translateZ(-705px) rotateY(36.000deg) translateZ(600px)");
  });
});

describe("placeInRow, the ring with motion off", () => {
  const step = 800;

  it("leaves the front slot with no transform, and puts the others one card and a gap apart, with no depth", () => {
    expect(placeInRow(0, step).transform).toBe("none");
    expect(placeInRow(1, step).transform).toBe("translateX(800px)");
    expect(placeInRow(-2, step).transform).toBe("translateX(-1600px)");
    expect(placeInRow(3, step).transform).not.toContain("translateZ");
    expect(placeInRow(3, step).transform).not.toContain("rotate");
  });

  it("veils a neighbour at 46% and hides every slot beyond the second", () => {
    expect(placeInRow(0, step).veil).toBe(0);
    expect(placeInRow(1, step).veil).toBeCloseTo(0.46, 5);
    expect(placeInRow(0.5, step).veil).toBeCloseTo(0.23, 5);
    expect(placeInRow(2, step).hidden).toBe(false);
    expect(placeInRow(2.5, step).hidden).toBe(true);
  });
});

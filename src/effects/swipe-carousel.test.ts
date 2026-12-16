import { describe, expect, it } from "vitest";
import { focusOf, nearestIndex, releaseIndex, SIDE_DIM, SIDE_SCALE } from "./swipe-carousel";

const STEP = 800;
const COUNT = 10;

describe("the slot in front", () => {
  it("is the one whose centre the row has reached, however the row stands between two", () => {
    expect(nearestIndex(0, STEP, COUNT)).toBe(0);
    expect(nearestIndex(STEP * 2, STEP, COUNT)).toBe(2);
    expect(nearestIndex(STEP * 2.49, STEP, COUNT)).toBe(2);
    expect(nearestIndex(STEP * 2.51, STEP, COUNT)).toBe(3);
  });

  it("never leaves the ten slots, even where the row overscrolls", () => {
    expect(nearestIndex(-120, STEP, COUNT)).toBe(0);
    expect(nearestIndex(STEP * 9 + 300, STEP, COUNT)).toBe(9);
  });
});

describe("where a thrown row comes to rest", () => {
  it("stays on the slot it is on after a drag that ends still", () => {
    expect(releaseIndex(STEP * 2.3, 0, STEP, COUNT)).toBe(2);
    expect(releaseIndex(STEP * 2.7, 0, STEP, COUNT)).toBe(3);
  });

  it("moves one slot on a short throw and several on a hard one, the way the hand went", () => {
    expect(releaseIndex(STEP * 2.3, 1500, STEP, COUNT)).toBe(3);
    expect(releaseIndex(STEP * 2.3, 9000, STEP, COUNT)).toBeGreaterThan(4);
    expect(releaseIndex(STEP * 2.3, -9000, STEP, COUNT)).toBe(0);
  });

  it("stops at the first and the last slot", () => {
    expect(releaseIndex(STEP * 8.8, 90000, STEP, COUNT)).toBe(9);
    expect(releaseIndex(STEP * 0.2, -90000, STEP, COUNT)).toBe(0);
  });
});

describe("how the slots in front and behind look", () => {
  it("shows the slot in front whole: full size, undimmed, so its frame lands on whole pixels", () => {
    expect(focusOf(3, 3)).toEqual({ scale: 1, dim: 0 });
  });

  it("recedes the others by size and brightness, never by more than one slot's worth", () => {
    for (const index of [2, 4, 8]) {
      const { scale, dim } = focusOf(3, index);
      expect(scale).toBeCloseTo(SIDE_SCALE, 10);
      expect(dim).toBeCloseTo(SIDE_DIM, 10);
    }
  });

  it("changes smoothly while the row moves, and never grows a slot past its size", () => {
    let last = 1;
    for (let position = 3; position <= 4; position += 0.05) {
      const { scale, dim } = focusOf(position, 3);
      expect(scale).toBeLessThanOrEqual(last + 1e-9);
      expect(scale).toBeLessThanOrEqual(1);
      expect(scale).toBeGreaterThanOrEqual(SIDE_SCALE);
      expect(dim).toBeLessThanOrEqual(SIDE_DIM);
      last = scale;
    }
  });
});

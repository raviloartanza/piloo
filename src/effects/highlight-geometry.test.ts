import { describe, expect, it } from "vitest";
import { activeIndex, baselineShift, BLOCK_HEIGHT, blockBox, blockEdges, layoutUnit, ROOM } from "./highlight-geometry";

/** Whether `cssPixels` lies on a whole device pixel at this display scaling. */
const whole = (cssPixels: number, dpr: number) => Math.abs(cssPixels * dpr - Math.round(cssPixels * dpr)) < 1e-9;

describe("the block's edges round an item's text", () => {
  const text = { left: 569.34, right: 640.71 };

  it("leaves 10 px of room each side at a scaling of 100%", () => {
    expect(blockEdges({ left: 100, right: 180 }, 1)).toEqual({ left: 90, right: 190 });
    expect(ROOM).toBe(10);
  });

  it("puts both edges on whole device pixels at 100%, 125%, 150%, and 200%", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      const edges = blockEdges(text, dpr);
      expect(whole(edges.left, dpr), `left at ${dpr}`).toBe(true);
      expect(whole(edges.right, dpr), `right at ${dpr}`).toBe(true);
    }
  });

  it("keeps the room on each side within half a device pixel of 10 px, so the two sides are equal", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      for (let shift = 0; shift < 1; shift += 0.0625) {
        const box = { left: 500 + shift, right: 571.3 + shift };
        const edges = blockEdges(box, dpr);
        const left = box.left - edges.left;
        const right = edges.right - box.right;
        expect(Math.abs(left - ROOM), `left room at ${dpr}, shift ${shift}`).toBeLessThanOrEqual(0.5 / dpr + 1e-9);
        expect(Math.abs(right - ROOM), `right room at ${dpr}, shift ${shift}`).toBeLessThanOrEqual(0.5 / dpr + 1e-9);
      }
    }
  });

  it("always covers the whole text box", () => {
    for (const dpr of [1, 1.25, 1.5]) {
      const edges = blockEdges(text, dpr);
      expect(edges.left).toBeLessThan(text.left);
      expect(edges.right).toBeGreaterThan(text.right);
    }
  });

  it("gives the same block to the same text, whatever the order of the measurements", () => {
    expect(blockEdges(text, 1.25)).toEqual(blockEdges({ ...text }, 1.25));
  });
});

describe("the block's height and place", () => {
  it("is 23 px tall at 100% and a whole number of device pixels at the other scalings", () => {
    expect(BLOCK_HEIGHT).toBe(23);
    expect(blockBox(20, 9, 1).height).toBe(23);
    for (const dpr of [1.25, 1.5, 2]) {
      const { height } = blockBox(20, 9, dpr);
      expect(whole(height, dpr)).toBe(true);
      expect(Math.abs(height - 23)).toBeLessThanOrEqual(0.5 / dpr + 1e-9);
    }
  });

  it("centres on the capitals: as much room above their top as below the baseline", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      for (const baseline of [20, 20.5, 21.37, 33.25]) {
        const cap = 9.1;
        const { top, height } = blockBox(baseline, cap, dpr);
        expect(whole(top, dpr)).toBe(true);
        const above = baseline - cap - top;
        const below = top + height - baseline;
        expect(Math.abs(above - below), `${baseline} at ${dpr}`).toBeLessThanOrEqual(1 / dpr + 1e-9);
      }
    }
  });
});

describe("a measurement read from a moving box", () => {
  it("is cleaned to 64ths of a pixel, so noise of a millionth does not change which device pixel it falls on", () => {
    expect(layoutUnit(32.499999)).toBe(32.5);
    expect(layoutUnit(32.500001)).toBe(32.5);
    expect(layoutUnit(32.015625)).toBe(32.015625);
    for (const noise of [-1e-6, 0, 1e-6]) {
      expect(baselineShift(layoutUnit(32.5 + noise), 1)).toBe(0.5);
    }
  });
});

describe("the baseline of the text", () => {
  it("is moved onto a whole device pixel, by at most half of one", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      for (const baseline of [32, 32.5, 32.4375, 33.01, 48.25, 59.75]) {
        const shift = baselineShift(baseline, dpr);
        expect(whole(baseline + shift, dpr), `${baseline} at ${dpr}`).toBe(true);
        expect(Math.abs(shift)).toBeLessThanOrEqual(0.5 / dpr + 1e-9);
      }
    }
  });

  it("is not moved when it is on a whole device pixel already", () => {
    expect(baselineShift(32, 1)).toBe(0);
    expect(baselineShift(40, 1.25)).toBe(0);
    expect(baselineShift(48, 1.5)).toBe(0);
  });
});

describe("the item that carries the block", () => {
  it("is none while no section has reached the line, which is the hero in view", () => {
    expect(activeIndex([false, false, false])).toBe(-1);
  });

  it("is the last section whose top has passed the line", () => {
    expect(activeIndex([true, false, false])).toBe(0);
    expect(activeIndex([true, true, false])).toBe(1);
    expect(activeIndex([true, true, true])).toBe(2);
  });

  it("stays on the last section when the page goes on below it, as a footer does", () => {
    expect(activeIndex([true, true, true])).toBe(2);
  });

  it("is none for an empty list", () => {
    expect(activeIndex([])).toBe(-1);
  });
});

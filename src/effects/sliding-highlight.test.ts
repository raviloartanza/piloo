import { describe, expect, it } from "vitest";
import { onGrid } from "./device-pixels";
import { BLOCK_HEIGHT, blockEdges, blockRows, PAD_X } from "./sliding-highlight";

const scalings = [1, 1.25, 1.5, 2];
const whole = (value: number, dpr: number) => Math.abs(value * dpr - Math.round(value * dpr)) < 1e-9;

describe("the block's edges", () => {
  it("leave 10 px each side of the text at 100% when the text sits on whole pixels", () => {
    expect(blockEdges(100, 180, 1)).toEqual([90, 190]);
  });

  it("land on whole device pixels at every display scaling", () => {
    for (const dpr of scalings) {
      for (const [left, right] of [
        [312.4, 405.7],
        [411.1, 502.3],
        [200, 263.5],
      ]) {
        const [from, to] = blockEdges(left, right, dpr);
        expect(whole(from, dpr), `${dpr}: ${from}`).toBe(true);
        expect(whole(to, dpr), `${dpr}: ${to}`).toBe(true);
      }
    }
  });

  it("keep the room equal on both sides, to within one device pixel", () => {
    for (const dpr of scalings) {
      for (const [left, right] of [
        [312.4, 405.7],
        [411.1, 502.3],
        [200.2, 263.9],
      ]) {
        const [from, to] = blockEdges(left, right, dpr);
        const roomLeft = left - from;
        const roomRight = to - right;
        expect(Math.abs(roomLeft - roomRight) * dpr, `${dpr}`).toBeLessThanOrEqual(1 + 1e-9);
        // And each is about the 10 px of room, never less than the text needs.
        expect(roomLeft).toBeGreaterThan(PAD_X - 1.5);
        expect(roomRight).toBeGreaterThan(PAD_X - 1.5);
      }
    }
  });

  it("cover the whole text, the number and the label, at every display scaling", () => {
    for (const dpr of scalings) {
      const [from, to] = blockEdges(333.3, 421.9, dpr);
      expect(from).toBeLessThan(333.3);
      expect(to).toBeGreaterThan(421.9);
    }
  });
});

describe("the block's rows", () => {
  it("is 23 px tall, on whole device pixels, centred on the capitals", () => {
    for (const dpr of scalings) {
      const { top, height } = blockRows(40.5, 8, dpr);
      expect(whole(top, dpr)).toBe(true);
      expect(whole(height, dpr)).toBe(true);
      expect(Math.abs(height - BLOCK_HEIGHT) * dpr).toBeLessThanOrEqual(0.5 + 1e-9);
      // The capitals span 8 px up from the baseline, which is itself put on the grid: the block's
      // centre is on theirs, to within half a device pixel.
      const capitals = onGrid(40.5, dpr) - 4;
      expect(Math.abs(top + height / 2 - capitals) * dpr).toBeLessThanOrEqual(0.5 + 1e-9);
    }
  });
});

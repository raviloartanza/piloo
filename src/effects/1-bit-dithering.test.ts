import { describe, expect, it } from "vitest";
import { BAYER8 } from "./loader-layout";
import {
  CELL,
  FRAME_RATE,
  GLOW_REACH,
  GLOW_SPREAD,
  GLOW_STRENGTH,
  STILL_TIME,
  drawField,
  fieldValue,
  valueNoise,
} from "./1-bit-dithering";

const NO_GLOW = { x: -999, y: -999, a: 0 };
const TONES = { a: 0xff0000aa, b: 0xff00bb00 };

describe("1-Bit Dithering settings", () => {
  it("are DESIGN.md's: 4 px cells, a still frame at 3.4 s, 22 frames a second, a glow of 0.3", () => {
    expect(CELL).toBe(4);
    expect(STILL_TIME).toBe(3.4);
    expect(FRAME_RATE).toBe(22);
    expect(GLOW_STRENGTH).toBe(0.3);
    expect(GLOW_SPREAD).toBe(420);
    expect(GLOW_REACH).toBe(60);
  });
});

describe("valueNoise", () => {
  it("stays within 0 and 1 and is the same for the same point", () => {
    for (let i = 0; i < 400; i++) {
      const x = Math.sin(i * 12.9898) * 50;
      const y = Math.cos(i * 78.233) * 50;
      const value = valueNoise(x, y);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      expect(valueNoise(x, y)).toBe(value);
    }
  });

  it("is smooth: a small step moves it a small way", () => {
    for (let i = 0; i < 100; i++) {
      const x = i * 0.37;
      expect(Math.abs(valueNoise(x + 0.01, 3.3) - valueNoise(x, 3.3))).toBeLessThan(0.05);
    }
  });
});

describe("fieldValue", () => {
  it("is dark above the field's rise, from the top to 36% of the panel's height", () => {
    for (let y = 0; y < 36; y++) expect(fieldValue(10, y, 100, STILL_TIME, NO_GLOW)).toBe(0);
  });

  it("rises toward the bottom on average", () => {
    const mean = (from: number, to: number) => {
      let sum = 0;
      let count = 0;
      for (let y = from; y < to; y++) for (let x = 0; x < 200; x++, count++) sum += fieldValue(x, y, 100, STILL_TIME, NO_GLOW);
      return sum / count;
    };
    expect(mean(40, 55)).toBeLessThan(mean(60, 75));
    expect(mean(60, 75)).toBeLessThan(mean(85, 100));
  });

  it("brightens a little under the glow, most at its centre and next to nothing far from it", () => {
    const glow = { x: 50, y: 80, a: 1 };
    const base = fieldValue(50, 80, 100, STILL_TIME, NO_GLOW);
    expect(fieldValue(50, 80, 100, STILL_TIME, glow) - base).toBeCloseTo(GLOW_STRENGTH, 10);
    const near = fieldValue(58, 80, 100, STILL_TIME, glow) - fieldValue(58, 80, 100, STILL_TIME, NO_GLOW);
    expect(near).toBeGreaterThan(0);
    expect(near).toBeLessThan(GLOW_STRENGTH);
    expect(fieldValue(0, 99, 100, STILL_TIME, glow)).toBeCloseTo(fieldValue(0, 99, 100, STILL_TIME, NO_GLOW), 2);
  });

  it("does not move when the time stands still, and drifts when it runs", () => {
    expect(fieldValue(20, 70, 100, STILL_TIME, NO_GLOW)).toBe(fieldValue(20, 70, 100, STILL_TIME, NO_GLOW));
    expect(fieldValue(20, 70, 100, 5, NO_GLOW)).not.toBe(fieldValue(20, 70, 100, 6, NO_GLOW));
  });
});

describe("drawField", () => {
  const cols = 64;
  const rows = 40;
  const frame = (time: number, glow = NO_GLOW) => {
    const pixels = new Uint32Array(cols * rows);
    drawField(pixels, cols, rows, time, glow, TONES);
    return pixels;
  };

  it("holds only the two tones and transparent cells", () => {
    for (const pixel of frame(STILL_TIME)) expect([0, TONES.a, TONES.b]).toContain(pixel);
  });

  it("leaves the cells above the rise transparent and lights some below it", () => {
    const pixels = frame(STILL_TIME);
    const top = pixels.subarray(0, Math.floor(rows * 0.36) * cols);
    expect(top.every((pixel) => pixel === 0)).toBe(true);
    expect(pixels.subarray(Math.floor(rows * 0.7) * cols).some((pixel) => pixel !== 0)).toBe(true);
  });

  it("lights a cell where its value is above its place in the 8 by 8 Bayer matrix, and uses Dither B above one half", () => {
    const pixels = frame(STILL_TIME);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const value = fieldValue(x, y, rows, STILL_TIME, NO_GLOW);
        const expected = value > BAYER8[y & 7][x & 7] ? (value > 0.5 ? TONES.b : TONES.a) : 0;
        expect(pixels[y * cols + x]).toBe(expected);
      }
    }
  });

  it("is the same frame each time for the same moment, and a different one a moment later", () => {
    expect(frame(STILL_TIME)).toEqual(frame(STILL_TIME));
    expect(frame(STILL_TIME)).not.toEqual(frame(STILL_TIME + 2));
  });

  it("lights more cells under the glow", () => {
    const lit = (pixels: Uint32Array) => pixels.reduce((count, pixel) => count + (pixel === 0 ? 0 : 1), 0);
    expect(lit(frame(STILL_TIME, { x: 32, y: 30, a: 1 }))).toBeGreaterThan(lit(frame(STILL_TIME)));
  });
});

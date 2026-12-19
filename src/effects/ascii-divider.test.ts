import { describe, expect, it } from "vitest";
import {
  CELL_H,
  CELL_W,
  FRAME_RATE,
  glyphOf,
  HERO_PRINT_AT,
  HERO_PRINT_DURATION,
  PRINT_DURATION,
  printDivider,
  printedColumns,
  RAMP,
  ROWS,
  SOFT_EDGE,
  crestHeight,
  dustGlyph,
  due,
  softness,
  tierOf,
} from "./ascii-divider";
import { gsap } from "./motion-engine";

describe("the skyline's crest", () => {
  it("is one to five cells high in every column, whatever the time and the seed", () => {
    for (const seed of [0, 17.3]) {
      for (let time = 0; time < 60; time += 1.7) {
        for (let column = 0; column < 200; column++) {
          const height = crestHeight(column, time, seed);
          expect(height).toBeGreaterThanOrEqual(1);
          expect(height).toBeLessThanOrEqual(ROWS);
          expect(Number.isInteger(height)).toBe(true);
        }
      }
    }
  });

  it("follows the reference's waves: the same heights at the same columns, times, and seeds", () => {
    // Read from the reference prototype's own formula (`design/prototype/src/dividers.js`).
    expect(crestHeight(0, 0, 0)).toBe(3);
    expect(crestHeight(10, 0, 0)).toBe(4);
    expect(crestHeight(40, 2.2, 0)).toBe(1);
    expect(crestHeight(40, 2.2, 17.3)).toBe(4);
    expect(crestHeight(100, 5, 17.3)).toBe(3);
    expect(crestHeight(77, 9.5, 17.3)).toBe(1);
  });

  it("rolls: the crest of a stretch of columns is not the same a few seconds later", () => {
    const row = (time: number) => Array.from({ length: 120 }, (_, column) => crestHeight(column, time, 0));
    expect(row(0)).not.toEqual(row(3));
  });

  it("gives each divider a skyline of its own through its seed", () => {
    const row = (seed: number) => Array.from({ length: 120 }, (_, column) => crestHeight(column, 2.2, seed));
    expect(row(0)).not.toEqual(row(17.3));
  });
});

describe("the glyphs and their colours", () => {
  it("uses 9 × 14 cells and five rows, as DESIGN.md says", () => {
    expect([CELL_W, CELL_H, ROWS]).toEqual([9, 14, 5]);
  });

  it("takes every glyph from the ramp @%#*+=-:.", () => {
    expect(RAMP).toBe("@%#*+=-:.");
    for (let fromTop = 0; fromTop < ROWS; fromTop++) {
      for (let column = 0; column < 40; column++) {
        const glyph = glyphOf(tierOf(fromTop), column, fromTop, 3.3);
        expect(RAMP).toContain(glyph);
      }
    }
  });

  it("puts the densest glyphs on top in Red, then Orange, then Ink mute fading down", () => {
    expect(tierOf(0)).toMatchObject({ colour: "red", alpha: 0.95 });
    expect(tierOf(1)).toMatchObject({ colour: "orange", alpha: 0.7 });
    expect(tierOf(2)).toMatchObject({ colour: "inkMute", alpha: 0.55 });
    expect(tierOf(3)).toMatchObject({ colour: "inkMute", alpha: 0.32 });
    // The cells under the fourth are as faint as the fourth.
    expect(tierOf(4)).toBe(tierOf(3));
    const alphas = [0, 1, 2, 3].map((fromTop) => tierOf(fromTop).alpha);
    expect([...alphas].sort((a, b) => b - a)).toEqual(alphas);
  });

  it("keeps each tier to its own three glyphs, denser above", () => {
    const seen = (fromTop: number) => {
      const glyphs = new Set<string>();
      for (let column = 0; column < 60; column++) {
        for (let time = 0; time < 12; time += 0.5) glyphs.add(glyphOf(tierOf(fromTop), column, fromTop, time));
      }
      return [...glyphs].sort().join("");
    };
    expect(seen(0)).toBe(["@", "#", "%"].sort().join(""));
    expect(seen(1)).toBe(["%", "#", "*"].sort().join(""));
    expect(seen(2)).toBe(["*", "+", "="].sort().join(""));
    expect(seen(3)).toBe(["-", ":", "."].sort().join(""));
  });

  it("scatters a little dust above the crest, as the reference does", () => {
    expect(dustGlyph(8, 2.2, 0)).toBe(":");
    expect(dustGlyph(3, 2.2, 0)).toBe(":");
    expect(dustGlyph(23, 2.2, 0)).toBe(".");
    expect(dustGlyph(7, 2.2, 0)).toBeNull();
  });
});

describe("the print, left to right", () => {
  it("prints no column at 0 and all of them at 1, with no soft edge left", () => {
    expect(printedColumns(0, 160)).toBe(0);
    expect(printedColumns(1, 160)).toBe(160);
    for (let column = 0; column < 160; column++) expect(softness(column, 1, 160)).toBe(1);
  });

  it("moves a front across the columns whose edge is ten columns soft", () => {
    expect(SOFT_EDGE).toBe(10);
    // Half way: the front is at column 55 of 100, columns before 45 are whole.
    expect(printedColumns(0.5, 100)).toBe(55);
    expect(softness(0, 0.5, 100)).toBe(1);
    expect(softness(45, 0.5, 100)).toBe(1);
    expect(softness(50, 0.5, 100)).toBeCloseTo(0.5, 10);
    expect(softness(54, 0.5, 100)).toBeCloseTo(0.1, 10);
  });

  it("prints over 0.9 s, and over 0.7 s in the hero, 0.45 s into its timeline", () => {
    expect(PRINT_DURATION).toBe(0.9);
    expect(HERO_PRINT_DURATION).toBe(0.7);
    expect(HERO_PRINT_AT).toBe(0.45);
  });

  const divider = () => {
    const painted: number[] = [];
    const target = { reveal: 1, paint: () => painted.push(target.reveal) };
    return { target, painted };
  };

  it("starts from nothing and has printed everything when its duration is up", () => {
    const { target, painted } = divider();
    const timeline = gsap.timeline({ paused: true });
    printDivider(timeline, target, 0.45, HERO_PRINT_DURATION);
    // Building it draws the empty band, so nothing shows before it starts.
    expect(target.reveal).toBe(0);
    expect(painted).toEqual([0]);

    timeline.time(0.45);
    expect(target.reveal).toBe(0);
    timeline.time(0.45 + HERO_PRINT_DURATION / 2);
    expect(target.reveal).toBeGreaterThan(0);
    expect(target.reveal).toBeLessThan(1);
    timeline.time(0.45 + HERO_PRINT_DURATION);
    expect(target.reveal).toBe(1);
    expect(painted.at(-1)).toBe(1);
  });

  it("eases out, so the front is past half way at half the time", () => {
    const { target } = divider();
    const timeline = gsap.timeline({ paused: true });
    printDivider(timeline, target, 0, PRINT_DURATION);
    timeline.time(PRINT_DURATION / 2);
    expect(target.reveal).toBeGreaterThan(0.5);
  });
});

describe("the redraw rate", () => {
  it("is 14 frames a second: a frame is due once a 14th of a second has passed", () => {
    expect(FRAME_RATE).toBe(14);
    const clock = { acc: 0 };
    expect(due(clock, 0.05)).toBe(false);
    expect(due(clock, 0.03)).toBe(true);
    // The clock starts over after a frame.
    expect(due(clock, 0.05)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { FILM_LENGTH, PUSH_RATE, layoutFor, logoPolys, pushAt } from "./loader-film";
import { DIVE_LENGTH, DRAW_BACK, diveAt, faceAt, openAt } from "./logo-dive";

// Logo Dive (`DESIGN.md`, Effects) is a pure function of its time, of the window, and of how far the
// film's camera had pushed in when it began.

const WINDOWS: [number, number, number][] = [
  [1425, 900, 1],
  [1425, 900, 1.25],
  [390, 844, 2],
  [820, 1180, 2],
  [844, 390, 1.5],
  [2560, 1080, 1],
];

/** The film's end: its push, and how fast it was still pushing. */
const atEnd = { push: pushAt(FILM_LENGTH), rate: PUSH_RATE };
const after = (seconds: number) => ({ push: pushAt(FILM_LENGTH + seconds), rate: 0.002 });

describe("the join with the film", () => {
  it.each(WINDOWS)("starts on the film's last frame, with the hole still Black (%d x %d at %d)", (w, h, ratio) => {
    const layout = layoutFor(w, h, ratio);
    for (const start of [atEnd, after(2)]) {
      const dive = diveAt(layout, 0, start);
      expect(dive.clear).toBe(0);
      // No layer stands behind the face yet.
      expect(new Set(dive.holes).size).toBe(1);
      const face = faceAt(layout, 0, start);
      const film = logoPolys(layout, start.push);
      film.forEach((poly, i) => {
        poly.forEach((point, k) => {
          expect(Math.abs(face[i][k][0] - point[0])).toBeLessThan(1.01);
          expect(Math.abs(face[i][k][1] - point[1])).toBeLessThan(1.01);
        });
      });
    }
  });

  it("has no jump in scale or speed: it goes on pushing at the film's rate, and then draws back", () => {
    const layout = layoutFor(1425, 900, 1);
    const speed = (u: number) => (Math.log(diveAt(layout, u + 0.001, atEnd).scale) - Math.log(diveAt(layout, u, atEnd).scale)) / 0.001;
    expect(speed(0)).toBeCloseTo(PUSH_RATE / atEnd.push, 1);
    let before = speed(0);
    for (let u = 0.002; u < DIVE_LENGTH - 0.002; u += 0.002) {
      const now = speed(u);
      expect(Math.abs(now - before), `speed jumps at ${u.toFixed(3)} s`).toBeLessThan(0.2);
      before = now;
    }
  });
});

describe("the camera", () => {
  const layout = layoutFor(1425, 900, 1);
  const scale = (u: number) => diveAt(layout, u, atEnd).scale;

  it("lasts 1 s", () => expect(DIVE_LENGTH).toBe(1));

  it("draws back to about 0.94 by 0.15 s, then only goes in", () => {
    expect(DRAW_BACK).toBeCloseTo(0.15, 2);
    expect(scale(DRAW_BACK) / atEnd.push).toBeCloseTo(0.94, 3);
    for (let u = DRAW_BACK; u < DIVE_LENGTH; u += 0.01) expect(scale(u + 0.01)).toBeGreaterThan(scale(u));
  });

  it("grows exponentially, at a speed that feels constant and rises at the end", () => {
    const speed = (u: number) => Math.log(scale(u + 0.01) / scale(u));
    for (let u = 0.45; u < 0.97; u += 0.01) expect(speed(u + 0.01)).toBeGreaterThanOrEqual(speed(u) - 1e-6);
    expect(speed(0.98)).toBeGreaterThan(1.5 * speed(0.5));
    expect(speed(0.62)).toBeLessThan(1.15 * speed(0.5));
  });

  it("clears the hole from Black to the page while it draws back", () => {
    expect(diveAt(layout, 0, atEnd).clear).toBe(0);
    expect(diveAt(layout, DRAW_BACK / 2, atEnd).clear).toBeGreaterThan(0.2);
    expect(diveAt(layout, DRAW_BACK, atEnd).clear).toBe(1);
  });

  it("puts three layers behind the face, each further away", () => {
    const { holes } = diveAt(layout, 0.5, atEnd);
    expect(holes).toHaveLength(4);
    for (let k = 1; k < holes.length; k++) expect(holes[k]).toBeLessThan(holes[k - 1] * 0.92);
  });

  it("darkens the White as it comes close, so the window never flashes", () => {
    expect(diveAt(layout, 0.2, atEnd).shade).toBe(0);
    expect(diveAt(layout, 0.75, atEnd).shade).toBeGreaterThan(0.8);
    expect(diveAt(layout, 1, atEnd).shade).toBe(1);
  });
});

describe("the window the camera goes through", () => {
  it.each(WINDOWS)("has passed every edge of the window at its end, the deepest layer's too (%d x %d at %d)", (w, h, ratio) => {
    const layout = layoutFor(w, h, ratio);
    const { centre, holes } = diveAt(layout, DIVE_LENGTH, atEnd);
    const half = Math.min(...holes);
    expect(centre[0] - half).toBeLessThanOrEqual(0);
    expect(centre[0] + half).toBeGreaterThanOrEqual(layout.Wd);
    expect(centre[1] - half / 2).toBeLessThanOrEqual(0);
    expect(centre[1] + half / 2).toBeGreaterThanOrEqual(layout.Hd);
    expect(centre[0]).toBe(layout.cx);
    expect(Math.abs(centre[1] - layout.Hd / 2)).toBeLessThanOrEqual(1);
  });

  it("passes the sides first in portrait, and the top and bottom last", () => {
    const layout = layoutFor(390, 844, 1);
    const passed = (axis: 0 | 1) => {
      for (let u = 0; u <= DIVE_LENGTH; u += 0.005) {
        const { centre, holes } = diveAt(layout, u, atEnd);
        const half = holes[0] / (axis + 1);
        if (centre[axis] - half <= 0 && centre[axis] + half >= [layout.Wd, layout.Hd][axis]) return u;
      }
      return Infinity;
    };
    expect(passed(0)).toBeLessThan(passed(1));
  });

  it.each(WINDOWS)("opens the page when it fills about half of the window, with the dive still going (%d x %d at %d)", (w, h, ratio) => {
    const layout = layoutFor(w, h, ratio);
    const open = openAt(layout);
    expect(open).toBeGreaterThan(0.45);
    expect(open).toBeLessThanOrEqual(0.8);
    const { holes } = diveAt(layout, open, atEnd);
    const share = (Math.min(2 * holes[0], layout.Wd) * Math.min(holes[0], layout.Hd)) / (layout.Wd * layout.Hd);
    expect(share).toBeGreaterThan(0.3);
    expect(share).toBeLessThan(0.65);
  });
});

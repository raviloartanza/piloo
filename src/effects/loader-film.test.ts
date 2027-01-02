import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  BLADE,
  FILM_LENGTH,
  LOCK,
  PIECES,
  frameAt,
  layoutFor,
  nudgeAt,
  pushAt,
  type Layout,
  type Point,
  type Poly,
} from "./loader-film";

// The film of Motion Logo Loader (`DESIGN.md`, Effects) is a pure function of its time and of the
// window: these tests read it from the module, with no canvas and no frame sampled on the wall clock.

/** The logo file's outline, as polygons in cells (400 units each on 1600), from the path it is drawn with. */
const logoFile: Poly[] = (() => {
  const svg = readFileSync(join(/* turbopackIgnore: true */ process.cwd(), "public/piloo_white.svg"), "utf8");
  const path = svg.match(/<path d="([^"]+)"/)![1];
  const polys: Poly[] = [];
  let at: Point = [0, 0];
  for (const [, command, rest] of path.matchAll(/([MLHVZ])([^MLHVZ]*)/g)) {
    const numbers = (rest.match(/-?\d+(\.\d+)?/g) ?? []).map((value) => Number(value) / 400);
    if (command === "Z") continue;
    if (command === "H") at = [numbers[0], at[1]];
    else if (command === "V") at = [at[0], numbers[0]];
    else at = [numbers[0], numbers[1]];
    if (command === "M") polys.push([at]);
    else polys.at(-1)!.push(at);
  }
  return polys;
})();

/** Whether `point` is filled by the union of the polygons (each counted on its own, so winding does not matter). */
const filled = (polys: Poly[], [x, y]: Point) =>
  polys.some((poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  });

const area = (polys: Poly[]) =>
  polys.reduce(
    (sum, poly) =>
      sum + Math.abs(poly.reduce((twice, [x, y], i) => twice + x * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * y, 0)) / 2,
    0,
  );

const WINDOWS: [number, number][] = [
  [1425, 900],
  [820, 1180],
  [390, 844],
  [844, 390],
];
const RATIOS = [1, 1.25, 1.5, 2];
const everyScreen = WINDOWS.flatMap(([w, h]) => RATIOS.map((ratio) => [w, h, ratio] as const));

describe("the layout", () => {
  it.each(everyScreen)("%d x %d at %d: a whole number of device pixels to a cell, the logo centred", (w, h, ratio) => {
    const layout = layoutFor(w, h, ratio);
    for (const value of [layout.Wd, layout.Hd, layout.C, layout.X0, layout.Y0, layout.cx, layout.cy]) expect(Number.isInteger(value)).toBe(true);
    expect(layout.cx).toBe(layout.X0 + 2 * layout.C);
    expect(layout.cy).toBe(layout.Y0 + 2 * layout.C);
    expect(Math.abs(layout.cx * 2 - layout.Wd)).toBeLessThanOrEqual(1);
    expect(Math.abs(layout.cy * 2 - layout.Hd)).toBeLessThanOrEqual(1);
  });

  it("makes the logo half the short side, and 58% of the width in portrait", () => {
    const wide = layoutFor(1425, 900, 1);
    expect(Math.abs(4 * wide.C - 450)).toBeLessThanOrEqual(4);
    const phone = layoutFor(390, 844, 1);
    expect(Math.abs(4 * phone.C - 0.58 * 390)).toBeLessThanOrEqual(4);
  });

  it("never draws at more than 2 device pixels to a CSS pixel", () => {
    expect(layoutFor(1000, 800, 3)).toMatchObject({ dpr: 2, Wd: 2000, Hd: 1600 });
  });
});

describe("the beats", () => {
  const layout = layoutFor(1425, 900, 1);
  const squareAt = (t: number) => frameAt(layout, t).white[0];
  const inWindow = ([x, y]: Point) => x >= 0 && x <= layout.Wd && y >= 0 && y <= layout.Hd;

  it("lasts 3 s", () => expect(FILM_LENGTH).toBe(3));

  it.each([
    ["landscape", layoutFor(1425, 900, 1), 0],
    ["portrait", layoutFor(390, 844, 1), 1],
  ] as const)("shoots the first square in from outside the window, along the longer side (%s), and brakes by 0.45 s", (_, screen, axis) => {
    const centre = (t: number) => {
      const poly = frameAt(screen, t).white[0];
      return poly.reduce<Point>(([x, y], point) => [x + point[0] / poly.length, y + point[1] / poly.length], [0, 0]);
    };
    const first = frameAt(screen, 0).white[0];
    const edge = axis === 0 ? screen.Wd : screen.Hd;
    expect(first.some((point) => point[axis] < 0 || point[axis] > edge), "part of it is still outside").toBe(true);
    expect(first.some((point) => point[axis] >= 0 && point[axis] <= edge), "part of it already shows").toBe(true);
    const travelled = Math.abs(centre(0.45)[axis] - centre(0)[axis]);
    const across = Math.abs(centre(0.45)[1 - axis] - centre(0)[1 - axis]);
    expect(travelled).toBeGreaterThan(2 * across);
    // Braked: the last 50 ms before 0.45 move it far less than the first 50 ms did.
    expect(Math.abs(centre(0.45)[axis] - centre(0.4)[axis])).toBeLessThan(Math.abs(centre(0.05)[axis] - centre(0)[axis]) / 5);
  });

  it.each([
    [390, 844],
    [360, 640],
    [820, 1180],
    [1024, 1366],
    [1440, 900],
    [844, 390],
  ])("shows part of the first square in its very first frame in a %i × %i window", (width, height) => {
    const screen = layoutFor(width, height, 2);
    const poly = frameAt(screen, 0).white[0];
    // The part of the square's box that is inside the window.
    const [across, down] = ([0, 1] as const).map((axis) => {
      const values = poly.map((point) => point[axis]);
      return Math.min(axis === 0 ? screen.Wd : screen.Hd, Math.max(...values)) - Math.max(0, Math.min(...values));
    });
    expect(across).toBeGreaterThan(screen.C / 8);
    expect(down).toBeGreaterThan(screen.C / 8);
  });

  it("has one square alone, close to the camera, until it splits at about 0.42 s", () => {
    expect(frameAt(layout, 0.3).white).toHaveLength(1);
    const [a, b] = squareAt(0.45);
    expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeGreaterThan(2.3 * layout.C);
    expect(squareAt(0.45).every(inWindow)).toBe(true);
  });

  it("splits into nine pieces, each leaving its neighbour 60 to 90 ms after the one before", () => {
    expect(PIECES).toHaveLength(9);
    const leaving = PIECES.slice(1).map((piece) => piece.departs);
    expect(leaving[0]).toBeCloseTo(0.42, 2);
    for (let i = 1; i < leaving.length; i++) {
      expect(leaving[i] - leaving[i - 1]).toBeGreaterThanOrEqual(0.06);
      expect(leaving[i] - leaving[i - 1]).toBeLessThanOrEqual(0.0901);
    }
  });

  it("lets each piece leave from where its neighbour is, never from empty room", () => {
    const centre = (poly: Point[]) => poly.reduce<Point>(([x, y], point) => [x + point[0] / poly.length, y + point[1] / poly.length], [0, 0]);
    for (let i = 1; i < PIECES.length; i++) {
      const t = PIECES[i].departs;
      const [before, after] = [frameAt(layout, t - 0.001), frameAt(layout, t + 0.001)];
      const older = [...before.white, ...before.red].map(centre);
      const [a, b] = before.white[0];
      const cell = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // The new shape is the one with no shape before it within a hair: it must sit on an older one.
      for (const shape of [...after.white, ...after.red].map(centre)) {
        const nearest = Math.min(...older.map(([x, y]) => Math.hypot(shape[0] - x, shape[1] - y)));
        expect(nearest / cell, `piece ${i} at ${t} s`).toBeLessThan(0.25);
      }
    }
  });

  it("has settled the camera by 1.55 s: level, and a cell of the logo's own size", () => {
    const foot = frameAt(layout, 1.56).white[0];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [foot[i], foot[(i + 1) % 4]];
      expect(Math.min(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]))).toBeLessThan(1);
      expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeCloseTo(layout.C, 0);
    }
  });

  it("crosses one blade between about 1.43 and 1.80 s, which cuts the two corners off two of the squares", () => {
    expect(BLADE.from).toBeGreaterThanOrEqual(1.4);
    expect(BLADE.to).toBeLessThanOrEqual(1.8);
    expect(frameAt(layout, BLADE.from - 0.02).blade).toBeNull();
    expect(frameAt(layout, (BLADE.from + BLADE.to) / 2).blade).not.toBeNull();
    expect(frameAt(layout, BLADE.to + 0.02).blade).toBeNull();
    // Counted in squares of the piece at the foot, which the blade does not touch: nine, then eight.
    const squares = (t: number) => {
      const { white } = frameAt(layout, t);
      return area(white) / area(white.slice(0, 1));
    };
    expect(squares(BLADE.from - 0.02)).toBeCloseTo(9, 1);
    expect(squares(LOCK)).toBeCloseTo(8, 1);
    // The halves that fly off are Red, and gone by the lock.
    expect(frameAt(layout, BLADE.to).red.length).toBeGreaterThan(0);
    expect(frameAt(layout, LOCK).red).toHaveLength(0);
  });

  it("chases the moving shapes with trailing copies in three layers, which are gone once they have braked", () => {
    const { trails } = frameAt(layout, 0.12);
    expect(trails).toHaveLength(3);
    for (const layer of trails) expect(layer.length).toBeGreaterThan(0);
    for (const t of [LOCK, 2.2, 3]) for (const layer of frameAt(layout, t).trails) expect(layer).toHaveLength(0);
  });

  it("draws no trailing copy as a sliver: a flap seen edge-on would leave a needle beside its hinge", () => {
    const size = (poly: Poly) =>
      Math.abs(poly.reduce((sum, [x, y], i) => sum + x * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * y, 0)) / 2;
    for (let t = 0; t < LOCK; t += 0.005) {
      const { white, trails } = frameAt(layout, t);
      const square = Math.max(...white.map(size));
      for (const copy of trails.flat()) expect(size(copy) / square, `at ${t.toFixed(3)} s`).toBeGreaterThan(0.25);
    }
  });

  it("moves in every frame from the first until the lock", () => {
    let before = JSON.stringify(frameAt(layout, 0));
    for (let t = 1 / 60; t <= LOCK; t += 1 / 60) {
      const now = JSON.stringify(frameAt(layout, t));
      expect(now, `at ${t.toFixed(3)} s`).not.toBe(before);
      before = now;
    }
  });

  it("is a pure function of its time", () => {
    const once = JSON.stringify(frameAt(layout, 1.1));
    frameAt(layout, 2.5);
    frameAt(layout, 0.2);
    expect(JSON.stringify(frameAt(layout, 1.1))).toBe(once);
  });

  it("nudges the camera by a few whole pixels at the lock, once", () => {
    expect(nudgeAt(LOCK - 0.01, 1)).toEqual([0, 0]);
    const peak = Math.max(...Array.from({ length: 40 }, (_, i) => Math.abs(nudgeAt(LOCK + i / 200, 2)[1])));
    expect(peak).toBeGreaterThanOrEqual(6);
    expect(peak).toBeLessThanOrEqual(20);
    expect(nudgeAt(LOCK + 0.2, 2)).toEqual([0, 0]);
    for (let i = 0; i < 40; i++) expect(nudgeAt(LOCK + i / 200, 1.25).every(Number.isInteger)).toBe(true);
  });

  it("pushes in by 2% at most while the logo holds, and still a little after, never standing still", () => {
    expect(pushAt(LOCK)).toBe(1);
    expect(pushAt(FILM_LENGTH)).toBeGreaterThan(1.012);
    expect(pushAt(FILM_LENGTH)).toBeLessThanOrEqual(1.02);
    for (let t = LOCK; t < 12; t += 0.05) expect(pushAt(t + 0.05)).toBeGreaterThanOrEqual(pushAt(t));
    expect(pushAt(5)).toBeGreaterThan(pushAt(FILM_LENGTH) + 0.005);
    expect(pushAt(60)).toBeLessThan(1.05);
  });
});

describe("from the lock on, the logo is the file's shape on whole device pixels", () => {
  it.each(everyScreen)("%d x %d at %d", (w, h, ratio) => {
    const layout: Layout = layoutFor(w, h, ratio);
    for (const t of [LOCK, LOCK + 0.06, 2.2, 2.6, FILM_LENGTH, 4.5, 9]) {
      const { white, red, blade } = frameAt(layout, t);
      expect(red).toHaveLength(0);
      expect(blade).toBeNull();
      for (const value of white.flat(2)) expect(Number.isInteger(value), `${value} at ${t} s`).toBe(true);
      const [dx, dy] = nudgeAt(t, layout.dpr);
      const cell = layout.C * pushAt(t);
      // Every point well inside the quarters of a cell is filled exactly where the file is filled.
      const wrong: string[] = [];
      const within = [0, 1, 2, 3].flatMap((cell) => [0.12, 0.37, 0.63, 0.88].map((share) => cell + share));
      for (const x of within) {
        for (const y of within) {
          // Keep clear of the two 45 degree edges, which rounding moves by a pixel.
          const near = 2.5 / cell;
          if (Math.abs(x - y - 3) < 2 * near || Math.abs(x + y - 3) < 2 * near) continue;
          const device: Point = [layout.cx + dx + (x - 2) * cell, layout.cy + dy + (y - 2) * cell];
          if (filled(white, device) !== filled(logoFile, [x, y])) wrong.push(`${x.toFixed(2)},${y.toFixed(2)}`);
        }
      }
      expect(wrong, `at ${t} s`).toEqual([]);
    }
  });
});

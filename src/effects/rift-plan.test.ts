import { describe, expect, it } from "vitest";
import { BLOCK, COLUMN_LAG, OPENS_FROM, OPENS_TO, blockFor, createRiftPlan, heatBand } from "./rift-plan";

// The rift's plan is a function of its size, its block, and its seed, and its state a function of
// time (`advance`), so every moment can be set and read on its own. The numbers are DESIGN.md's
// (Effects, Pixel Transition): 12 px blocks, a crack from the centre, open at 3.7 to 4.4 s.

const SCREENS = [
  { name: "laptop", width: 1440, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "phone", width: 390, height: 844 },
];
const plan = (width: number, height: number, seed: number, dpr = 1) =>
  createRiftPlan({ width: Math.round(width * dpr), height: Math.round(height * dpr), block: blockFor(dpr), seed });
const rect = new Int32Array(4);

describe("the grid of blocks", () => {
  it("makes the block 12 CSS pixels, a whole number of device pixels", () => {
    expect(BLOCK).toBe(12);
    expect([1, 1.25, 1.5, 2].map(blockFor)).toEqual([12, 15, 18, 24]);
  });

  for (const dpr of [1, 1.25, 1.5, 2]) {
    for (const { name, width, height } of SCREENS) {
      it(`covers the ${name} at ${dpr * 100}% with the centre block centred on the screen`, () => {
        const p = plan(width, height, 7, dpr);
        const [Wd, Hd, bd] = [Math.round(width * dpr), Math.round(height * dpr), blockFor(dpr)];
        expect(p.columns).toBe(2 * p.halfColumns + 1);
        // The centre block is the middle column: its box is centred on the screen to within a pixel.
        expect(p.rect(0, 0, 1, rect)).toBe(true);
        expect(Math.abs(rect[0] + rect[2] / 2 - Wd / 2)).toBeLessThanOrEqual(1);
        expect(Math.abs(rect[1] + rect[3] / 2 - Hd / 2)).toBeLessThanOrEqual(1);
        expect([rect[2], rect[3]]).toEqual([bd, bd]);
        // The outer columns and rows reach the edges of the screen, cut by it if they overhang.
        expect(p.rect(-p.halfColumns, -Infinity, Infinity, rect)).toBe(true);
        expect(rect[0]).toBe(0);
        expect(p.rect(p.halfColumns, -Infinity, Infinity, rect)).toBe(true);
        expect(rect[0] + rect[2]).toBe(Wd);
        expect(p.rect(0, -Infinity, Infinity, rect)).toBe(true);
        expect([rect[1], rect[3]]).toEqual([0, Hd]);
      });
    }
  }

  it("hands back no rectangle for a run of blocks wholly off the screen", () => {
    const p = plan(1440, 900, 3);
    expect(p.rect(p.halfColumns + 1, -Infinity, Infinity, rect)).toBe(false);
    expect(p.rect(0, -Infinity, -p.halfRows, rect)).toBe(false);
  });
});

describe("the crack", () => {
  it("is the same for the same seed, and not for another", () => {
    const a = plan(1440, 900, 11);
    const b = plan(1440, 900, 11);
    const c = plan(1440, 900, 12);
    expect(b.cells).toEqual(a.cells);
    expect(Array.from(b.tOp)).toEqual(Array.from(a.tOp));
    expect(c.cells).not.toEqual(a.cells);
  });

  for (const { name, width, height } of SCREENS) {
    it(`starts at the centre block and runs out toward both edges of the ${name}`, () => {
      let toTheEdge = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const p = plan(width, height, seed);
        const first = p.cells.reduce((a, b) => (b.t < a.t ? b : a));
        expect({ u: first.u, y: first.y, t: first.t }).toEqual({ u: 0, y: 0, t: 0 });
        const trunk = p.cells.filter((cell) => !cell.branch);
        // One block thick where it runs level: every column it has reached holds at least one block of it.
        const reach = (sign: number) => Math.max(...trunk.map((cell) => cell.u * sign));
        for (const sign of [-1, 1]) {
          for (let u = 0; u <= reach(sign); u++) expect(trunk.some((cell) => cell.u === u * sign)).toBe(true);
          // As in the reference: a line that keeps near the middle can run out of segments a little short of an edge.
          expect(reach(sign), `seed ${seed}`).toBeGreaterThanOrEqual(Math.floor(p.halfColumns * 0.6));
          expect(reach(sign)).toBeLessThanOrEqual(p.halfColumns);
        }
        if (reach(-1) === p.halfColumns && reach(1) === p.halfColumns) toTheEdge++;
        // Nothing of the plan is off the screen.
        expect(p.cells.every((cell) => Math.abs(cell.u) <= p.halfColumns)).toBe(true);
        // It takes about a second from the centre to the edge (the plan's `crack`, in ms, within 3%).
        expect(p.crack).toBeGreaterThan(700);
        expect(p.crack).toBeLessThanOrEqual(1250 * 1.03);
      }
      expect(toTheEdge, "loads where it runs to both edges").toBeGreaterThan(0);
    });
  }

  it("is not its own mirror: the two halves differ in small visible ways, for every seed tried", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const p = plan(1440, 900, seed);
      const side = (sign: number) =>
        p.cells
          .filter((cell) => cell.u * sign > 0)
          .map((cell) => `${Math.abs(cell.u)}:${cell.y}:${cell.branch ? 1 : 0}:${Math.round(cell.t)}`)
          .sort()
          .join(",");
      expect(side(-1), `seed ${seed}`).not.toBe(side(1));
    }
  });

  it("opens each column 0.65 s after the crack passed it, give or take 35 ms", () => {
    expect(COLUMN_LAG).toBe(0.65);
    const p = plan(1440, 900, 9);
    for (let i = 0; i < p.columns; i++) {
      const u = i - p.halfColumns;
      const passed = Math.min(...p.cells.filter((cell) => cell.u === u && !cell.branch).map((cell) => cell.t));
      expect(Math.abs(p.tOp[i] - passed - COLUMN_LAG * 1000)).toBeLessThanOrEqual(35 + 1);
    }
  });
});

describe("the opening", () => {
  it("is over between 3.7 and 4.4 s after the first block, whatever the seed", () => {
    expect([OPENS_FROM, OPENS_TO]).toEqual([3.7, 4.4]);
    let earliest = Infinity;
    let latest = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const { total } = plan(1440, 900, seed);
      expect(total).toBeGreaterThanOrEqual(3700);
      expect(total).toBeLessThan(4400);
      earliest = Math.min(earliest, total);
      latest = Math.max(latest, total);
    }
    // And it is not one fixed length: the seeds spread over the range.
    expect(latest - earliest).toBeGreaterThan(500);
  });

  for (const { name, width, height } of SCREENS) {
    it(`holds the whole cover at the start and none of it at the end, on the ${name}`, () => {
      const p = plan(width, height, 21);
      p.advance(0);
      expect(Array.from(p.open).every((open) => open === 0)).toBe(true);
      p.advance(p.total);
      expect(Array.from(p.open).every((open) => open === 1)).toBe(true);
      // Every column's gap spans the whole height: no block of cover is left above or below.
      for (let i = 0; i < p.columns; i++) {
        const u = i - p.halfColumns;
        expect(p.rect(u, -Infinity, p.ylo[i] - p.shU[i], rect), `column ${u} above`).toBe(false);
        expect(p.rect(u, p.yhi[i] + p.shD[i] + 1, Infinity, rect), `column ${u} below`).toBe(false);
      }
    });
  }

  it("never takes a block of the gap back, and the older middle is wider than the ends", () => {
    const p = plan(1440, 900, 5);
    let before = new Int16Array(p.columns).fill(-1);
    let before2 = new Int16Array(p.columns).fill(-1);
    for (let t = 0; t <= p.total; t += 40) {
      p.advance(t);
      for (let i = 0; i < p.columns; i++) {
        expect(p.shU[i]).toBeGreaterThanOrEqual(before[i]);
        expect(p.shD[i]).toBeGreaterThanOrEqual(before2[i]);
      }
      before = Int16Array.from(p.shU);
      before2 = Int16Array.from(p.shD);
    }
    p.advance(p.total * 0.6);
    const mid = p.halfColumns;
    const depth = (i: number) => p.shU[i] + p.shD[i];
    expect(depth(mid)).toBeGreaterThan(depth(1));
    expect(depth(mid)).toBeGreaterThan(depth(p.columns - 2));
  });

  it("breaks the edge of the gap in chunks: neighbouring columns rarely sit at the same depth", () => {
    const p = plan(1440, 900, 5);
    p.advance(p.total * 0.55);
    let differ = 0;
    let pairs = 0;
    for (let i = 1; i < p.columns; i++) {
      if (!p.open[i] || !p.open[i - 1]) continue;
      pairs++;
      if (p.shU[i] !== p.shU[i - 1]) differ++;
    }
    expect(pairs).toBeGreaterThan(20);
    expect(differ / pairs).toBeGreaterThan(0.2);
    expect(differ / pairs).toBeLessThan(0.9);
  });

  it("gives the same state for a moment however it is reached", () => {
    const direct = plan(820, 1180, 4);
    direct.advance(2000);
    const stepped = plan(820, 1180, 4);
    for (let t = 0; t <= 2000; t += 16) stepped.advance(t);
    stepped.advance(2000);
    expect(Array.from(stepped.shU)).toEqual(Array.from(direct.shU));
    expect(Array.from(stepped.shD)).toEqual(Array.from(direct.shD));
    expect(Array.from(stepped.open)).toEqual(Array.from(direct.open));
  });
});

describe("the heat bands of the lip", () => {
  // White nearest the gap, then Red light, then Red, then the cover (DESIGN.md, Effects, Pixel Transition).
  const NONE = 0;
  const WHITE = 1;
  const RED_LIGHT = 2;
  const RED = 3;
  const sweep = (k: number, age = 1000) => {
    const seen = new Set<number>();
    for (let idx = 0; idx < 400; idx++) for (const t of [0, 55, 130, 777]) seen.add(heatBand(k, idx, age, t));
    return seen;
  };

  it("is White at the gap and Red or the cover well away from it", () => {
    expect(sweep(0)).toEqual(new Set([WHITE]));
    for (const band of sweep(9)) expect([NONE, RED, RED_LIGHT]).toContain(band);
    expect(sweep(9).has(WHITE)).toBe(false);
    expect(sweep(13)).toEqual(new Set([NONE]));
  });

  it("reads White, then Red light, then Red, outward", () => {
    const share = (k: number, band: number) => {
      let hits = 0;
      for (let idx = 0; idx < 400; idx++) if (heatBand(k, idx, 1000, 0) === band) hits++;
      return hits / 400;
    };
    expect(share(3, RED_LIGHT)).toBeGreaterThan(0.6);
    expect(share(5.5, RED)).toBeGreaterThan(0.6);
    expect(share(2.5, WHITE) + share(2.5, RED_LIGHT)).toBeGreaterThan(0.95);
  });

  it("burns narrower while a column is young, and a block of it re-rolls about every 110 ms", () => {
    const young = (k: number) => {
      let lit = 0;
      for (let idx = 0; idx < 400; idx++) if (heatBand(k, idx, 0, 0) !== NONE) lit++;
      return lit / 400;
    };
    const old = (k: number) => {
      let lit = 0;
      for (let idx = 0; idx < 400; idx++) if (heatBand(k, idx, 1000, 0) !== NONE) lit++;
      return lit / 400;
    };
    expect(young(3)).toBeLessThan(old(3));
    const changes = Array.from({ length: 400 }, (_, idx) => (heatBand(3, idx, 1000, 0) !== heatBand(3, idx, 1000, 220) ? 1 : 0));
    expect(changes.reduce((a: number, b: number) => a + b, 0)).toBeGreaterThan(0);
  });
});

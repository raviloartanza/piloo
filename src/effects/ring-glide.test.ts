import { describe, expect, it } from "vitest";
import { advanceGlide, startGlide } from "./ring-glide";

const STEP = 905;
const TOTAL = 30;

/** Runs a glide at `fps` until it ends; returns the positions it passed and the seconds it took. */
function run(x: number, v: number, fps: number) {
  const glide = startGlide(x, v, STEP, TOTAL);
  const path = [glide.x];
  let seconds = 0;
  while (advanceGlide(glide, 1 / fps) && seconds < 5) {
    path.push(glide.x);
    seconds += 1 / fps;
  }
  path.push(glide.x);
  return { glide, path, seconds };
}

describe("startGlide", () => {
  it("aims at the slot the release would carry the ring nearest to, so a throw goes on a little further", () => {
    expect(startGlide(1000, 0, STEP, TOTAL).target).toBe(STEP);
    // 1000 + 2000 × 0.22 = 1440 px, which is 1.59 slots.
    expect(startGlide(1000, 2000, STEP, TOTAL).target).toBe(2 * STEP);
    expect(startGlide(1000, -4000, STEP, TOTAL).target).toBe(0);
  });

  it("never aims past the first or the last marker", () => {
    expect(startGlide(100, -1000000, STEP, TOTAL).target).toBe(0);
    expect(startGlide(100, 1000000, STEP, TOTAL).target).toBe((TOTAL - 1) * STEP);
  });
});

describe("advanceGlide", () => {
  it.each([30, 60, 120])("comes to rest exactly on a slot, never between two, at %i frames a second", (fps) => {
    for (const [x, v] of [[1000, 0], [2713, 840], [4000, -1900], [905 * 3 + 400, 120], [0, 30000]] as const) {
      const { glide } = run(x, v, fps);
      expect(glide.x % STEP).toBe(0);
      expect(glide.x).toBe(glide.target);
      expect(glide.v).toBe(0);
    }
  });

  it("comes to rest within about a second and a half", () => {
    expect(run(1000, 0, 60).seconds).toBeLessThan(1.5);
    expect(run(2713, 1500, 60).seconds).toBeLessThan(1.5);
  });

  it("is critically damped: a ring let go at rest never passes the slot it settles on", () => {
    const { glide, path } = run(500, 0, 60);
    expect(Math.max(...path)).toBeLessThanOrEqual(glide.target + 1);
    expect(path.every((x, i) => i === 0 || x >= path[i - 1] - 1e-9)).toBe(true);
  });

  it("reports that it has ended once it has", () => {
    const glide = startGlide(STEP, 0, STEP, TOTAL);
    expect(advanceGlide(glide, 1 / 60)).toBe(false);
    expect(glide.x).toBe(STEP);
  });

  it("takes a hiccup of a frame as at most 50 ms, so a slow frame cannot throw the ring", () => {
    const glide = startGlide(500, 0, STEP, TOTAL);
    advanceGlide(glide, 4);
    expect(glide.x).toBeGreaterThanOrEqual(500);
    expect(glide.x).toBeLessThanOrEqual(glide.target + 1);
  });
});

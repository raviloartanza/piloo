import { describe, expect, it } from "vitest";
import { COMET_SLOTS, createComets, type CometWorld } from "./comets";
import { rng } from "./random";
import { COMET_ANGLE, COMET_DURATION, COMET_GAP, COMET_MAX, COMET_TAIL } from "./settings";

const W = 1440;
const H = 900;

const clock = { time: 0 };

/** A window with 660 particles that sit where they are, and a record of what the comets flagged and when. */
function world(seed = 7) {
  clock.time = 0;
  const random = rng(seed);
  const places = Array.from({ length: 660 }, () => ({ x: random() * W, y: random() * H }));
  const flagged = new Map<number, number>();
  const launches: { i: number; time: number }[] = [];
  const made: CometWorld = {
    count: places.length,
    width: () => W,
    height: () => H,
    place: (i, out) => Object.assign(out, places[i]),
    random: rng(seed + 1),
    flag: (i, slot) => {
      flagged.set(i, slot);
      launches.push({ i, time: clock.time });
    },
    unflag: (i) => void flagged.delete(i),
  };
  return { made, places, flagged, launches };
}

/** Runs `seconds` at 60 frames a second; `each` sees the comets after every frame. */
function run(comets: ReturnType<typeof createComets>, seconds: number, launching: boolean, each?: (time: number) => void) {
  for (let frame = 1; frame <= seconds * 60; frame++) {
    clock.time += 1 / 60;
    comets.update(1 / 60, true, launching);
    each?.(clock.time);
  }
}

/** The comets in flight, from the shader's arrays: head, direction, tail length, fade. */
function flying(comets: ReturnType<typeof createComets>) {
  const found: { x: number; y: number; dx: number; dy: number; length: number }[] = [];
  for (let k = 0; k < COMET_MAX; k++) {
    if (comets.starP[k * 4] > 0) {
      found.push({
        x: comets.star[k * 4],
        y: comets.star[k * 4 + 1],
        dx: comets.star[k * 4 + 2],
        dy: comets.star[k * 4 + 3],
        length: comets.starP[k * 4 + 1],
      });
    }
  }
  return found;
}

describe("shooting stars", () => {
  it("have six slots for three in flight, the rest coming back", () => {
    expect([COMET_SLOTS, COMET_MAX]).toEqual([6, 3]);
  });

  it("start 1 to 3 s after the page is live, and never when it is not", () => {
    const idle = world();
    run(createComets(idle.made), 30, false);
    expect(idle.launches).toEqual([]);

    const live = world();
    const comets = createComets(live.made);
    run(comets, 0.9, true);
    expect(live.launches).toEqual([]);
    run(comets, 2.2, true);
    expect(live.launches).toHaveLength(1);
  });

  it("are born from a floating particle in the right of the window, away from the edges and the top", () => {
    const { made, places, launches } = world();
    run(createComets(made), 120, true);
    expect(launches.length).toBeGreaterThan(10);
    for (const { i } of launches) {
      const { x, y } = places[i];
      expect(x).toBeGreaterThan(W * 0.5);
      expect(x).toBeLessThan(W - 50);
      expect(y).toBeGreaterThan(90);
      expect(y).toBeLessThan(H * 0.72);
    }
  });

  it("are never more than three in flight, and keep 1 to 3 s between launches", () => {
    const { made, launches } = world(11);
    const comets = createComets(made);
    run(comets, 300, true, () => expect(comets.inFlight()).toBeLessThanOrEqual(COMET_MAX));
    expect(launches.length).toBeGreaterThan(30);
    const gaps = launches.slice(1).map(({ time }, n) => time - launches[n].time);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(COMET_GAP[0] - 1 / 60);
    // A launch waits when no particle is free of the others, so only the lower bound is exact.
    expect(gaps.filter((gap) => gap <= COMET_GAP[1] + 1 / 60).length).toBeGreaterThan(gaps.length * 0.6);
  });

  it("head to the lower left, 11 to 21 degrees below horizontal, with tails of 170 to 260 px", () => {
    const comets = createComets(world(3).made);
    const degrees: number[] = [];
    let longest = 0;
    run(comets, 200, true, () => {
      for (const star of flying(comets)) {
        expect(star.dx).toBeLessThan(0);
        expect(star.dy).toBeGreaterThan(0);
        degrees.push((Math.atan2(star.dy, -star.dx) * 180) / Math.PI);
        expect(star.length).toBeLessThanOrEqual(COMET_TAIL[1] + 1e-6);
        longest = Math.max(longest, star.length);
      }
    });
    expect(degrees.length).toBeGreaterThan(100);
    expect(Math.min(...degrees)).toBeGreaterThanOrEqual(COMET_ANGLE[0] - 1e-6);
    expect(Math.max(...degrees)).toBeLessThanOrEqual(COMET_ANGLE[1] + 1e-6);
    expect(longest).toBeGreaterThanOrEqual(COMET_TAIL[0]);
  });

  it("fly for 3.7 to 4.6 s after a glow of 0.75 s of the particle they are born from", () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const { made, launches } = world(seed);
      const comets = createComets(made);
      // Until the first launch, then no more: one comet, from its birth until it is gone.
      while (launches.length === 0) run(comets, 1 / 60, true);
      let life = 0;
      while (comets.inFlight() > 0) {
        comets.update(1 / 60, true, false);
        life += 1 / 60;
      }
      expect(life).toBeGreaterThanOrEqual(0.75 + COMET_DURATION[0] - 0.05);
      expect(life).toBeLessThanOrEqual(0.75 + COMET_DURATION[1] + 0.05);
    }
  });

  it("start from places far enough from each other and from the last ones", () => {
    const { made, places, launches } = world(9);
    run(createComets(made), 200, true);
    const separation = Math.min(Math.max(W * 0.14, 100), 210);
    expect(launches.length).toBeGreaterThan(20);
    for (let a = 0; a < launches.length; a++) {
      for (let b = a + 1; b < launches.length; b++) {
        if (launches[b].time - launches[a].time > 6) break;
        const from = places[launches[a].i];
        const to = places[launches[b].i];
        expect(Math.hypot(from.x - to.x, from.y - to.y)).toBeGreaterThanOrEqual(separation);
      }
    }
  });

  it("hide their particle while they fly and bring it back by fading it in", () => {
    const { made, flagged, launches } = world(5);
    const comets = createComets(made);
    while (launches.length === 0) run(comets, 1 / 60, true);
    expect(flagged.size).toBe(1);
    const [slot] = [...flagged.values()];
    run(comets, 0.4, false);
    expect(comets.swell[slot]).toBeGreaterThan(0);
    expect(comets.visible[slot]).toBe(1);
    run(comets, 0.6, false);
    expect(comets.visible[slot]).toBe(0);
    while (comets.inFlight() > 0) comets.update(1 / 60, true, false);
    expect(comets.visible[slot]).toBe(0);
    run(comets, 0.8, false);
    expect(comets.visible[slot]).toBeGreaterThan(0);
    expect(comets.visible[slot]).toBeLessThan(1);
    run(comets, 1, false);
    expect(comets.visible[slot]).toBe(1);
    expect(flagged.size).toBe(0);
  });

  it("do not fly with motion off: the ones in flight are gone, and no new one is born", () => {
    const { made, flagged, launches } = world(2);
    const comets = createComets(made);
    run(comets, 20, true);
    expect(comets.inFlight()).toBeGreaterThan(0);
    comets.update(1 / 60, false, true);
    expect(comets.inFlight()).toBe(0);
    expect(flying(comets)).toEqual([]);
    expect(flagged.size).toBe(0);
    const started = launches.length;
    for (let frame = 0; frame < 600; frame++) comets.update(1 / 60, false, true);
    expect(launches).toHaveLength(started);
  });

  it("clear at once, for a hidden tab", () => {
    const { made, flagged } = world(4);
    const comets = createComets(made);
    run(comets, 20, true);
    expect(comets.inFlight()).toBeGreaterThan(0);
    comets.clear();
    expect(comets.inFlight()).toBe(0);
    expect(flying(comets)).toEqual([]);
    expect(flagged.size).toBe(0);
    expect([...comets.visible]).toEqual(new Array(COMET_SLOTS).fill(1));
  });

  it("never start behind the cat", () => {
    const { made, places, launches } = world(6);
    // The cat's box: where the hero's right column is, on a laptop.
    const cat = { l: W * 0.5, t: 90, w: W * 0.3, h: H * 0.4 };
    made.behindCat = (x, y) => x > cat.l && x < cat.l + cat.w && y > cat.t && y < cat.t + cat.h;
    const comets = createComets(made);
    run(comets, 240, true);
    expect(launches.length).toBeGreaterThan(10);
    for (const { i } of launches) expect(made.behindCat(places[i].x, places[i].y)).toBe(false);
  });

  it("find no start when the cat covers every place a comet may start from", () => {
    const { made, launches } = world(8);
    made.behindCat = () => true;
    run(createComets(made), 60, true);
    expect(launches).toHaveLength(0);
  });
});

import { describe, expect, it } from "vitest";
import {
  atRest,
  createSpring,
  FULL_HEIGHT,
  FULL_WIDTH,
  HEIGHT_SPRING,
  ENTRANCE_SPRING,
  islandBox,
  LIVE_EXTRA,
  LIVE_HEIGHT,
  looks,
  MINI_HEIGHT,
  SEED,
  settle,
  stepEase,
  stepSpring,
  WIDTH_SPRING,
  windowed,
  type Metrics,
} from "./island-springs";

const FRAME = 1 / 60;
const laptop: Metrics = { touch: false, miniWidth: 272, touchWidth: 0, liveWidth: 330, liveHeight: LIVE_HEIGHT, dpr: 1 };
const phone: Metrics = { touch: true, miniWidth: 0, touchWidth: 374, liveWidth: 0, liveHeight: LIVE_HEIGHT, dpr: 1 };

/** Steps a spring by hand, one 60 Hz frame at a time. */
function run(spring: ReturnType<typeof createSpring>, frames: number) {
  for (let frame = 0; frame < frames; frame++) stepSpring(spring, FRAME);
}

describe("the island's springs", () => {
  it("settles on its target, overshooting by about 3% on the width and more on the height", () => {
    const width = createSpring(WIDTH_SPRING);
    const height = createSpring(HEIGHT_SPRING);
    width.target = height.target = 1;
    let widthPeak = 0;
    let heightPeak = 0;
    for (let frame = 0; frame < 120; frame++) {
      stepSpring(width, FRAME);
      stepSpring(height, FRAME);
      widthPeak = Math.max(widthPeak, width.x);
      heightPeak = Math.max(heightPeak, height.x);
    }
    expect(widthPeak - 1).toBeGreaterThan(0.02);
    expect(widthPeak - 1).toBeLessThan(0.04);
    expect(heightPeak).toBeGreaterThan(widthPeak);
    expect(atRest(width) && atRest(height)).toBe(true);
  });

  it("morphs in about 0.4 to 0.9 s: it reaches its target within 0.3 s and holds still by 0.9 s", () => {
    const width = createSpring(WIDTH_SPRING);
    width.target = 1;
    let reached = 0;
    let frames = 0;
    while (!atRest(width)) {
      stepSpring(width, FRAME);
      frames++;
      if (!reached && width.x >= 1) reached = frames;
    }
    expect(reached * FRAME).toBeLessThan(0.3);
    expect(frames * FRAME).toBeGreaterThan(0.4);
    expect(frames * FRAME).toBeLessThan(0.9);
  });

  it("gives the same curve to a slow frame as to the same time in fast ones", () => {
    const slow = createSpring(WIDTH_SPRING);
    const fast = createSpring(WIDTH_SPRING);
    slow.target = fast.target = 1;
    stepSpring(slow, 0.05);
    for (let step = 0; step < 12; step++) stepSpring(fast, 0.05 / 12);
    expect(slow.x).toBeCloseTo(fast.x, 6);
    expect(slow.v).toBeCloseTo(fast.v, 6);
  });

  it("continues from its velocity when the pointer leaves in the middle of the opening: no jump", () => {
    const width = createSpring(WIDTH_SPRING);
    width.target = 1;
    run(width, 8);
    const { x, v } = width;
    expect(v).toBeGreaterThan(0);
    expect(x).toBeGreaterThan(0.1);
    expect(x).toBeLessThan(0.9);

    // The reversal changes the target and nothing else: position and velocity are what they were.
    width.target = 0;
    expect(width.x).toBe(x);
    expect(width.v).toBe(v);

    // The next frame moves on from there: still forward by the velocity, then turning.
    stepSpring(width, FRAME);
    expect(Math.abs(width.x - x)).toBeLessThanOrEqual(Math.abs(v) * FRAME * 1.05);
    expect(width.x).toBeGreaterThanOrEqual(x);

    // It has turned and is on its way back, from beyond where it was, never from a restart at 0.
    let peak = width.x;
    let last = width.x;
    let fastest = Math.abs(v);
    let biggestStep = 0;
    for (let frame = 0; frame < 30; frame++) {
      stepSpring(width, FRAME);
      peak = Math.max(peak, width.x);
      fastest = Math.max(fastest, Math.abs(width.v));
      biggestStep = Math.max(biggestStep, Math.abs(width.x - last));
      last = width.x;
    }
    expect(peak).toBeGreaterThan(x);
    expect(width.x).toBeLessThan(peak);
    // No frame moves further than the speed the spring has: a jump would be a restart.
    expect(biggestStep).toBeLessThanOrEqual(fastest * FRAME * 1.05);
  });

  it("continues from its velocity in the other direction too, when the island is shutting", () => {
    const height = createSpring(HEIGHT_SPRING, 1);
    height.target = 0;
    run(height, 6);
    const { x, v } = height;
    expect(v).toBeLessThan(0);
    height.target = 1;
    expect(height.x).toBe(x);
    expect(height.v).toBe(v);
    stepSpring(height, FRAME);
    expect(height.x).toBeLessThanOrEqual(x);
    expect(Math.abs(height.x - x)).toBeLessThanOrEqual(Math.abs(v) * FRAME * 1.05);
  });

  it("is idle once it has settled, and puts itself on its target at once on request", () => {
    const width = createSpring(WIDTH_SPRING);
    expect(atRest(width)).toBe(true);
    width.target = 1;
    expect(atRest(width)).toBe(false);
    run(width, 3);
    settle(width);
    expect(width).toMatchObject({ x: 1, v: 0 });
    expect(atRest(width)).toBe(true);
  });
});

describe("with motion off", () => {
  it("eases to the target in about 0.12 s, with no overshoot and no velocity", () => {
    const width = createSpring(WIDTH_SPRING);
    width.target = 1;
    let peak = 0;
    for (let frame = 0; frame < 7; frame++) {
      stepEase(width, FRAME);
      peak = Math.max(peak, width.x);
      expect(width.v).toBe(0);
    }
    expect(peak).toBeLessThanOrEqual(1);
    expect(width.x).toBeGreaterThan(0.95);
  });
});

describe("the island's size at rest", () => {
  it("is the mini island on a laptop: its measured width, 44 px tall, 12 px from the top", () => {
    expect(islandBox({ width: 0, height: 0 }, laptop)).toEqual({ width: 272, height: MINI_HEIGHT, top: 12 });
  });

  it("is the full island on a laptop once opened: 640 × 56 px", () => {
    expect(islandBox({ width: 1, height: 1 }, laptop)).toEqual({ width: FULL_WIDTH, height: FULL_HEIGHT, top: 12 });
  });

  it("is always full on a touch layout, 8 px from the top, whatever the springs say", () => {
    expect(islandBox({ width: 0, height: 0 }, phone)).toEqual({ width: 374, height: 56, top: 8 });
    expect(islandBox({ width: 1, height: 1 }, phone)).toEqual({ width: 374, height: 56, top: 8 });
  });

  it("is a whole, even number of device pixels at 125%, 150%, and 200%", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      for (const [open, close] of [
        [0, 0],
        [0.37, 0.62],
        [1, 1],
      ]) {
        const box = islandBox({ width: open, height: close }, { ...laptop, miniWidth: 271.3, dpr });
        for (const edge of [box.width, box.height]) {
          const device = edge * dpr;
          expect(Math.abs(device - Math.round(device)), `${dpr}: ${edge}`).toBeLessThan(1e-9);
          expect(Math.round(device) % 2, `${dpr}: ${edge}`).toBe(0);
        }
        const top = box.top * dpr;
        expect(Math.abs(top - Math.round(top))).toBeLessThan(1e-9);
      }
    }
  });
});

describe("the parts of the island", () => {
  it("shows the mini label, the clock, and the logo at rest on a laptop, and hides the rest", () => {
    const rest = looks({ width: 0 }, false, 90);
    expect(rest.mini.opacity).toBe(1);
    expect(rest.clock).toEqual({ opacity: 1, x: -0, y: 0 });
    expect(rest.wordmark.opacity).toBe(0);
    expect(rest.stage.opacity).toBe(0);
    expect(rest.tools.opacity).toBe(0);
  });

  it("shows the wordmark, the navigation, and the switch once open, and the clock moves left of the switch", () => {
    const open = looks({ width: 1 }, false, 90);
    expect(open.mini.opacity).toBe(0);
    expect(open.wordmark.opacity).toBe(1);
    expect(open.stage.opacity).toBe(1);
    expect(open.tools.opacity).toBe(1);
    expect(open.clock.x).toBe(-90);
    expect(open.clock.opacity).toBe(1);
  });

  it("brings the parts in windows of the opening, the wordmark first, the switch and the navigation last", () => {
    const at = (open: number) => looks({ width: open }, false, 90);
    expect(at(0.3).wordmark.opacity).toBeGreaterThan(0);
    expect(at(0.3).stage.opacity).toBe(0);
    expect(at(0.5).tools.opacity).toBe(0);
    expect(at(0.78).tools.opacity).toBeGreaterThan(0);
    expect(at(0.78).stage.opacity).toBe(0);
    // And in reverse on the way back: the same windows, read downward.
    expect(at(0.9).stage.opacity).toBeGreaterThan(0);
    expect(at(0.7).tools.opacity).toBe(0);
  });

  it("holds every part still and whole on a touch layout, the live line apart", () => {
    for (const open of [0, 0.5, 1]) {
      const { live, ...touch } = looks({ width: open }, true, 90);
      for (const look of Object.values(touch)) expect(look).toEqual({ opacity: 1, x: 0, y: 0 });
      expect(live.opacity).toBe(0);
    }
  });

  it("windows from 0 to 1 and stays inside it", () => {
    expect(windowed(-1, 0, 1)).toBe(0);
    expect(windowed(2, 0.2, 0.8)).toBe(1);
    expect(windowed(0.5, 0.2, 0.8)).toBeCloseTo(0.5, 10);
  });
});

describe("the entrance", () => {
  const FRAME_STEP = 1 / 60;

  it("has the spring of DESIGN.md: stiffness 200, damping 19, a damping ratio of 0.67", () => {
    const { stiffness, damping } = ENTRANCE_SPRING;
    expect(damping / (2 * Math.sqrt(stiffness))).toBeCloseTo(0.67, 2);
  });

  it("grows the island out of the seed cell, centred on where it will rest", () => {
    expect(islandBox({ entrance: 0, entranceHeight: 0 }, laptop)).toEqual({ width: SEED, height: SEED, top: 12 + (MINI_HEIGHT - SEED) / 2 });
    expect(islandBox({ entrance: 0, entranceHeight: 0 }, phone)).toEqual({ width: SEED, height: SEED, top: 8 + (56 - SEED) / 2 });
    expect(islandBox({ entrance: 1, entranceHeight: 1 }, laptop)).toEqual({ width: 272, height: MINI_HEIGHT, top: 12 });
    // The centre does not move while it grows.
    for (const entrance of [0, 0.3, 0.8, 1]) {
      const box = islandBox({ entrance, entranceHeight: entrance }, laptop);
      expect(box.top + box.height / 2).toBeCloseTo(12 + MINI_HEIGHT / 2, 5);
    }
  });

  it("keeps the seed on whole, even device pixels at 125%, 150%, and 200%", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      const box = islandBox({ entrance: 0, entranceHeight: 0 }, { ...laptop, dpr });
      for (const edge of [box.width, box.height]) {
        const device = edge * dpr;
        expect(Math.abs(device - Math.round(device)), `${dpr}`).toBeLessThan(1e-9);
        expect(Math.round(device) % 2, `${dpr}`).toBe(0);
      }
    }
  });

  it("is at rest well inside the droplet's 1.75 s once the island takes over at 0.70 s", () => {
    const entrance = createSpring(ENTRANCE_SPRING);
    entrance.target = 1;
    let frames = 0;
    while (!atRest(entrance)) {
      stepSpring(entrance, FRAME_STEP);
      frames++;
    }
    expect(0.7 + frames * FRAME_STEP).toBeLessThan(1.75);
  });

  it("shows the contents only once the island has grown most of the way out of its seed", () => {
    expect(looks({ entrance: 0.5 }, false, 90).brand.opacity).toBe(0);
    expect(looks({ entrance: 0.5 }, false, 90).mini.opacity).toBe(0);
    expect(looks({ entrance: 0.85 }, false, 90).brand.opacity).toBeGreaterThan(0);
    expect(looks({ entrance: 0.85 }, false, 90).brand.opacity).toBeLessThan(1);
    expect(looks({ entrance: 1 }, false, 90).brand.opacity).toBe(1);
    expect(looks({ entrance: 0.5 }, true, 90).clock.opacity).toBe(0);
    expect(looks({ entrance: 1 }, true, 90).clock.opacity).toBe(1);
  });
});

describe("a live activity", () => {
  it("takes the place of the mini label and the clock on a laptop, in windows of its spring", () => {
    const rest = looks({ live: 0 }, false, 90);
    expect(rest.live.opacity).toBe(0);
    expect(rest.mini.opacity).toBe(1);
    const shown = looks({ live: 1 }, false, 90);
    expect(shown.live).toEqual({ opacity: 1, x: 0, y: 0 });
    expect(shown.mini.opacity).toBe(0);
    expect(shown.clock.opacity).toBe(0);
    // The old line goes first, the new one comes a little later.
    expect(looks({ live: 0.25 }, false, 90).mini.opacity).toBeLessThan(1);
    expect(looks({ live: 0.25 }, false, 90).live.opacity).toBe(0);
    expect(looks({ live: 0.55 }, false, 90).live.opacity).toBeGreaterThan(0);
  });

  it("is not shown over the open island, which has the navigation in its place", () => {
    expect(looks({ width: 1, live: 1 }, false, 90).live.opacity).toBe(0);
  });

  it("reshapes the island on a laptop to its text's width and 48 px, still centred", () => {
    const box = islandBox({ live: 1, liveHeight: 1 }, laptop);
    expect(box).toEqual({ width: 330, height: LIVE_HEIGHT, top: 12 });
    // Half way, between the mini island and the activity: 301 px, taken to an even 302.
    expect(islandBox({ live: 0.5, liveHeight: 0.5 }, laptop).width).toBe(302);
  });

  it("extends the full island downward by a 28 px line on touch, and retracts", () => {
    expect(islandBox({ liveHeight: 1 }, phone)).toEqual({ width: 374, height: 56 + LIVE_EXTRA, top: 8 });
    expect(islandBox({ liveHeight: 0 }, phone)).toEqual({ width: 374, height: 56, top: 8 });
    expect(looks({ live: 1 }, true, 90).live).toEqual({ opacity: 1, x: 0, y: 0 });
  });

  it("is the mini island's own size, with the line shown in it, when motion is off", () => {
    const motionOff: Metrics = { ...laptop, liveWidth: laptop.miniWidth, liveHeight: MINI_HEIGHT };
    expect(islandBox({ live: 1, liveHeight: 1 }, motionOff)).toEqual({ width: 272, height: MINI_HEIGHT, top: 12 });
  });

  it("is a whole, even number of device pixels at 125%, 150%, and 200%", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      const box = islandBox({ live: 0.43, liveHeight: 0.61 }, { ...laptop, liveWidth: 331.7, dpr });
      for (const edge of [box.width, box.height]) {
        const device = edge * dpr;
        expect(Math.abs(device - Math.round(device)), `${dpr}`).toBeLessThan(1e-9);
        expect(Math.round(device) % 2, `${dpr}`).toBe(0);
      }
    }
  });
});

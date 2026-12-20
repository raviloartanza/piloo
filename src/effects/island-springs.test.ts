import { describe, expect, it } from "vitest";
import {
  atRest,
  createSpring,
  FULL_HEIGHT,
  FULL_WIDTH,
  HEIGHT_SPRING,
  ENTRANCE_SPRING,
  islandBox,
  isFull,
  looks,
  MINI_HEIGHT,
  navShift,
  NOT_OPEN,
  SEED,
  settle,
  showsLive,
  stateOf,
  stepEase,
  stepSpring,
  targetsOf,
  waitsToShow,
  WIDTH_SPRING,
  windowed,
  type Interaction,
  type Metrics,
} from "./island-springs";

const FRAME = 1 / 60;
const laptop: Metrics = { laptop: true, miniWidth: 272, fullWidth: 640, liveWidth: 330, dpr: 1 };
const tablet: Metrics = { laptop: false, miniWidth: 272, fullWidth: 640, liveWidth: 330, dpr: 1 };
const phone: Metrics = { laptop: false, miniWidth: 272, fullWidth: 374, liveWidth: 330, dpr: 1 };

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

  it("is the mini island on a tablet too, 8 px from the top, and 640 × 56 px once opened", () => {
    expect(islandBox({ width: 0, height: 0 }, tablet)).toEqual({ width: 272, height: MINI_HEIGHT, top: 8 });
    expect(islandBox({ width: 1, height: 1 }, tablet)).toEqual({ width: 640, height: FULL_HEIGHT, top: 8 });
  });

  it("is the mini island on a phone, as on a laptop but 8 px from the top, and the window's width less 16 px once opened", () => {
    expect(islandBox({ width: 0, height: 0 }, phone)).toEqual({ width: 272, height: MINI_HEIGHT, top: 8 });
    expect(islandBox({ width: 1, height: 1 }, phone)).toEqual({ width: 374, height: FULL_HEIGHT, top: 8 });
    // In between it is a blend of the two, on whole, even device pixels.
    expect(islandBox({ width: 0.5, height: 0.5 }, phone).width).toBe(324);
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
  it("shows the mini label, the clock, and the logo at rest, and hides the rest", () => {
    for (const keepsClock of [true, false]) {
      const rest = looks({ width: 0 }, keepsClock, 90);
      expect(rest.mini.opacity).toBe(1);
      expect(rest.clock).toMatchObject({ opacity: 1, y: 0 });
      expect(Math.abs(rest.clock.x)).toBe(0);
      expect(rest.wordmark.opacity).toBe(0);
      expect(rest.stage.opacity).toBe(0);
      expect(rest.tools.opacity).toBe(0);
    }
  });

  it("shows the wordmark, the navigation, and the switch once open, and the clock moves left of the switch where the full island keeps it", () => {
    const open = looks({ width: 1 }, true, 90);
    expect(open.mini.opacity).toBe(0);
    expect(open.wordmark.opacity).toBe(1);
    expect(open.stage.opacity).toBe(1);
    expect(open.tools.opacity).toBe(1);
    expect(open.clock.x).toBe(-90);
    expect(open.clock.opacity).toBe(1);
  });

  it("brings the parts in windows of the opening, the wordmark first, the switch and the navigation last", () => {
    const at = (open: number) => looks({ width: open }, true, 90);
    expect(at(0.3).wordmark.opacity).toBeGreaterThan(0);
    expect(at(0.3).stage.opacity).toBe(0);
    expect(at(0.5).tools.opacity).toBe(0);
    expect(at(0.78).tools.opacity).toBeGreaterThan(0);
    expect(at(0.78).stage.opacity).toBe(0);
    // And in reverse on the way back: the same windows, read downward.
    expect(at(0.9).stage.opacity).toBeGreaterThan(0);
    expect(at(0.7).tools.opacity).toBe(0);
  });

  it("takes the clock away as the island opens where the full island has no room for it, and leaves it in place while it goes", () => {
    const open = looks({ width: 1 }, false, 90);
    expect(open.mini.opacity).toBe(0);
    expect(open.wordmark.opacity).toBe(1);
    expect(open.stage.opacity).toBe(1);
    expect(open.tools.opacity).toBe(1);
    expect(open.clock).toEqual({ opacity: 0, x: 0, y: 0 });
    const going = looks({ width: 0.15 }, false, 90).clock;
    expect(going.x).toBe(0);
    expect(going.opacity).toBeGreaterThan(0);
    expect(going.opacity).toBeLessThan(1);
  });

  it("windows from 0 to 1 and stays inside it", () => {
    expect(windowed(-1, 0, 1)).toBe(0);
    expect(windowed(2, 0.2, 0.8)).toBe(1);
    expect(windowed(0.5, 0.2, 0.8)).toBeCloseTo(0.5, 10);
  });
});

describe("what opens the island", () => {
  const by = (what: keyof Interaction): Interaction => ({ ...NOT_OPEN, [what]: true });

  it("rests as the mini island, whatever the window", () => {
    expect(stateOf(false, NOT_OPEN)).toBe("mini");
    expect(isFull(NOT_OPEN)).toBe(false);
  });

  it("opens by the pointer, by keyboard focus, or by a tap, whichever the visitor used", () => {
    for (const what of ["hovered", "focused", "opened"] as const) {
      expect(isFull(by(what)), what).toBe(true);
      expect(stateOf(false, by(what)), what).toBe("full");
    }
  });

  it("shows a live activity in place of the mini island, never over the open island", () => {
    expect(stateOf(true, NOT_OPEN)).toBe("live");
    for (const what of ["hovered", "focused", "opened"] as const) expect(stateOf(true, by(what)), what).toBe("full");
    expect(showsLive(false, NOT_OPEN)).toBe(false);
  });

  it("makes an activity that arrives over the open island wait, and shows one that arrives over the mini island at once", () => {
    for (const what of ["hovered", "focused", "opened"] as const) expect(waitsToShow(by(what)), what).toBe(true);
    expect(waitsToShow(NOT_OPEN)).toBe(false);
  });

  it("aims the springs: the opening and the activity, the activity taking the place of the mini island", () => {
    expect(targetsOf(false, NOT_OPEN)).toEqual({ open: 0, live: 0 });
    expect(targetsOf(false, by("opened"))).toEqual({ open: 1, live: 0 });
    // The switch shuts the island and an activity is raised in the same moment: it goes straight to the activity's shape.
    expect(targetsOf(true, NOT_OPEN)).toEqual({ open: 0, live: 1 });
    expect(targetsOf(true, by("opened"))).toEqual({ open: 1, live: 0 });
  });
});

describe("the navigation's place", () => {
  it("is the centre of the free space between the left group and the right group, as an offset from the island's centre", () => {
    // 636 px inside: the logo group ends at 66, the clock group begins at 484, so the free space is centred at 275: 43 px left of 318.
    expect(navShift(66, 484, 636)).toBe(-43);
    // Equal groups leave it at the island's own centre.
    expect(navShift(100, 536, 636)).toBe(0);
    // A wider right group pushes it left, away from the heavier side.
    expect(navShift(66, 400, 636)).toBeLessThan(navShift(66, 484, 636));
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
    expect(islandBox({ entrance: 0, entranceHeight: 0 }, tablet)).toEqual({ width: SEED, height: SEED, top: 8 + (MINI_HEIGHT - SEED) / 2 });
    expect(islandBox({ entrance: 0, entranceHeight: 0 }, phone)).toEqual({ width: SEED, height: SEED, top: 8 + (MINI_HEIGHT - SEED) / 2 });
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
    expect(looks({ entrance: 0.5 }, true, 90).brand.opacity).toBe(0);
    expect(looks({ entrance: 0.5 }, true, 90).mini.opacity).toBe(0);
    expect(looks({ entrance: 0.85 }, true, 90).brand.opacity).toBeGreaterThan(0);
    expect(looks({ entrance: 0.85 }, true, 90).brand.opacity).toBeLessThan(1);
    expect(looks({ entrance: 1 }, true, 90).brand.opacity).toBe(1);
    expect(looks({ entrance: 0.5 }, false, 90).clock.opacity).toBe(0);
    expect(looks({ entrance: 1 }, false, 90).clock.opacity).toBe(1);
  });
});

describe("a live activity", () => {
  it("takes the place of the mini label and the clock, in windows of its spring", () => {
    for (const keepsClock of [true, false]) {
      const rest = looks({ live: 0 }, keepsClock, 90);
      expect(rest.live.opacity).toBe(0);
      expect(rest.mini.opacity).toBe(1);
      const shown = looks({ live: 1 }, keepsClock, 90);
      expect(shown.live).toEqual({ opacity: 1, x: 0, y: 0 });
      expect(shown.mini.opacity).toBe(0);
      expect(shown.clock.opacity).toBe(0);
      // The old line goes first, the new one comes a little later.
      expect(looks({ live: 0.25 }, keepsClock, 90).mini.opacity).toBeLessThan(1);
      expect(looks({ live: 0.25 }, keepsClock, 90).live.opacity).toBe(0);
      expect(looks({ live: 0.55 }, keepsClock, 90).live.opacity).toBeGreaterThan(0);
    }
  });

  it("is not shown over the open island, which has the navigation in its place", () => {
    expect(looks({ width: 1, live: 1 }, true, 90).live.opacity).toBe(0);
    expect(looks({ width: 1, live: 1 }, false, 90).live.opacity).toBe(0);
  });

  it("reshapes the island on a laptop to its text's width and no other height than at rest, still centred", () => {
    const box = islandBox({ live: 1 }, laptop);
    expect(box).toEqual({ width: 330, height: MINI_HEIGHT, top: 12 });
    // Half way, between the mini island and the activity: 301 px, taken to an even 302.
    expect(islandBox({ live: 0.5 }, laptop).width).toBe(302);
  });

  it("reshapes a tablet's and a phone's mini island the same way, 8 px from the top", () => {
    expect(islandBox({ live: 1 }, tablet)).toEqual({ width: 330, height: MINI_HEIGHT, top: 8 });
    expect(islandBox({ live: 1 }, phone)).toEqual({ width: 330, height: MINI_HEIGHT, top: 8 });
  });

  it("changes only the length, never the height: the island is as tall at every frame of the activity's spring as at rest", () => {
    const spring = createSpring(WIDTH_SPRING);
    for (const shape of [laptop, tablet, phone]) {
      // An activity whose text is shorter than the mini island, as a host is.
      const metrics: Metrics = { ...shape, liveWidth: 190 };
      const seen = new Set<number>();
      const tops = new Set<number>();
      const widths: number[] = [];
      // To the activity and back, frame by frame.
      for (const target of [1, 0]) {
        spring.target = target;
        for (let frame = 0; frame < 90; frame++) {
          stepSpring(spring, FRAME);
          const box = islandBox({ live: spring.x }, metrics);
          seen.add(box.height);
          tops.add(box.top);
          widths.push(box.width);
        }
      }
      expect([...seen], `${metrics.laptop ? "laptop" : "touch"} heights`).toEqual([MINI_HEIGHT]);
      expect(tops.size, "the top").toBe(1);
      expect(Math.min(...widths)).toBeLessThan(metrics.miniWidth - 40);
    }
  });

  it("takes an open island to the activity's own width, not to the opened width plus the activity, and its height is the island's own", () => {
    expect(islandBox({ width: 1, height: 0, live: 1 }, phone)).toEqual({ width: 330, height: MINI_HEIGHT, top: 8 });
    // Part-way through a shut that an activity takes over, the width is between the two shapes and the height is the shutting island's.
    const between = islandBox({ width: 0.5, height: 0.5, live: 0.5 }, phone);
    expect(between.width).toBeGreaterThan(272);
    expect(between.width).toBeLessThan(374);
    expect(between.height).toBe(islandBox({ width: 0.5, height: 0.5 }, phone).height);
  });

  it("is the island's resting size, with the line shown in it, when motion is off", () => {
    for (const metrics of [laptop, tablet, phone]) {
      const off: Metrics = { ...metrics, liveWidth: metrics.miniWidth };
      expect(islandBox({ live: 1 }, off)).toEqual({ width: 272, height: MINI_HEIGHT, top: metrics.laptop ? 12 : 8 });
    }
  });

  it("is a whole, even number of device pixels at 125%, 150%, and 200%", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      for (const [at, metrics] of [laptop, tablet, phone].entries()) {
        const box = islandBox({ live: 0.43 }, { ...metrics, liveWidth: 331.7, dpr });
        for (const edge of [box.width, box.height]) {
          const device = edge * dpr;
          expect(Math.abs(device - Math.round(device)), `${at} ${dpr}`).toBeLessThan(1e-9);
          expect(Math.round(device) % 2, `${at} ${dpr}`).toBe(0);
        }
      }
    }
  });
});

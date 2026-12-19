import { describe, expect, it, vi } from "vitest";
import { buildDropTimeline, DROP_T, dropShape, ringAt } from "./island-drop";

const GROUND = 39;
const CENTRE = 34;

describe("the droplet's schedule (DESIGN.md, Effects, Dynamic Island)", () => {
  it("falls 0.30 s, hits at 0.58 s, squashes flat for 0.07 s, hands over at 0.70 s, and is done by 1.75 s", () => {
    expect(DROP_T).toEqual({ fall: 0.3, hit: 0.58, flat: 0.07, swell: 0.7, end: 1.75 });
  });

  it("is one timeline of 1.75 s whose frames are a function of its time", () => {
    const frame = vi.fn();
    const timeline = buildDropTimeline(frame, {});
    timeline.pause();
    expect(timeline.duration()).toBe(1.75);
    timeline.seek(0.5, false);
    expect(frame).toHaveBeenLastCalledWith(expect.closeTo(0.5, 6));
    // The same time drawn again is the same frame, whatever came before.
    timeline.seek(1.2, false);
    timeline.seek(0.5, false);
    expect(frame).toHaveBeenLastCalledWith(expect.closeTo(0.5, 6));
    timeline.kill();
  });

  it("hands over to the island once, at 0.70 s, and ends at 1.75 s", () => {
    const onSwell = vi.fn();
    const onEnd = vi.fn();
    const timeline = buildDropTimeline(() => {}, { onSwell, onEnd });
    timeline.pause();
    timeline.seek(0.69, false);
    expect(onSwell).not.toHaveBeenCalled();
    timeline.seek(0.7, false);
    expect(onSwell).toHaveBeenCalledTimes(1);
    timeline.seek(1.0, false);
    timeline.seek(0.2, false);
    timeline.seek(0.9, false);
    expect(onSwell).toHaveBeenCalledTimes(1);
    expect(onEnd).not.toHaveBeenCalled();
    timeline.seek(1.75, false);
    expect(onEnd).toHaveBeenCalledTimes(1);
    timeline.kill();
  });
});

describe("the droplet's shape", () => {
  it("hangs from the top edge at first, a small bulb whose tip stays at the edge", () => {
    const start = dropShape(0, GROUND, CENTRE)!;
    expect(start.cy - start.h / 2).toBeLessThanOrEqual(0);
    expect(start.tear).toBe(1);
    const swollen = dropShape(0.29, GROUND, CENTRE)!;
    expect(swollen.h).toBeGreaterThan(start.h * 2);
    expect(swollen.cy - swollen.h / 2).toBeLessThanOrEqual(0.5);
  });

  it("falls and stretches with its speed, the bottom reaching the ground at the hit", () => {
    const early = dropShape(DROP_T.fall + 0.05, GROUND, CENTRE)!;
    const late = dropShape(DROP_T.hit - 0.01, GROUND, CENTRE)!;
    expect(late.cy).toBeGreaterThan(early.cy);
    expect(late.h).toBeGreaterThan(early.h);
    expect(late.w).toBeLessThan(early.w);
    expect(late.cy + late.h / 2).toBeGreaterThan(GROUND - 5);
    expect(late.cy + late.h / 2).toBeLessThan(GROUND + 1);
  });

  it("squashes flat on the hit, wider than it is tall, standing on the ground", () => {
    const hit = dropShape(DROP_T.hit + 1e-6, GROUND, CENTRE)!;
    // 25 ms into the squash, before the blob starts to square up (0.61 s).
    const flat = dropShape(DROP_T.hit + 0.025, GROUND, CENTRE)!;
    expect(hit.h).toBeGreaterThan(flat.h);
    expect(flat.w).toBeGreaterThan(flat.h * 2);
    expect(flat.u).toBe(0);
    expect(flat.cy + flat.h / 2).toBeCloseTo(GROUND, 3);
  });

  it("rebounds, a damped wobble about a round blob, and squares up into the 18 px seed cell at 0.70 s", () => {
    const widths = [0.62, 0.66].map((t) => dropShape(t, GROUND, CENTRE)!.w);
    expect(Math.abs(widths[0] - 13)).toBeGreaterThan(Math.abs(widths[1] - 13) * 0.5);
    const seed = dropShape(DROP_T.swell - 1e-6, GROUND, CENTRE)!;
    expect(seed.u).toBeCloseTo(1, 3);
    expect(seed.w).toBeCloseTo(18, 1);
    expect(seed.h).toBeCloseTo(18, 1);
    expect(seed.cy).toBeCloseTo(CENTRE, 1);
  });

  it("is gone once the island has taken over, and before time starts", () => {
    expect(dropShape(DROP_T.swell, GROUND, CENTRE)).toBeNull();
    expect(dropShape(1.2, GROUND, CENTRE)).toBeNull();
    expect(dropShape(-0.1, GROUND, CENTRE)).toBeNull();
  });
});

describe("the droplet's rings", () => {
  it("are out 0.95 s and 0.80 s after the hit, the second starting 0.13 s late, and none before or after", () => {
    expect(ringAt(0, -0.1)).toBeNull();
    expect(ringAt(0, 0.95)).toBeNull();
    expect(ringAt(1, 0.1)).toBeNull();
    expect(ringAt(1, 0.13 + 0.8)).toBeNull();
    expect(ringAt(0, 0.001)).not.toBeNull();
    expect(ringAt(1, 0.14)).not.toBeNull();
  });

  it("both grow on power2.out, as the reference draws them, from 4 px to 100 px and to 64 px", () => {
    // GSAP's power2.out is 1 - (1 - f)^3: a quarter of the way is 57.8125 % of the distance, half is 87.5 %.
    expect(ringAt(0, 0.95 * 0.5)!.radius).toBeCloseTo(4 + (100 - 4) * 0.875, 6);
    expect(ringAt(1, 0.13 + 0.8 * 0.5)!.radius).toBeCloseTo(4 + (64 - 4) * 0.875, 6);
    expect(ringAt(1, 0.13 + 0.8 * 0.25)!.radius).toBeCloseTo(4 + (64 - 4) * 0.578125, 6);
  });
});

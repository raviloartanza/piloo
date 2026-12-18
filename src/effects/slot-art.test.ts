import { describe, expect, it } from "vitest";
import { FRONT_RATE, OTHER_RATE, startClock, takeDraws, tickClock } from "./slot-art";

const shown = { front: false, visible: true, held: false };

/** The frames of one second at `fps` on which a card's digits are drawn. */
function drawsIn(seconds: number, fps: number, state: Partial<typeof shown>, clock = startClock(0, 1)) {
  const frames: number[] = [];
  const frame = 1 / fps;
  for (let i = 0; i < Math.round(seconds * fps); i++) {
    if (tickClock(clock, frame, { ...shown, ...state })) frames.push(i);
  }
  return frames;
}

describe("the living digits' clock", () => {
  it("redraws 16 times a second at the front and 12 elsewhere", () => {
    expect(FRONT_RATE).toBe(16);
    expect(OTHER_RATE).toBe(12);
    expect(drawsIn(1, 120, { front: true }).length).toBeGreaterThanOrEqual(15);
    expect(drawsIn(1, 120, { front: true }).length).toBeLessThanOrEqual(17);
    expect(drawsIn(1, 120, { front: false }).length).toBeGreaterThanOrEqual(11);
    expect(drawsIn(1, 120, { front: false }).length).toBeLessThanOrEqual(13);
    expect(drawsIn(1, 60, { front: false }).length).toBe(12);
  });

  it("never redraws faster than the screen refreshes", () => {
    expect(drawsIn(1, 10, { front: true }).length).toBeLessThanOrEqual(10);
  });

  it("draws nothing while the card is off screen", () => {
    expect(drawsIn(2, 60, { visible: false, front: true })).toEqual([]);
  });

  it("draws nothing while the ring holds the card back", () => {
    expect(drawsIn(2, 60, { held: true })).toEqual([]);
  });

  it("resumes within one period when the card comes back on screen, without a burst of draws", () => {
    const clock = startClock(0, 1);
    for (let i = 0; i < 300; i++) tickClock(clock, 1 / 60, { ...shown, visible: false });
    const frames = drawsIn(1, 60, {}, clock);
    expect(frames[0]).toBeLessThan(6);
    expect(frames.length).toBe(12);
  });

  it("starts the ten cards' clocks apart, so their draws never land in one frame", () => {
    const clocks = Array.from({ length: 10 }, (_, index) => startClock(index, 10));
    const perFrame: number[] = [];
    for (let i = 0; i < 60; i++) {
      perFrame.push(clocks.filter((clock) => tickClock(clock, 1 / 60, shown)).length);
    }
    expect(Math.max(...perFrame)).toBeLessThanOrEqual(3);
    expect(perFrame.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(115);
  });
});

describe("the draws of one frame", () => {
  const wanted = [true, false, true, true, true, false, true];

  it("takes every card that wants a draw while they are within the budget", () => {
    expect(takeDraws(wanted, 8, 0)).toEqual([0, 2, 3, 4, 6]);
    expect(takeDraws([false, false], 2, 0)).toEqual([]);
  });

  it("takes no more than the budget, so a frame never carries the draws of every card at once", () => {
    expect(takeDraws(wanted, 2, 0)).toEqual([0, 2]);
    expect(takeDraws(wanted, 1, 0)).toEqual([0]);
  });

  it("starts at the card after the last one drawn, wrapping round, so none waits for ever", () => {
    expect(takeDraws(wanted, 2, 3)).toEqual([3, 4]);
    expect(takeDraws(wanted, 2, 5)).toEqual([6, 0]);
  });
});

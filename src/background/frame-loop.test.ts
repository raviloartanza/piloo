import { describe, expect, it } from "vitest";
import { createFrameLoop, MAX_STEP } from "./frame-loop";

/** A clock that runs frames by hand: `tick` runs the one frame waiting, if any. */
function harness() {
  const state = { hidden: false, now: 0, next: 1, waiting: new Map<number, (time: number) => void>() };
  const draws: number[] = [];
  const loop = createFrameLoop((seconds) => draws.push(seconds), {
    request: (callback) => {
      const handle = state.next++;
      state.waiting.set(handle, callback);
      return handle;
    },
    cancel: (handle) => void state.waiting.delete(handle),
    hidden: () => state.hidden,
  });
  /** Runs the frame that waits, `ms` later; returns whether one was waiting. */
  const tick = (ms = 16) => {
    state.now += ms;
    const [first] = [...state.waiting];
    if (!first) return false;
    state.waiting.delete(first[0]);
    first[1](state.now);
    return true;
  };
  return { state, draws, loop, tick };
}

describe("drawing with motion on", () => {
  it("draws every frame until stopped", () => {
    const { loop, draws, tick } = harness();
    loop.setContinuous(true);
    for (let frame = 0; frame < 5; frame++) expect(tick()).toBe(true);
    expect(draws).toHaveLength(5);
    loop.stop();
    expect(tick()).toBe(false);
  });

  it("reports the seconds since the last frame, 0 for the first, and never more than a short step", () => {
    const { loop, draws, tick } = harness();
    loop.setContinuous(true);
    tick(16);
    tick(16);
    tick(500);
    expect(draws[0]).toBe(0);
    expect(draws[1]).toBeCloseTo(0.016, 10);
    expect(draws[2]).toBe(MAX_STEP);
  });
});

describe("drawing while the tab is hidden", () => {
  it("draws no frame once hidden, and cancels the one waiting", () => {
    const { loop, state, draws, tick } = harness();
    loop.setContinuous(true);
    tick();
    state.hidden = true;
    loop.visibilityChanged();
    expect(state.waiting.size).toBe(0);
    expect(tick()).toBe(false);
    loop.invalidate();
    loop.setContinuous(true);
    expect(tick()).toBe(false);
    expect(draws).toHaveLength(1);
  });

  it("starts again when shown, without a leap in time", () => {
    const { loop, state, draws, tick } = harness();
    loop.setContinuous(true);
    tick();
    state.hidden = true;
    loop.visibilityChanged();
    state.now += 60_000;
    state.hidden = false;
    loop.visibilityChanged();
    expect(tick()).toBe(true);
    expect(draws.at(-1)).toBe(0);
  });

  it("does not draw a frame that was already waiting when the tab was hidden without the event", () => {
    const { loop, state, draws, tick } = harness();
    loop.setContinuous(true);
    state.hidden = true;
    tick();
    expect(draws).toHaveLength(0);
  });
});

describe("drawing with motion off", () => {
  it("draws one still frame, and none after it until asked", () => {
    const { loop, draws, tick } = harness();
    loop.setContinuous(false);
    expect(tick()).toBe(true);
    expect(tick()).toBe(false);
    expect(draws).toHaveLength(1);
  });

  it("draws one frame for each time it is asked, however many times it is asked before the frame", () => {
    const { loop, draws, tick } = harness();
    loop.setContinuous(false);
    tick();
    loop.invalidate();
    loop.invalidate();
    loop.invalidate();
    expect(tick()).toBe(true);
    expect(tick()).toBe(false);
    expect(draws).toHaveLength(2);
  });

  it("stops drawing every frame when motion goes off, after one last still frame", () => {
    const { loop, draws, tick } = harness();
    loop.setContinuous(true);
    tick();
    tick();
    loop.setContinuous(false);
    expect(tick()).toBe(true);
    expect(tick()).toBe(false);
    expect(draws).toHaveLength(3);
  });

  it("draws a frame again when shown after being hidden", () => {
    const { loop, state, draws, tick } = harness();
    loop.setContinuous(false);
    tick();
    state.hidden = true;
    loop.visibilityChanged();
    state.hidden = false;
    loop.visibilityChanged();
    expect(tick()).toBe(true);
    expect(draws).toHaveLength(2);
  });
});

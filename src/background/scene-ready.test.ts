import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The dive waits for the background scene where there is one (`DESIGN.md`, Motion): the scene says
// it has settled when it has drawn its first frame, or when it never will. It waits a few seconds
// at most, so a scene that starts and never draws does not hold the dive. In the other direction,
// the loader says when the background may do its heavy start, so that it takes no frame from the film.

/** Moves the fake clock `ms` on, lets every queued reaction run, then tells whether `promise` has settled. */
const settledAfter = async (promise: Promise<void>, ms = 0) => {
  let done = false;
  void promise.then(() => (done = true));
  await vi.advanceTimersByTimeAsync(ms);
  return done;
};

describe("the scene's signal", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it("gives up after the wait when the scene never settles, and leaves no timer behind", async () => {
    const { sceneSettledWithin } = await import("./scene-ready");
    const waiting = sceneSettledWithin(3);
    expect(await settledAfter(waiting, 2900)).toBe(false);
    expect(await settledAfter(waiting, 100)).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("answers at once when the scene settles first, and takes its timer off", async () => {
    const { sceneSettledWithin, settleScene } = await import("./scene-ready");
    const waiting = sceneSettledWithin(3);
    expect(vi.getTimerCount()).toBe(1);
    settleScene();
    expect(await settledAfter(waiting)).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("gives every asker the same answer, and says it for good", async () => {
    const { sceneSettledWithin, settleScene } = await import("./scene-ready");
    const [first, second] = [sceneSettledWithin(3), sceneSettledWithin(3)];
    settleScene();
    expect(await settledAfter(first)).toBe(true);
    expect(await settledAfter(second)).toBe(true);
    // Said twice, or asked late, it is still settled.
    settleScene();
    expect(await settledAfter(sceneSettledWithin(3))).toBe(true);
  });
});

describe("the film's signal to the background", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it("holds the background until the film releases it, and stays released", async () => {
    const { backgroundReleased, releaseBackground } = await import("./scene-ready");
    const waiting = backgroundReleased();
    expect(await settledAfter(waiting, 60_000)).toBe(false);
    releaseBackground();
    releaseBackground();
    expect(await settledAfter(waiting)).toBe(true);
    expect(await settledAfter(backgroundReleased())).toBe(true);
  });
});

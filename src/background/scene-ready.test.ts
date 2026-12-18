import { beforeEach, describe, expect, it, vi } from "vitest";

// The loader's rift waits for the background scene where there is one (`DESIGN.md`, Motion): the
// scene says it has settled when it has drawn its first frame, or when it never will.

const settledAfter = async (promise: Promise<void>) => {
  let done = false;
  void promise.then(() => (done = true));
  // Let every queued reaction run.
  await new Promise((resolve) => setTimeout(resolve, 0));
  return done;
};

describe("the scene's signal", () => {
  beforeEach(() => vi.resetModules());

  it("is pending until the scene settles, and settled for good after", async () => {
    const { sceneSettled, settleScene } = await import("./scene-ready");
    expect(await settledAfter(sceneSettled())).toBe(false);
    settleScene();
    expect(await settledAfter(sceneSettled())).toBe(true);
    // Said twice, or asked late, it is still settled.
    settleScene();
    expect(await settledAfter(sceneSettled())).toBe(true);
  });

  it("gives every asker the same answer", async () => {
    const { sceneSettled, settleScene } = await import("./scene-ready");
    const [first, second] = [sceneSettled(), sceneSettled()];
    settleScene();
    expect(await settledAfter(first)).toBe(true);
    expect(await settledAfter(second)).toBe(true);
  });
});

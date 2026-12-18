import { describe, expect, it } from "vitest";
import { rng } from "./random";

describe("rng", () => {
  it("draws the reference's sequence for the seed 41", () => {
    const random = rng(41);
    expect([random(), random(), random(), random()]).toEqual([
      0.8510142471641302, 0.5088475255761296, 0.6344115899410099, 0.5411878905724734,
    ]);
  });

  it("skips ahead exactly as drawing would", () => {
    const drawn = rng(41);
    for (let i = 0; i < 1000; i++) drawn();
    const skipped = rng(41);
    skipped.skip(1000);
    expect(skipped()).toBe(drawn());
  });
});

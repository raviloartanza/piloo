import { describe, expect, it } from "vitest";
import { blend, clockSteps, lateRandom, loopPlan, meanDifference, openingPlan, stepStats, ticksPerFrame } from "./preview-frames.ts";

describe("clockSteps", () => {
  it("lands each tick on the millisecond nearest to its time, from the start", () => {
    // 60 ticks a second are 16.666... ms apart: two steps of 17 ms and one of 16 ms, again and again.
    expect(clockSteps(60, 6)).toEqual([17, 16, 17, 17, 16, 17]);
    expect(clockSteps(30, 6)).toEqual([33, 34, 33, 33, 34, 33]);
  });

  it("never drifts: the steps up to tick n sum to the nearest millisecond of n / hz seconds", () => {
    for (const hz of [24, 30, 60]) {
      const steps = clockSteps(hz, 3 * hz * 13);
      let sum = 0;
      steps.forEach((step, i) => {
        sum += step;
        expect(sum).toBe(Math.round(((i + 1) * 1000) / hz));
      });
    }
  });

  it("never steps by more than a millisecond from the exact interval", () => {
    for (const step of clockSteps(60, 600)) expect([16, 17]).toContain(step);
  });

  it("holds the exact interval when it is a whole number of milliseconds", () => {
    expect(clockSteps(50, 4)).toEqual([20, 20, 20, 20]);
  });

  it("refuses a rate or a count that is not a positive whole number", () => {
    expect(() => clockSteps(0, 3)).toThrow(/rate/);
    expect(() => clockSteps(-60, 3)).toThrow(/rate/);
    expect(() => clockSteps(60.5, 3)).toThrow(/rate/);
    expect(() => clockSteps(60, -1)).toThrow(/count/);
    expect(() => clockSteps(60, 1.5)).toThrow(/count/);
  });
});

describe("ticksPerFrame", () => {
  it("is how many of the page's frames pass between two frames of the video", () => {
    expect(ticksPerFrame(60, 60)).toBe(1);
    expect(ticksPerFrame(60, 30)).toBe(2);
  });

  it("refuses a video rate the page's frames do not divide into evenly", () => {
    expect(() => ticksPerFrame(60, 25)).toThrow(/evenly/);
    expect(() => ticksPerFrame(60, 90)).toThrow(/evenly/);
  });
});

describe("stepStats", () => {
  it("reads the median, the largest step, and counts nothing for a smooth run", () => {
    const smooth = [0.2, 0.3, 0.5, 0.8, 1.2, 1.5, 1.6, 1.5, 1.2, 0.8, 0.5, 0.3, 0.2];
    const stats = stepStats(smooth);
    expect(stats.count).toBe(13);
    expect(stats.median).toBe(0.8);
    expect(stats.largest).toBe(1.6);
    expect(stats.repeated).toBe(0);
    expect(stats.longestRepeat).toBe(0);
    expect(stats.choppy).toBe(0);
  });

  it("counts a frame shown twice as a repeated step, and the catch-up after it as a choppy one", () => {
    // 1, 1, then the frame is repeated (0), then the picture jumps two steps at once (2).
    const stuttering = [1, 1, 1, 0, 2, 1, 1, 1];
    const stats = stepStats(stuttering);
    expect(stats.repeated).toBe(1);
    expect(stats.longestRepeat).toBe(1);
    expect(stats.choppy).toBe(2);
  });

  it("tells the longest run of repeated frames", () => {
    const stats = stepStats([1, 0, 0, 0, 1, 0, 1]);
    expect(stats.repeated).toBe(4);
    expect(stats.longestRepeat).toBe(3);
  });

  it("does not call a step repeated that only moves a little", () => {
    expect(stepStats([0.13, 0.15, 0.14, 0.16]).repeated).toBe(0);
  });

  it("flags a lone burst in a quiet run as one choppy step", () => {
    expect(stepStats([0.2, 0.2, 0.9, 0.2, 0.2]).choppy).toBe(1);
  });

  it("needs a step to read", () => {
    expect(() => stepStats([])).toThrow(/step/);
  });
});

describe("loopPlan", () => {
  it("passes the frames through, `fade` ticks late, and blends the tail into the head", () => {
    const plan = loopPlan(8, 3);
    expect(plan).toHaveLength(8);
    // Output frames 0 to 4 are the raw ticks 3 to 7, untouched.
    expect(plan.slice(0, 5)).toEqual([
      { tick: 3 },
      { tick: 4 },
      { tick: 5 },
      { tick: 6 },
      { tick: 7 },
    ]);
    // The last three are raw ticks 8, 9, 10 fading into the raw ticks 0, 1, 2.
    expect(plan.slice(5)).toEqual([
      { tick: 8, into: { tick: 0, alpha: 1 / 3 } },
      { tick: 9, into: { tick: 1, alpha: 2 / 3 } },
      { tick: 10, into: { tick: 2, alpha: 1 } },
    ]);
  });

  it("ends one tick before it begins: the last frame is the raw tick before the first", () => {
    for (const [length, fade] of [
      [390, 15],
      [8, 3],
      [5, 1],
    ]) {
      const plan = loopPlan(length, fade);
      const last = plan[length - 1];
      expect(last.into?.alpha).toBe(1);
      expect(last.into?.tick).toBe(plan[0].tick - 1);
    }
  });

  it("needs length + fade raw ticks and no more", () => {
    const plan = loopPlan(390, 15);
    const used = plan.flatMap((frame) => [frame.tick, ...(frame.into ? [frame.into.tick] : [])]);
    expect(Math.max(...used)).toBe(390 + 15 - 1);
    expect(Math.min(...used)).toBe(0);
  });

  it("refuses a fade that is not shorter than the loop", () => {
    expect(() => loopPlan(10, 10)).toThrow(/fade/);
    expect(() => loopPlan(10, 0)).toThrow(/fade/);
  });
});

describe("blend", () => {
  it("is the first at alpha 0 and the second at alpha 1", () => {
    const a = Uint8Array.from([0, 100, 255]);
    const b = Uint8Array.from([255, 100, 0]);
    expect([...blend(a, b, 0)]).toEqual([0, 100, 255]);
    expect([...blend(a, b, 1)]).toEqual([255, 100, 0]);
  });

  it("mixes linearly and rounds to the nearest byte", () => {
    const a = Uint8Array.from([0, 10]);
    const b = Uint8Array.from([100, 11]);
    expect([...blend(a, b, 0.25)]).toEqual([25, 10]);
    expect([...blend(a, b, 0.75)]).toEqual([75, 11]);
  });

  it("refuses frames of different sizes", () => {
    expect(() => blend(new Uint8Array(3), new Uint8Array(4), 0.5)).toThrow(/size/);
  });
});

describe("meanDifference", () => {
  it("is the mean absolute difference per byte", () => {
    expect(meanDifference(Uint8Array.from([0, 0, 10, 10]), Uint8Array.from([0, 4, 10, 6]))).toBe(2);
    expect(meanDifference(Uint8Array.from([5, 5]), Uint8Array.from([5, 5]))).toBe(0);
  });
});

describe("openingPlan", () => {
  const film = { fps: 60, loopSeconds: 5, fadeSeconds: 0.8, headSeconds: 0.3, entranceSeconds: 1.8, restSeconds: 3.2 };

  it("films the loop and the fade after it, and shows the background alone for the fade and then the head before the page opens", () => {
    expect(openingPlan(film)).toEqual({ length: 300, fade: 48, lead: 66, count: 348, rest: 192 });
  });

  it("names the frame of the loop that shows the page at rest, from the second the card's still frame is at", () => {
    expect(openingPlan({ ...film, restSeconds: 2.5 }).rest).toBe(150);
  });

  it("refuses a still frame that falls inside the entrance, which has not finished", () => {
    // The page opens at 0.3 s and its entrance lasts 1.8 s: it rests from 2.1 s on.
    expect(() => openingPlan({ ...film, restSeconds: 2.0 })).toThrow(/entrance/);
    expect(() => openingPlan({ ...film, restSeconds: 2.1 })).not.toThrow();
  });

  it("refuses a still frame that falls inside the dissolve into the background", () => {
    // The dissolve takes the last 0.8 s of the 5 s loop.
    expect(() => openingPlan({ ...film, restSeconds: 4.2 })).toThrow(/dissolve/);
    expect(() => openingPlan({ ...film, restSeconds: 4.15 })).not.toThrow();
  });

  it("refuses a seconds value that is not a whole number of frames", () => {
    expect(() => openingPlan({ ...film, fadeSeconds: 0.81 })).toThrow(/whole number of frames/);
    expect(() => openingPlan({ ...film, headSeconds: 0.305 })).toThrow(/whole number of frames/);
  });

  it("refuses a fade as long as the loop", () => {
    expect(() => openingPlan({ ...film, fadeSeconds: 5 })).toThrow(/fade/);
  });
});

describe("lateRandom", () => {
  /** Runs `lateRandom` on a stand-in for the page's `Math`, so the real one is left alone. */
  const drawn = (seed: number, floor: number, count: number) => {
    const target = { random: () => -1 };
    lateRandom({ seed, floor }, target);
    return Array.from({ length: count }, () => target.random());
  };

  it("gives the same numbers for the same seed, and others for another seed", () => {
    expect(drawn(41, 0.5, 20)).toEqual(drawn(41, 0.5, 20));
    expect(drawn(41, 0.5, 20)).not.toEqual(drawn(42, 0.5, 20));
  });

  it("never draws below the floor or reaches 1, and still moves across the range it has", () => {
    const numbers = drawn(7, 0.6, 5000);
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0.6);
    expect(Math.max(...numbers)).toBeLessThan(1);
    expect(Math.min(...numbers)).toBeLessThan(0.61);
    expect(Math.max(...numbers)).toBeGreaterThan(0.99);
  });

  it("with a floor of 0 is a plain generator over the whole range", () => {
    const numbers = drawn(3, 0, 5000);
    expect(Math.min(...numbers)).toBeLessThan(0.01);
    expect(Math.max(...numbers)).toBeGreaterThan(0.99);
    expect(numbers.reduce((a, b) => a + b, 0) / numbers.length).toBeCloseTo(0.5, 1);
  });

  it("refuses a floor that is not from 0 to under 1", () => {
    expect(() => lateRandom({ seed: 1, floor: 1 }, { random: () => 0 })).toThrow(/floor/);
    expect(() => lateRandom({ seed: 1, floor: -0.1 }, { random: () => 0 })).toThrow(/floor/);
  });

  it("is installed on the page's own Math when no target is given", () => {
    const real = Math.random;
    try {
      lateRandom({ seed: 5, floor: 0.5 });
      const first = Math.random();
      expect(first).toBeGreaterThanOrEqual(0.5);
      expect(first).toBeLessThan(1);
      expect(Math.random).not.toBe(real);
    } finally {
      Math.random = real;
    }
  });
});

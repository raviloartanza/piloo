import { describe, expect, it } from "vitest";
import {
  BANNER,
  BANNER_COLUMNS,
  FRAME_NARROW,
  FRAME_WIDE,
  LETTERS,
  LOADING_FIXED,
  PROGRESS,
  READY,
  barCells,
  charAt,
  clockProgress,
  readyAt,
  schedule,
  stepProgress,
  typedAt,
  typedCount,
} from "./boot-timeline";

const answer = "piloo v1.0.0";
const FRAME = 1 / 60;

/** Runs the progress at 60 frames a second against a target and returns the value of each frame. */
function run(target: (time: number) => number, seconds: number, from = 0) {
  const values: number[] = [];
  let progress = from;
  for (let frame = 1; frame <= seconds * 60; frame++) {
    progress = stepProgress(progress, target(frame * FRAME), FRAME);
    values.push(progress);
  }
  return values;
}

describe("the nominal run", () => {
  const wide = schedule(FRAME_WIDE, answer);
  /** The seconds from the run's first moment to the end of its minimum-duration clock. */
  const clockEnds = wide.run + PROGRESS;

  it("starts typing the launch line at about 10.1 s and has it typed at about 10.5 s", () => {
    expect(readyAt(clockEnds)).toBeGreaterThan(10.0);
    expect(readyAt(clockEnds)).toBeLessThan(10.2);
    expect(typedAt(clockEnds)).toBeGreaterThan(10.4);
    expect(typedAt(clockEnds)).toBeLessThan(10.6);
  });

  it("has the line typed well before 12 s with room for a late start", () => {
    expect(typedAt(clockEnds)).toBeLessThan(12 - 1);
  });

  it("is a little shorter in the narrow frame, which has fewer columns to type in the loading line", () => {
    const narrow = schedule(FRAME_NARROW, answer);
    expect(narrow.run).toBeLessThan(wide.run);
    expect(wide.run - narrow.run).toBeLessThan(0.05);
  });

  it("types the two commands in order, then builds the frame, the banner, and the loading line", () => {
    const times = [
      wide.firstPrompt,
      wide.firstCommand,
      wide.firstEnter,
      wide.answer,
      wide.answerEnter,
      wide.secondPrompt,
      wide.secondCommand,
      wide.secondEnter,
      wide.frame,
      wide.banner,
      wide.divider,
      wide.word,
      wide.loading,
      wide.run,
    ];
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  it("starts the loading line only after the frame and all it holds are whole, with a beat", () => {
    // The word is the last thing in the frame to finish: 8 gaps of its typing, then its fade.
    expect(wide.loading).toBeGreaterThan(wide.word + 8 / 13);
    expect(wide.loading - (wide.word + 8 / 13 + 0.07)).toBeCloseTo(0.25, 5);
  });

  it("takes a longer answer to type, so a longer version shifts the whole run", () => {
    expect(schedule(FRAME_WIDE, "piloo v12.34.56").secondPrompt).toBeGreaterThan(wide.secondPrompt);
  });
});

describe("the frame and the banner", () => {
  it("has a banner of six equal rows, and five letters that cover its columns without a gap", () => {
    expect(BANNER).toHaveLength(6);
    for (const row of BANNER) expect(row).toHaveLength(BANNER_COLUMNS);
    expect(LETTERS[0][0]).toBe(0);
    expect(LETTERS[LETTERS.length - 1][1]).toBe(BANNER_COLUMNS);
    LETTERS.slice(1).forEach(([from], i) => expect(from).toBe(LETTERS[i][1]));
  });

  it("makes the loading line exactly as wide as the frame, in both frames", () => {
    for (const columns of [FRAME_WIDE, FRAME_NARROW]) expect(barCells(columns) + LOADING_FIXED).toBe(columns);
    expect(barCells(FRAME_WIDE)).toBe(28);
    expect(barCells(FRAME_NARROW)).toBe(26);
  });
});

describe("typing", () => {
  it("has typed nothing before a line starts, and its first character at the start", () => {
    expect(typedCount(0.9, 1, 10, 5)).toBe(0);
    expect(typedCount(1, 1, 10, 5)).toBe(1);
  });

  it("adds a character every 1 / cps seconds, and stops at the length of the line", () => {
    expect(typedCount(1.05, 1, 10, 5)).toBe(1);
    expect(typedCount(1.1, 1, 10, 5)).toBe(2);
    expect(typedCount(1.45, 1, 10, 5)).toBe(5);
    expect(typedCount(99, 1, 10, 5)).toBe(5);
    expect(charAt(1, 10, 3)).toBeCloseTo(1.3, 10);
  });

  it("types the launch line in 16 characters over about a third of a second", () => {
    expect(READY).toHaveLength(16);
    expect(typedAt(0) - readyAt(0)).toBeCloseTo(16 / 45, 10);
  });
});

describe("the progress clock", () => {
  it("is 0 before the run and 1 at the end of the minimum duration, never past it", () => {
    expect(clockProgress(-1)).toBe(0);
    expect(clockProgress(0)).toBe(0);
    expect(clockProgress(PROGRESS)).toBe(1);
    expect(clockProgress(PROGRESS * 3)).toBe(1);
  });

  it("rises without a step, and never faster than a quarter of the bar a second", () => {
    let before = 0;
    for (let frame = 1; frame <= PROGRESS * 60; frame++) {
      const value = clockProgress(frame * FRAME);
      expect(value).toBeGreaterThanOrEqual(before);
      expect((value - before) / FRAME).toBeLessThan(0.26);
      before = value;
    }
  });

  it("shows its first percent about 0.05 s after the run starts, so 5.0 s runs from there to 100%", () => {
    expect(clockProgress(0.04)).toBeLessThan(0.005);
    expect(clockProgress(0.06)).toBeGreaterThan(0.005);
    expect(PROGRESS).toBeCloseTo(5.0 + 0.05, 10);
  });
});

describe("the progress glide", () => {
  it("follows the clock to the frame when the work is done, and ends with the clock", () => {
    const values = run((time) => clockProgress(time), PROGRESS + 0.5);
    values.forEach((value, frame) => expect(value).toBeCloseTo(clockProgress((frame + 1) * FRAME), 6));
    expect(values[Math.round(PROGRESS * 60) - 1]).toBe(1);
  });

  it("never steps back, never passes its target, and never moves faster than 1.5 of the bar a second", () => {
    // A task that finishes late: the target holds at 40% from 1 s to 3 s, then follows the clock.
    const values = run((time) => Math.min(time < 3 ? 0.4 : 1, clockProgress(time)), 8);
    let before = 0;
    values.forEach((value, frame) => {
      expect(value).toBeGreaterThanOrEqual(before);
      expect(value - before).toBeLessThanOrEqual(1.5 * FRAME + 1e-12);
      before = value;
      if ((frame + 1) * FRAME < 2.99) expect(value).toBeLessThanOrEqual(0.4 + 1e-12);
    });
    expect(values[values.length - 1]).toBe(1);
  });

  it("holds at the work really done while a task is late, then arrives without a burst", () => {
    const values = run(() => 0.5, 6);
    expect(values[values.length - 1]).toBeCloseTo(0.5, 6);
    // After the hold, the bar catches up at its calm top speed, not in one frame.
    const after = run(() => 1, 2, 0.5);
    expect(after[0] - 0.5).toBeLessThanOrEqual(1.5 * FRAME + 1e-12);
    expect(after[after.length - 1]).toBe(1);
  });

  it("always arrives: its floor moves it toward a target however small the gap", () => {
    expect(stepProgress(0.999999, 1, FRAME)).toBe(1);
    expect(stepProgress(0.5, 0.5, FRAME)).toBe(0.5);
    // Never back, even when the target is behind it.
    expect(stepProgress(0.7, 0.5, FRAME)).toBe(0.7);
  });
});

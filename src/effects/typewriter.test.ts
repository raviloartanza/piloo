import { describe, expect, it } from "vitest";
import {
  advance,
  ERASE,
  GAP,
  HOLD,
  needsFrame,
  placeBubble,
  START_DELAY,
  startCycle,
  TYPE_MAX,
  TYPE_MIN,
  typedText,
  writeOnChange,
  type Cycle,
} from "./typewriter";

const roles = ["UI/UX Designer", "Site Reliability Engineer", "Post Sales Engineer"] as const;
const slow = () => 1;
const fast = () => 0;

/** Runs the sequence in steps of `step` seconds and lists each distinct text it shows, in order. */
function texts(seconds: number, random: () => number, step = 0.01) {
  let cycle: Cycle = startCycle();
  const seen = [typedText(cycle, roles)];
  for (let t = 0; t < seconds; t += step) {
    cycle = advance(cycle, roles, step, random);
    const text = typedText(cycle, roles);
    if (text !== seen.at(-1)) seen.push(text);
  }
  return seen;
}

describe("the Typewriter's sequencing", () => {
  it("starts empty and types the first letter after the start delay, not before", () => {
    let cycle = startCycle();
    expect(typedText(cycle, roles)).toBe("");
    cycle = advance(cycle, roles, START_DELAY - 0.01, fast);
    expect(typedText(cycle, roles)).toBe("");
    cycle = advance(cycle, roles, 0.02, fast);
    expect(typedText(cycle, roles)).toBe("U");
  });

  it("types the second letter 40 ms after the first at the quickest, 85 ms at the slowest", () => {
    for (const [random, wait] of [
      [fast, TYPE_MIN],
      [slow, TYPE_MAX],
    ] as const) {
      let cycle = advance(startCycle(), roles, START_DELAY + 0.001, random);
      expect(typedText(cycle, roles)).toBe("U");
      cycle = advance(cycle, roles, wait - 0.003, random);
      expect(typedText(cycle, roles)).toBe("U");
      cycle = advance(cycle, roles, 0.004, random);
      expect(typedText(cycle, roles)).toBe("UI");
    }
  });

  it("holds the whole role for 2.4 s, then erases it 28 ms a letter", () => {
    let cycle: Cycle = { index: 0, letters: roles[0].length, phase: "hold", clock: HOLD };
    cycle = advance(cycle, roles, HOLD - 0.01, fast);
    expect(typedText(cycle, roles)).toBe(roles[0]);
    cycle = advance(cycle, roles, 0.01 + ERASE + 0.001, fast);
    expect(typedText(cycle, roles)).toBe(roles[0].slice(0, -1));
    cycle = advance(cycle, roles, ERASE, fast);
    expect(typedText(cycle, roles)).toBe(roles[0].slice(0, -2));
  });

  it("waits 0.3 s once erased, then types the next role", () => {
    let cycle: Cycle = { index: 0, letters: 1, phase: "out", clock: ERASE };
    cycle = advance(cycle, roles, ERASE + 0.001, fast);
    expect(typedText(cycle, roles)).toBe("");
    cycle = advance(cycle, roles, GAP - 0.01, fast);
    expect(cycle.index).toBe(0);
    cycle = advance(cycle, roles, 0.02 + TYPE_MIN, fast);
    expect(cycle.index).toBe(1);
    expect(typedText(cycle, roles).startsWith("S")).toBe(true);
  });

  it("goes through the roles in order and comes back to the first", () => {
    const seen = texts(40, fast);
    const full = seen.filter((text) => roles.includes(text as (typeof roles)[number]));
    expect(full.slice(0, 4)).toEqual([roles[0], roles[1], roles[2], roles[0]]);
  });

  it("does not lose steps when a slow frame brings 50 ms at once", () => {
    const slowFrames = texts(20, fast, 0.05);
    const fineFrames = texts(20, fast, 0.001);
    const full = (list: string[]) => list.filter((text) => roles.includes(text as (typeof roles)[number]));
    expect(full(slowFrames)).toEqual(full(fineFrames));
  });
});

describe("the role bubble's place", () => {
  const screen = { minX: 24, maxX: 1000 };

  it("centres the bubble on the tail's target when it fits", () => {
    const { x, tail } = placeBubble({ target: 400, width: 200, edge: 3, ...screen });
    expect(x).toBe(400 - 103);
    expect(tail).toBe(103);
  });

  it("keeps the bubble between the screen's edges while the tail stays on its target", () => {
    const left = placeBubble({ target: 60, width: 200, edge: 3, ...screen });
    expect(left.x).toBe(screen.minX);
    expect(left.tail).toBe(60 - screen.minX);
    const right = placeBubble({ target: 960, width: 200, edge: 3, ...screen });
    expect(right.x + 206).toBe(screen.maxX);
    expect(right.tail).toBe(960 - right.x);
  });

  it("keeps the tail inside the bubble's straight edge", () => {
    const { tail } = placeBubble({ target: 5000, width: 200, edge: 3, ...screen });
    expect(tail).toBeLessThanOrEqual(206 - 3 - 12);
  });
});

describe("writeOnChange", () => {
  it("writes the first value, and again only when the value is a different one", () => {
    const written: number[] = [];
    const write = writeOnChange((value: number) => written.push(value));
    write(10);
    write(10);
    write(10);
    expect(written).toEqual([10]);
    write(12);
    write(12);
    write(10);
    expect(written).toEqual([10, 12, 10]);
  });

  it("writes a first value of 0, which is not the same as nothing written yet", () => {
    const written: number[] = [];
    const write = writeOnChange((value: number) => written.push(value));
    write(0);
    write(0);
    expect(written).toEqual([0]);
  });

  it("keeps one memory for each writer", () => {
    const left: string[] = [];
    const right: string[] = [];
    const writeLeft = writeOnChange((value: string) => left.push(value));
    const writeRight = writeOnChange((value: string) => right.push(value));
    writeLeft("a");
    writeRight("a");
    writeLeft("a");
    writeRight("b");
    expect([left, right]).toEqual([["a"], ["a", "b"]]);
  });
});

describe("needsFrame", () => {
  it("is false at rest: nothing is running, nothing changed, and the box is at the text's width", () => {
    expect(needsFrame({ mode: "static", dirty: false, width: 180, wanted: 180 })).toBe(false);
    expect(needsFrame({ mode: "wait", dirty: false, width: 36, wanted: 36 })).toBe(false);
  });

  it("is true while typing, after a change, and while the width still moves", () => {
    expect(needsFrame({ mode: "run", dirty: false, width: 180, wanted: 180 })).toBe(true);
    expect(needsFrame({ mode: "static", dirty: true, width: 180, wanted: 180 })).toBe(true);
    expect(needsFrame({ mode: "run", dirty: false, width: 150, wanted: 180 })).toBe(true);
    expect(needsFrame({ mode: "static", dirty: false, width: 150, wanted: 180 })).toBe(true);
  });
});

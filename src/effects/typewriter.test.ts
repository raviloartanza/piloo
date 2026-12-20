import { describe, expect, it } from "vitest";
import {
  advance,
  bubbleWidth,
  bubbleX,
  ERASE,
  GAP,
  HOLD,
  idles,
  needsFrame,
  START_DELAY,
  startCycle,
  tailX,
  TYPE_MAX,
  TYPE_MIN,
  typedText,
  writeOnChange,
  type Cycle,
} from "./typewriter";

const greetings = ["Hello!", "Halo!", "Hola!", "Bonjour!", "Ciao!"] as const;
const slow = () => 1;
const fast = () => 0;

/** Runs the sequence in steps of `step` seconds and lists each distinct text it shows, in order. */
function texts(seconds: number, random: () => number, step = 0.01) {
  let cycle: Cycle = startCycle();
  const seen = [typedText(cycle, greetings)];
  for (let t = 0; t < seconds; t += step) {
    cycle = advance(cycle, greetings, step, random);
    const text = typedText(cycle, greetings);
    if (text !== seen.at(-1)) seen.push(text);
  }
  return seen;
}

describe("the Typewriter's sequencing", () => {
  it("starts empty and types the first letter after the start delay, not before", () => {
    let cycle = startCycle();
    expect(typedText(cycle, greetings)).toBe("");
    cycle = advance(cycle, greetings, START_DELAY - 0.01, fast);
    expect(typedText(cycle, greetings)).toBe("");
    cycle = advance(cycle, greetings, 0.02, fast);
    expect(typedText(cycle, greetings)).toBe("H");
  });

  it("types the second letter 40 ms after the first at the quickest, 85 ms at the slowest", () => {
    for (const [random, wait] of [
      [fast, TYPE_MIN],
      [slow, TYPE_MAX],
    ] as const) {
      let cycle = advance(startCycle(), greetings, START_DELAY + 0.001, random);
      expect(typedText(cycle, greetings)).toBe("H");
      cycle = advance(cycle, greetings, wait - 0.003, random);
      expect(typedText(cycle, greetings)).toBe("H");
      cycle = advance(cycle, greetings, 0.004, random);
      expect(typedText(cycle, greetings)).toBe("He");
    }
  });

  it("holds the whole greeting for 2.4 s, then erases it 28 ms a letter", () => {
    let cycle: Cycle = { index: 0, letters: greetings[0].length, phase: "hold", clock: HOLD };
    cycle = advance(cycle, greetings, HOLD - 0.01, fast);
    expect(typedText(cycle, greetings)).toBe(greetings[0]);
    cycle = advance(cycle, greetings, 0.01 + ERASE + 0.001, fast);
    expect(typedText(cycle, greetings)).toBe(greetings[0].slice(0, -1));
    cycle = advance(cycle, greetings, ERASE, fast);
    expect(typedText(cycle, greetings)).toBe(greetings[0].slice(0, -2));
  });

  it("erases down to nothing, the cursor alone, waits 0.3 s, then types the next greeting", () => {
    let cycle: Cycle = { index: 0, letters: 1, phase: "out", clock: ERASE };
    cycle = advance(cycle, greetings, ERASE + 0.001, fast);
    expect(typedText(cycle, greetings)).toBe("");
    cycle = advance(cycle, greetings, GAP - 0.01, fast);
    expect(cycle.index).toBe(0);
    cycle = advance(cycle, greetings, 0.02 + TYPE_MIN, fast);
    expect(cycle.index).toBe(1);
    expect(typedText(cycle, greetings)).toBe("H");
    cycle = advance(cycle, greetings, TYPE_MIN, fast);
    expect(typedText(cycle, greetings)).toBe("Ha");
  });

  it("goes through the five greetings in order and comes back to the first, with nothing but the cursor between two", () => {
    const seen = texts(60, fast);
    const full = seen.filter((text) => greetings.includes(text as (typeof greetings)[number]));
    expect(full.slice(0, 6)).toEqual([...greetings, greetings[0]]);
    // Each is erased to nothing before the next is typed: no prefix stays.
    const between = seen.slice(seen.indexOf(greetings[0]), seen.indexOf(greetings[1]));
    const empty = between.indexOf("");
    expect(empty).toBeGreaterThan(0);
    expect(between.filter((text) => text === "")).toHaveLength(1);
    expect(between[empty - 1]).toBe("H");
    expect(between[empty + 1]).toBe("H");
  });

  it("moves the cycle on in place and hands the same object back, so a frame makes none", () => {
    const cycle = startCycle();
    expect(advance(cycle, greetings, START_DELAY + 0.001, fast)).toBe(cycle);
    expect(cycle.letters).toBe(1);
    expect(cycle.phase).toBe("in");
  });

  it("draws nothing in a held role or the pause after an erased one, which a timer can end in one step", () => {
    expect(idles("hold")).toBe(true);
    expect(idles("gap")).toBe(true);
    expect(idles("in")).toBe(false);
    expect(idles("out")).toBe(false);

    // A greeting typed whole: the phase it enters has the hold's time left, and nothing else.
    const cycle: Cycle = { index: 0, letters: greetings[0].length - 1, phase: "in", clock: 0.01 };
    advance(cycle, greetings, 0.02, fast);
    expect(cycle.phase).toBe("hold");
    expect(cycle.clock).toBeGreaterThan(HOLD - 0.02);
    expect(cycle.clock).toBeLessThanOrEqual(HOLD);

    // The timer lets exactly that time pass: the greeting is whole until then, and erasing after it.
    advance(cycle, greetings, cycle.clock, fast);
    expect(cycle.phase).toBe("out");
    expect(typedText(cycle, greetings)).toBe(greetings[0]);

    // The same for the pause: erased, then the next greeting's first step.
    const erased: Cycle = { index: 0, letters: 0, phase: "gap", clock: GAP };
    advance(erased, greetings, erased.clock, fast);
    expect(erased).toMatchObject({ index: 1, phase: "in", letters: 0 });
  });

  it("does not lose steps when a slow frame brings 50 ms at once", () => {
    const slowFrames = texts(20, fast, 0.05);
    const fineFrames = texts(20, fast, 0.001);
    const full = (list: string[]) => list.filter((text) => greetings.includes(text as (typeof greetings)[number]));
    expect(full(slowFrames)).toEqual(full(fineFrames));
  });
});

describe("the bubble's place", () => {
  const screen = { minX: 24, maxX: 1000 };
  /** The bubble's left edge and its tail, as the loop works them out. */
  const place = (target: number, width: number, edge = 3) => {
    const full = bubbleWidth(width, edge);
    const x = bubbleX(target, full, screen.minX, screen.maxX);
    return { x, tail: tailX(target, x, full, edge), full };
  };

  it("centres the bubble on the tail's target when it fits", () => {
    const { x, tail } = place(400, 200);
    expect(x).toBe(400 - 103);
    expect(tail).toBe(103);
  });

  it("keeps the bubble between the screen's edges while the tail stays on its target", () => {
    const left = place(60, 200);
    expect(left.x).toBe(screen.minX);
    expect(left.tail).toBe(60 - screen.minX);
    const right = place(960, 200);
    expect(right.x + 206).toBe(screen.maxX);
    expect(right.tail).toBe(960 - right.x);
  });

  it("keeps the tail inside the bubble's straight edge", () => {
    expect(place(5000, 200).tail).toBeLessThanOrEqual(206 - 3 - 12);
    expect(place(-5000, 200).tail).toBeGreaterThanOrEqual(3 + 12);
  });

  it("is all numbers, so that a frame makes no object", () => {
    const { x, tail, full } = place(400, 200);
    for (const value of [x, tail, full]) expect(typeof value).toBe("number");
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
  it("is false at rest: no letter is typing or erasing, nothing changed, and the box is at the text's width", () => {
    expect(needsFrame(false, false, 180, 180)).toBe(false);
    expect(needsFrame(false, false, 36, 36)).toBe(false);
  });

  it("is true while letters type or erase, after a change, and while the width still moves", () => {
    expect(needsFrame(true, false, 180, 180)).toBe(true);
    expect(needsFrame(false, true, 180, 180)).toBe(true);
    expect(needsFrame(true, false, 150, 180)).toBe(true);
    expect(needsFrame(false, false, 150, 180)).toBe(true);
  });
});

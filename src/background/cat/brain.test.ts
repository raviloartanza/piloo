import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBrain, type CatPort, type Stage } from "./brain";
import { POSES } from "./poses";
import { rng } from "../random";
import { HEART, S } from "./strings";

const CLICKS = ["slow", "look", "groom", "stretch", "loaf", "play", "meow", "startled", "purr", "walk"];

/** A cat with room to walk, that records every pose it is asked for and refuses a pose the rig does not have. */
function fakeCat() {
  const poses: string[] = [];
  const known = (name: string) => {
    if (!POSES[name]) throw new Error(`the rig has no pose "${name}"`);
  };
  let pose = "sit";
  let walkX = 0;
  let walkTo = 0;
  const cat: CatPort = {
    setPose(name) {
      known(name);
      pose = name;
      poses.push(name);
      return 0.3;
    },
    snapPose(name) {
      known(name);
      pose = name;
      poses.push(`snap:${name}`);
    },
    get pose() {
      return pose;
    },
    morphing: false,
    walkRoom: () => ({ left: 400, right: 400 }),
    walkBy(dx) {
      walkTo = walkX + dx;
    },
    stopWalk() {
      walkTo = walkX;
    },
    get walking() {
      return Math.abs(walkTo - walkX) > 0.6;
    },
    get walkX() {
      return walkX;
    },
    ball: {
      start() {},
      arm() {},
      room: 400,
      release() {},
      disarm() {},
      followDx: () => 0,
      hits: 0,
      settled: true,
    },
    out: { on: true, landed: true, formed: 1 },
  };
  return {
    cat,
    poses,
    /** The cat arrives where it was sent, between two frames. */
    arrive() {
      walkX = walkTo;
    },
  };
}

function fakeStage() {
  const said: { line: string; heart: boolean }[] = [];
  const labels: string[] = [];
  const stage: Stage = {
    say: (line, heart) => void said.push({ line, heart }),
    clearSay: () => {},
    label: (text) => void labels.push(text),
    available: () => {},
    place: () => {},
  };
  return { stage, said, labels };
}

const pointer = { x: -1000, y: -1000, type: "mouse", inside: false };

function make(options: { motion?: () => boolean; seed?: number } = {}) {
  const { cat, poses, arrive } = fakeCat();
  const { stage, said, labels } = fakeStage();
  const brain = createBrain({ cat, stage, motion: options.motion ?? (() => true), pointer, random: rng(options.seed ?? 3) });
  // The first frame notices that the cat has landed.
  brain.update(1 / 60);
  return { brain, cat, poses, said, labels, arrive };
}

/** Runs the brain for `seconds` in frames of 1/30 s, the cat arriving wherever a walk sends it. */
function run(made: ReturnType<typeof make>, seconds: number, each?: () => void) {
  for (let frame = 0; frame < seconds * 30; frame++) {
    made.brain.update(1 / 30);
    made.arrive();
    each?.();
  }
}

/** Runs the brain for `seconds` with a visitor who moves now and then, so the cat never falls asleep and its scheduler keeps picking. */
function runAwake(made: ReturnType<typeof make>, seconds: number) {
  for (let spent = 0; spent < seconds; spent += 3) {
    made.brain.activity();
    run(made, 3);
  }
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("a click on the cat", () => {
  it("never picks a yawn or sleep, and never the same behaviour twice in a row", () => {
    const made = make();
    const picked: string[] = [];
    for (let click = 0; click < 300; click++) {
      made.brain.activity();
      // Past the guard that keeps the press that woke the cat from counting as a click.
      run(made, 1);
      made.brain.click();
      picked.push(made.brain.state);
    }
    expect(new Set(picked)).toEqual(new Set(CLICKS));
    picked.forEach((name, i) => {
      expect(["yawn", "sleep", "sleepIn"]).not.toContain(name);
      if (i) expect(name).not.toBe(picked[i - 1]);
    });
  });

  it("only wakes a sleeping cat", () => {
    const made = make();
    run(made, 40);
    expect(made.brain.state).toBe("sleep");
    expect(made.labels.at(-1)).toBe(S.cat.sleep);
    // A press is input first, and the click that follows it is the same press.
    made.brain.activity();
    made.brain.click();
    expect(made.brain.state).toBe("wake");
  });
});

describe("the cat left alone", () => {
  it("falls asleep after 5 s without input once its behaviours are over, and wakes on input", () => {
    const made = make();
    run(made, 40);
    expect(made.brain.state).toBe("sleep");
    expect(made.said.some((s) => s.line === S.bubble.sleep)).toBe(true);
    made.brain.activity();
    expect(made.brain.state).toBe("wake");
    run(made, 6);
    expect(made.brain.state).toBe("sit");
  });

  it("walks back to where it started before it sleeps", () => {
    const made = make({ seed: 11 });
    let farthest = 0;
    run(made, 90, () => (farthest = Math.max(farthest, Math.abs(made.cat.walkX))));
    expect(farthest).toBeGreaterThan(0);
    expect(made.brain.state).toBe("sleep");
    expect(made.cat.walkX).toBeCloseTo(0, 5);
  });

  it("never says the same line of one choice twice in a row", () => {
    const made = make({ seed: 5 });
    for (let round = 0; round < 30; round++) {
      // Awake for a while, then left alone until it sleeps, then woken: every list of lines gets said many times.
      runAwake(made, 60);
      run(made, 40);
      made.brain.activity();
    }
    for (const lines of Object.values(S.says)) {
      const mine = made.said.map((s) => s.line).filter((line) => (lines as readonly string[]).includes(line));
      // Each list was said often enough for a repeat to show.
      expect(mine.length, lines.join(" / ")).toBeGreaterThan(3);
      mine.forEach((line, i) => {
        if (i) expect(line, lines.join(" / ")).not.toBe(mine[i - 1]);
      });
    }
  });

  it("draws the slow blink's heart as an icon and every other line as text", () => {
    const made = make({ seed: 2 });
    runAwake(made, 1500);
    const hearts = made.said.filter((s) => s.heart);
    expect(hearts.length).toBeGreaterThan(0);
    expect(hearts.every((s) => s.line === HEART)).toBe(true);
    expect(made.said.filter((s) => !s.heart).every((s) => s.line !== HEART)).toBe(true);
  });
});

describe("with motion off", () => {
  it("sits still: no behaviour starts, and the pose is the still sit", () => {
    let motion = true;
    const made = make({ motion: () => motion });
    motion = false;
    made.brain.motionChanged();
    const before = made.poses.length;
    run(made, 60);
    expect(made.brain.state).toBe("sit");
    expect(made.poses.slice(before).every((pose) => pose === "snap:sit")).toBe(true);
    expect(made.cat.walkX).toBe(0);
  });

  it("answers a click with a Meow bubble that goes by itself", () => {
    const made = make({ motion: () => false });
    made.brain.click();
    expect(made.said.at(-1)).toEqual({ line: S.bubble.meow, heart: false });
    expect(made.poses.filter((pose) => !pose.startsWith("snap:"))).toEqual([]);
  });
});

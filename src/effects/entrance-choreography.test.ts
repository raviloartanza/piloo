import { gsap } from "gsap";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BUTTON_BUILD,
  BUTTON_BUILT,
  BUTTON_FRAME,
  BUTTON_LABEL,
  BUTTON_SHADOW,
  buildButton,
  handOverButton,
  takeBackButton,
  DROP_DURATION,
  fadeIn,
  ENTRANCE_EASE,
  FADE_DURATION,
  ROLL_DURATION,
  ROLL_LOCKS,
  RULE_DURATION,
  rolledText,
} from "./entrance-choreography";

const final = "14:05 · GMT+7";

describe("the digits of the clock rolling", () => {
  it("shows the real text when the roll has ended", () => {
    expect(rolledText(final, 1)).toBe(final);
  });

  it("keeps every character that is not one of the four rolling digits", () => {
    for (let progress = 0; progress < 1; progress += 0.05) {
      const text = rolledText(final, progress);
      expect(text).toHaveLength(final.length);
      expect(text.slice(2, 3)).toBe(":");
      expect(text.slice(5)).toBe(" · GMT+7");
    }
  });

  it("rolls other digits before they lock, and changes them from frame to frame", () => {
    const frames = new Set<string>();
    for (let progress = 0; progress < 0.4; progress += 0.01) {
      const text = rolledText(final, progress);
      expect(text).toMatch(/^\d\d:\d\d · GMT\+7$/);
      frames.add(text);
    }
    expect(frames.size).toBeGreaterThan(3);
  });

  it("locks the digits from left to right, and a locked digit stays", () => {
    const digitAt = [0, 1, 3, 4];
    ROLL_LOCKS.forEach((lock, order) => {
      for (let progress = lock; progress <= 1; progress += 0.01) {
        const text = rolledText(final, progress);
        expect(text[digitAt[order]], `digit ${order} at ${progress}`).toBe(final[digitAt[order]]);
      }
    });
    expect([...ROLL_LOCKS].sort((a, b) => a - b)).toEqual([...ROLL_LOCKS]);
  });
});

describe("the settings of the header's entrance", () => {
  it("keeps every part within Motion in DESIGN.md: 0.5 to 0.9 s on power3.out or expo.out", () => {
    for (const duration of [RULE_DURATION, DROP_DURATION, ROLL_DURATION, FADE_DURATION]) {
      expect(duration).toBeGreaterThanOrEqual(0.5);
      expect(duration).toBeLessThanOrEqual(0.9);
    }
    expect(["power3.out", "expo.out"]).toContain(ENTRANCE_EASE);
  });

  it("fades an element in over 0.5 s on power3.out, not over a shorter time or on a softer ease", () => {
    const target = { opacity: 1 };
    const timeline = gsap.timeline({ paused: true });
    fadeIn(timeline, target as unknown as Element, 0.1);
    timeline.seek(0.05);
    expect(target.opacity).toBe(0);
    // GSAP's power3.out is a quartic: at 0.2 s of 0.5 s it is 1 - (1 - 0.4)^4 = 0.8704, and a fade
    // of 0.2 s would be whole by now.
    timeline.seek(0.3);
    expect(target.opacity).toBeCloseTo(0.8704, 3);
    timeline.seek(0.7);
    expect(target.opacity).toBe(1);
  });
});

/** A button of plain data that notes what is done to it, in order, with the clock of `at`. */
function fakeButton(log: string[], at: () => number = () => 0) {
  const marks = new Set<string>();
  const style = {
    transition: "",
    removeProperty(name: string) {
      log.push(`remove ${name} (was ${style.transition})`);
      style.transition = "";
    },
  };
  return {
    style,
    marks,
    hasAttribute: (name: string) => marks.has(name),
    setAttribute(name: string) {
      marks.add(name);
      log.push(`mark ${name} at ${at().toFixed(6)}`);
    },
    removeAttribute(name: string) {
      marks.delete(name);
    },
  };
}

describe("a button building", () => {
  type Part = Record<string, number | string>;
  const parts = () => ({ button: fakeButton([]) as unknown as Part, label: {} as Part });
  beforeEach(() => vi.stubGlobal("getComputedStyle", () => ({ backgroundColor: "" })));
  afterEach(() => vi.unstubAllGlobals());

  it("opens its frame from a thin line, wipes its fill in, slides its label in, and drops its shadow", () => {
    const timeline = gsap.timeline({ paused: true });
    const { button, label } = parts();
    buildButton(timeline, button as unknown as HTMLElement, label as unknown as HTMLElement, 0);
    timeline.time(0);
    expect(Number(button["--g"])).toBe(0);
    expect(Number(button["--f"])).toBe(0);
    expect(Number(button["--s"])).toBe(0);
    expect(Number(label.opacity)).toBe(0);
    timeline.progress(1);
    expect(Number(button["--g"])).toBe(1);
    expect(Number(button["--f"])).toBe(1);
    expect(Number(button["--s"])).toBe(1);
    expect(Number(label.opacity)).toBe(1);
    expect(Number(label.x)).toBe(0);
  });

  it("builds in the order frame, fill, label, shadow, each starting a little after the one before", () => {
    const timeline = gsap.timeline({ paused: true });
    const { button, label } = parts();
    buildButton(timeline, button as unknown as HTMLElement, label as unknown as HTMLElement, 0.44);
    const start = (target: object, property: string) =>
      timeline.getChildren().find((tween) => (tween as gsap.core.Tween).targets().includes(target) && property in (tween as gsap.core.Tween).vars)!.startTime();
    const frame = start(button, "--g");
    const fill = start(button, "--f");
    const text = start(label, "opacity");
    const shadow = start(button, "--s");
    expect(frame).toBeCloseTo(0.44, 10);
    expect(fill).toBeGreaterThan(frame);
    expect(text).toBeGreaterThan(fill);
    expect(shadow).toBeGreaterThan(text);
    expect(BUTTON_FRAME + BUTTON_LABEL + BUTTON_SHADOW).toBeLessThanOrEqual(1.5);
  });

  it("is quicker at a higher speed", () => {
    const slow = gsap.timeline({ paused: true });
    const quick = gsap.timeline({ paused: true });
    buildButton(slow, {} as HTMLElement, {} as HTMLElement, 0);
    buildButton(quick, {} as HTMLElement, {} as HTMLElement, 0, 0.5);
    expect(quick.duration()).toBeLessThan(slow.duration());
  });
});

describe("a button handed over from its build", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is handed over once, at the instant its own last tween ends, with every part of the build at its end", () => {
    const log: string[] = [];
    const timeline = gsap.timeline({ paused: true });
    vi.stubGlobal("getComputedStyle", () => ({ backgroundColor: "" }));
    const button = fakeButton(log, () => timeline.time());
    const label: Record<string, number | string> = {};
    const target = button as unknown as HTMLElement & Record<string, number | string>;
    buildButton(timeline, target, label as unknown as HTMLElement, 0.44, 0.82);
    const ends = timeline.getChildren().map((child) => child.endTime());
    // The hand-over is the last thing the timeline does, as late as its slowest tween.
    const end = 0.44 + BUTTON_BUILD * 0.82;
    expect(Math.max(...ends)).toBeCloseTo(end, 10);
    expect(timeline.duration()).toBeCloseTo(end, 10);

    timeline.seek(end - 0.001, false);
    expect(log).toEqual([]);
    timeline.seek(end, false);
    expect(log.filter((entry) => entry.startsWith("mark"))).toEqual([`mark ${BUTTON_BUILT} at ${end.toFixed(6)}`]);
    // At that instant the build has drawn its last frame: the frame, the fill, the shadow, and the label are whole.
    expect(Number(target["--g"])).toBe(1);
    expect(Number(target["--f"])).toBe(1);
    expect(Number(target["--s"])).toBe(1);
    expect(Number(label.opacity)).toBe(1);
    expect(Number(label.x)).toBe(0);
  });

  it("never hands a button over before its own build has ended, one button after the other", () => {
    const log: string[] = [];
    const timeline = gsap.timeline({ paused: true });
    vi.stubGlobal("getComputedStyle", () => ({ backgroundColor: "" }));
    const first = fakeButton(log, () => timeline.time());
    const second = fakeButton(log, () => timeline.time());
    buildButton(timeline, first as unknown as HTMLElement, {} as HTMLElement, 0.44, 0.82);
    buildButton(timeline, second as unknown as HTMLElement, {} as HTMLElement, 0.54, 0.82);
    timeline.seek(0.54 + BUTTON_BUILD * 0.82 - 0.01, false);
    expect(first.marks.has(BUTTON_BUILT)).toBe(true);
    expect(second.marks.has(BUTTON_BUILT)).toBe(false);
    timeline.seek(timeline.duration(), false);
    expect(second.marks.has(BUTTON_BUILT)).toBe(true);
  });

  it("takes its mark and computes its style with no transition, so no fill or shadow steps to a value it already has", () => {
    const log: string[] = [];
    const button = fakeButton(log);
    vi.stubGlobal("getComputedStyle", (element: typeof button) => {
      log.push(`style with transition ${JSON.stringify(element.style.transition)} and ${element.marks.has(BUTTON_BUILT) ? "the mark" : "no mark"}`);
      return { backgroundColor: "" };
    });
    handOverButton(button as unknown as HTMLElement);
    expect(log).toEqual([
      `mark ${BUTTON_BUILT} at 0.000000`,
      'style with transition "none" and the mark',
      "remove transition (was none)",
    ]);
    // A second hand-over, from the final state after the timeline's own, changes nothing.
    handOverButton(button as unknown as HTMLElement);
    expect(log).toHaveLength(3);
  });

  it("goes back to the start of its build when taken back", () => {
    const button = fakeButton([]);
    vi.stubGlobal("getComputedStyle", () => ({ backgroundColor: "" }));
    handOverButton(button as unknown as HTMLElement);
    expect(button.marks.has(BUTTON_BUILT)).toBe(true);
    takeBackButton(button as unknown as HTMLElement);
    expect(button.marks.has(BUTTON_BUILT)).toBe(false);
  });
});

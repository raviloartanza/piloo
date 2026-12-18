import { gsap } from "gsap";
import { describe, expect, it } from "vitest";
import {
  BUTTON_FRAME,
  BUTTON_LABEL,
  BUTTON_SHADOW,
  buildButton,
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

describe("a button building", () => {
  type Part = Record<string, number | string>;
  const parts = () => ({ button: {} as Part, label: {} as Part });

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

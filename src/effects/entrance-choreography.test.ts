import { gsap } from "gsap";
import { describe, expect, it } from "vitest";
import {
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

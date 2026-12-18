import { describe, expect, it } from "vitest";
import { frameText, scheduleFor } from "./text-scramble";

/** A repeatable stand-in for `Math.random`. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

describe("a label scrambling", () => {
  const text = "Projects";
  const plan = scheduleFor(text.length, 420, seeded(1));

  it("plans every character to start in the first 40% of the time and to be done inside it", () => {
    for (let at = 0; at < text.length; at++) {
      expect(plan.start[at]).toBeGreaterThanOrEqual(0);
      expect(plan.start[at]).toBeLessThan(420 * 0.4);
      expect(plan.end[at]).toBeGreaterThan(plan.start[at]);
      expect(plan.end[at]).toBeLessThan(420);
    }
  });

  it("keeps the length of the text in every frame, so the box keeps its size", () => {
    const random = seeded(2);
    const last: (string | null)[] = new Array(text.length).fill(null);
    for (let elapsed = 0; elapsed <= 420; elapsed += 16) {
      expect(frameText(text, elapsed, plan, last, random).text).toHaveLength(text.length);
    }
  });

  it("shows the exact final text once every character has resolved, and says it is done", () => {
    const last: (string | null)[] = new Array(text.length).fill(null);
    expect(frameText(text, 420, plan, last, seeded(3))).toEqual({ text, done: true });
  });

  it("is not done while a character is still changing, and shows other glyphs then", () => {
    const random = seeded(4);
    const last: (string | null)[] = new Array(text.length).fill(null);
    const middle = frameText(text, 150, plan, last, random);
    expect(middle.done).toBe(false);
    expect(middle.text).not.toBe(text);
  });

  it("never changes a space", () => {
    const spaced = "Open now";
    const spacedPlan = scheduleFor(spaced.length, 420, seeded(5));
    const last: (string | null)[] = new Array(spaced.length).fill(null);
    const random = seeded(6);
    for (let elapsed = 0; elapsed <= 420; elapsed += 20) {
      expect(frameText(spaced, elapsed, spacedPlan, last, random).text[4]).toBe(" ");
    }
  });

  it("draws only glyphs of the page's own set, as text", () => {
    const last: (string | null)[] = new Array(text.length).fill(null);
    const random = seeded(7);
    const seen = new Set<string>();
    for (let elapsed = 0; elapsed < 420; elapsed += 8) {
      for (const char of frameText(text, elapsed, plan, last, random).text) seen.add(char);
    }
    for (const char of seen) expect(char).toMatch(/[A-Za-z0-9<>/_\-=+*#%@[\]{}$&:;]/);
  });
});

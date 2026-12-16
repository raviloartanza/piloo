import { describe, expect, it } from "vitest";
import { DURATION, GLYPHS, planScramble, scrambledText } from "./text-scramble";

/** A repeatable stand-in for `Math.random`. */
const seeded = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

const text = "Projects";
const plan = planScramble(text, seeded(7));
const ms = DURATION * 1000;

describe("the scramble's settings", () => {
  it("runs about 0.5 to 1 s, timed in milliseconds", () => {
    expect(DURATION).toBeGreaterThanOrEqual(0.5);
    expect(DURATION).toBeLessThanOrEqual(1);
  });

  it("plans every character inside the duration, each one starting before it ends", () => {
    for (let run = 0; run < 50; run++) {
      for (const { start, end } of planScramble(text, seeded(run))) {
        expect(start).toBeGreaterThanOrEqual(0);
        expect(end).toBeGreaterThan(start);
        expect(end).toBeLessThanOrEqual(ms);
      }
    }
  });
});

describe("the text during a scramble", () => {
  it("is the label's own text before any character has started, and from the end on", () => {
    // The first frame of a loop can be stamped a hair before the start, so a negative time counts too.
    expect(scrambledText(text, plan, -5)).toBe(text);
    expect(scrambledText(text, plan, ms)).toBe(text);
    expect(scrambledText(text, plan, ms * 3)).toBe(text);
  });

  it("keeps its length, and shows only glyphs from the set where it is not its own text", () => {
    for (let elapsed = 0; elapsed <= ms; elapsed += 7) {
      const shown = scrambledText(text, plan, elapsed);
      expect(shown).toHaveLength(text.length);
      [...shown].forEach((char, index) => {
        if (char !== text[index]) expect(GLYPHS).toContain(char);
      });
    }
  });

  it("scrambles in the middle of the run, and the text is not its own then", () => {
    const seen = new Set<string>();
    for (let elapsed = ms * 0.3; elapsed < ms * 0.7; elapsed += 5) seen.add(scrambledText(text, plan, elapsed));
    expect(seen.size).toBeGreaterThan(3);
    expect([...seen].some((shown) => shown !== text)).toBe(true);
  });

  it("resolves a character at its end and keeps it", () => {
    plan.forEach(({ end }, index) => {
      for (let elapsed = end; elapsed <= ms; elapsed += 11) {
        expect(scrambledText(text, plan, elapsed)[index], `character ${index} at ${elapsed}`).toBe(text[index]);
      }
    });
  });

  it("resolves the characters one by one, not all at once", () => {
    const ends = [...new Set(plan.map(({ end }) => Math.round(end)))];
    expect(ends.length).toBeGreaterThan(3);
  });

  it("keeps the spaces of a text with more than one word", () => {
    const words = "Open for work";
    const wordsPlan = planScramble(words, seeded(3));
    for (let elapsed = 0; elapsed <= ms; elapsed += 9) {
      const shown = scrambledText(words, wordsPlan, elapsed);
      expect(shown[4]).toBe(" ");
      expect(shown[8]).toBe(" ");
    }
  });

  it("holds one glyph for 50 ms and changes it after", () => {
    const flat = [...text].map(() => ({ start: 0, end: ms }));
    expect(scrambledText(text, flat, 100)).toBe(scrambledText(text, flat, 140));
    expect(scrambledText(text, flat, 100)).not.toBe(scrambledText(text, flat, 150));
  });
});

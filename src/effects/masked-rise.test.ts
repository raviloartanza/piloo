import { describe, expect, it } from "vitest";
import { gsap } from "./motion-engine";
import { LETTER_DURATION, LETTER_FROM, LETTER_STAGGER, riseLetters, SHADOW_DURATION, SHADOW_LAG } from "./masked-rise";

type Target = Record<string, number>;
const letters = (count: number): Target[] => Array.from({ length: count }, () => ({}));

describe("Masked Rise on the hero name", () => {
  it("raises each letter from below its mask over 0.7 s, 55 ms after the one before", () => {
    const timeline = gsap.timeline({ paused: true });
    const parts = letters(5);
    riseLetters(timeline, parts as unknown as HTMLElement[], {} as HTMLElement, 0.04);
    timeline.time(0);
    // At the start every letter waits below its mask.
    expect(parts.every((letter) => letter.yPercent === LETTER_FROM)).toBe(true);
    // The first letter has landed once its 0.7 s are up; the last one starts 4 × 55 ms later.
    timeline.time(0.04 + LETTER_DURATION);
    expect(parts[0].yPercent).toBe(0);
    expect(parts[4].yPercent).toBeGreaterThan(0);
    timeline.time(0.04 + LETTER_DURATION + 4 * LETTER_STAGGER);
    expect(parts.every((letter) => letter.yPercent === 0)).toBe(true);
  });

  it("slides the shadow out once the last letter has started, over 0.5 s", () => {
    const timeline = gsap.timeline({ paused: true });
    const word = {} as Target;
    riseLetters(timeline, letters(5) as unknown as HTMLElement[], word as unknown as HTMLElement, 0);
    const [shadow] = timeline.getTweensOf(word);
    expect(shadow.startTime()).toBeCloseTo(4 * LETTER_STAGGER + SHADOW_LAG, 10);
    expect(shadow.duration()).toBeCloseTo(SHADOW_DURATION, 10);
    timeline.time(0);
    expect(Number(word["--sh"])).toBe(0);
    timeline.time(shadow.endTime());
    expect(Number(word["--sh"])).toBe(1);
  });
});

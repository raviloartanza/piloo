import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { describe, expect, it } from "vitest";
import { gsap } from "./motion-engine";
import { GLYPHS, HOVER_DURATION, SECTION_DURATION, scrambleTween, SHUFFLE_SHARE } from "./text-scramble";

// The motion engine registers the plugin in a browser; GSAP registers none without a window, unless
// the plugin says it may run headless, as it may here, on a stand-in for an element.
gsap.registerPlugin({ ...ScrambleTextPlugin, headless: true });

/** What the plugin reads and writes of an element: its text, and its markup (it writes that). */
function fakeElement(text: string) {
  return { nodeType: 1, textContent: text, innerHTML: text };
}

/** A tween held at rest, so a test sets its progress and reads what the plugin wrote. */
function held(from: string, to: string, duration = SECTION_DURATION) {
  const element = fakeElement(from);
  const tween = gsap.to(element, { ...scrambleTween(to, duration), paused: true });
  return { element, tween };
}

describe("the scramble's settings", () => {
  it("takes the time the design gives: 0.42 s for the section name, 0.48 s for a label on hover", () => {
    expect(scrambleTween("Projects", SECTION_DURATION).duration).toBe(0.42);
    expect(scrambleTween("Projects", HOVER_DURATION).duration).toBe(0.48);
  });

  it("shuffles first, and resolves the characters within the rest of the time", () => {
    const { duration, scrambleText } = scrambleTween("Projects", 0.5);
    expect(scrambleText.revealDelay).toBeCloseTo(0.5 * SHUFFLE_SHARE);
    expect(scrambleText.revealDelay).toBeGreaterThan(0);
    expect(scrambleText.revealDelay).toBeLessThan(duration);
  });

  it("keeps the final length from the first frame, so the box keeps its size", () => {
    expect(scrambleTween("Projects", 0.5).scrambleText.tweenLength).toBe(false);
  });

  it("draws no glyph that is markup, because the plugin writes its output as markup", () => {
    for (const markup of ["<", ">", "&"]) expect(GLYPHS).not.toContain(markup);
  });
});

describe("a label scrambling, run by the plugin", () => {
  it("shows its own text at the start, and the exact final text at the end", () => {
    const { element, tween } = held("Home", "Projects");
    tween.progress(0);
    expect(element.innerHTML).toBe("Home");
    tween.progress(1);
    expect(element.innerHTML).toBe("Projects");
  });

  it("keeps the length of the final text in every frame, and draws only glyphs of the set or its own letters", () => {
    const { element, tween } = held("Home", "Contacts");
    // Frames between the first one, which is the old text, and the last, which is the new one.
    for (let progress = 0.03; progress < 1; progress += 0.05) {
      tween.progress(progress);
      expect(element.innerHTML, `at ${progress}`).toHaveLength("Contacts".length);
      for (const char of element.innerHTML) expect(GLYPHS + "Contacts", `at ${progress}`).toContain(char);
    }
  });

  it("resolves from the left, one character after another, and never takes a resolved one back", () => {
    const { element, tween } = held("Home", "Contacts");
    let resolved = 0;
    for (let progress = 0; progress <= 1; progress += 0.02) {
      tween.progress(progress);
      let now = 0;
      while (now < "Contacts".length && element.innerHTML[now] === "Contacts"[now]) now++;
      expect(now, `at ${progress}`).toBeGreaterThanOrEqual(resolved);
      resolved = now;
    }
    expect(resolved).toBe("Contacts".length);
  });

  it("is still shuffling, not yet resolving, in its first share of the time", () => {
    const { element, tween } = held("Projects", "Projects", 1);
    tween.progress(SHUFFLE_SHARE / 2);
    expect(element.innerHTML).not.toBe("Projects");
  });
});

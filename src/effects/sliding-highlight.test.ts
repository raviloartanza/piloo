import { describe, expect, it, vi } from "vitest";
import type { Edges } from "./highlight-geometry";
import { GROW, moveBlock, RETRACT, SLIDE_LEAD, SLIDE_TRAIL, TRAIL_DELAY, type Move } from "./sliding-highlight";

/** The timeline of a move, paused so a test can read it at any time. */
function move(from: Edges, to: Edges, kind: Move) {
  const edges = { ...from };
  const update = vi.fn();
  const complete = vi.fn();
  const timeline = moveBlock(edges, to, kind, update, complete).pause();
  return { edges, timeline, update, complete };
}

/** The two edges alone: GSAP puts a cache of its own on whatever it tweens. */
const at = ({ left, right }: Edges) => ({ left, right });

const tweens = (timeline: gsap.core.Timeline) =>
  timeline.getChildren(false).map((tween) => ({
    start: tween.startTime(),
    duration: tween.duration(),
    ease: (tween as gsap.core.Tween).vars.ease,
  }));

describe("the settings of DESIGN.md (Effects, Sliding Highlight)", () => {
  it("grows in 0.45 s, slides 0.32 s leading and 0.36 s trailing after 0.09 s, and retracts over 0.4 s", () => {
    expect([GROW, SLIDE_LEAD, SLIDE_TRAIL, TRAIL_DELAY, RETRACT]).toEqual([0.45, 0.32, 0.36, 0.09, 0.4]);
  });
});

describe("the block growing", () => {
  const from = { left: 0, right: 0 };
  const to = { left: 100, right: 180 };

  it("is one tween of 0.45 s on expo.out", () => {
    expect(tweens(move(from, to, "grow").timeline)).toEqual([{ start: 0, duration: 0.45, ease: "expo.out" }]);
  });

  it("starts at the item's left edge with no width, and the right edge goes to the item's right edge", () => {
    const { edges, timeline } = move(from, to, "grow");
    expect(at(edges)).toEqual({ left: 100, right: 100 });
    timeline.seek(0.1);
    expect(edges.left).toBe(100);
    expect(edges.right).toBeGreaterThan(100);
    expect(edges.right).toBeLessThan(180);
    timeline.seek(0.45);
    expect(at(edges)).toEqual(to);
  });

  it("draws each frame it moves, and says when it is done", () => {
    const { timeline, update, complete } = move(from, to, "grow");
    // `false` lets the timeline fire its events, which a seek otherwise suppresses.
    timeline.seek(0.2, false);
    expect(update).toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
    timeline.seek(0.45, false);
    expect(complete).toHaveBeenCalledTimes(1);
  });
});

describe("the block sliding to the next item", () => {
  it("moves the leading edge in 0.32 s on expo.out, and the trailing edge 0.09 s later in 0.36 s on power3.out", () => {
    const { timeline } = move({ left: 100, right: 180 }, { left: 250, right: 330 }, "slide");
    expect(tweens(timeline)).toEqual([
      { start: 0, duration: 0.32, ease: "expo.out" },
      { start: 0.09, duration: 0.36, ease: "power3.out" },
    ]);
    expect(timeline.duration()).toBeCloseTo(0.45, 10);
  });

  it("to the right: the right edge leads, so the block stretches before it settles", () => {
    const { edges, timeline } = move({ left: 100, right: 180 }, { left: 250, right: 330 }, "slide");
    timeline.seek(0.05);
    expect(edges.right).toBeGreaterThan(180);
    expect(edges.left).toBe(100);
    timeline.seek(0.2);
    expect(edges.right - edges.left).toBeGreaterThan(80);
    timeline.seek(0.45);
    expect(at(edges)).toEqual({ left: 250, right: 330 });
  });

  it("to the left: the left edge leads", () => {
    const { edges, timeline } = move({ left: 250, right: 330 }, { left: 100, right: 180 }, "slide");
    timeline.seek(0.05);
    expect(edges.left).toBeLessThan(250);
    expect(edges.right).toBe(330);
    timeline.seek(0.45);
    expect(at(edges)).toEqual({ left: 100, right: 180 });
  });

  it("tweens the two edges as numbers, never the left, width, or background of an element", () => {
    const { timeline } = move({ left: 100, right: 180 }, { left: 250, right: 330 }, "slide");
    const properties = timeline
      .getChildren(false)
      .flatMap((tween) => Object.keys((tween as gsap.core.Tween).vars).filter((key) => !["duration", "ease", "delay", "overwrite", "parent"].includes(key)));
    expect(properties.sort()).toEqual(["left", "right"]);
  });
});

describe("the block retracting when the hero is back in view", () => {
  const from = { left: 250, right: 330 };

  it("is one tween of 0.4 s on an in-out ease", () => {
    expect(tweens(move(from, from, "retract").timeline)).toEqual([{ start: 0, duration: 0.4, ease: "power3.inOut" }]);
  });

  it("sweeps the right edge back to the left edge, which stays where it is", () => {
    const { edges, timeline } = move(from, from, "retract");
    timeline.seek(0.2);
    expect(edges.left).toBe(250);
    expect(edges.right).toBeGreaterThan(250);
    expect(edges.right).toBeLessThan(330);
    timeline.seek(0.4);
    expect(at(edges)).toEqual({ left: 250, right: 250 });
  });
});

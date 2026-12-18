import { describe, expect, it } from "vitest";
import { gsap } from "./motion-engine";
import { drawFrame, HANDOVER, SIDE_APART, SIDE_DURATION } from "./line-drawing";

const strips = () => [{}, {}, {}, {}];

describe("Line Drawing, the frame form", () => {
  it("draws the four sides clockwise, 0.11 s apart, each in 0.5 s", () => {
    expect(SIDE_APART).toBe(0.11);
    expect(SIDE_DURATION).toBe(0.5);
    const timeline = gsap.timeline({ paused: true });
    const sides = strips();
    drawFrame(timeline, sides, 0);
    const drawn = timeline.getChildren(false).filter((tween) => tween.targets().length === 1);
    expect(drawn.map((tween) => tween.startTime())).toEqual([0, 0.11, 0.22, 0.33].map((t) => expect.closeTo(t, 5)));
    expect(drawn.map((tween) => tween.duration())).toEqual([0.5, 0.5, 0.5, 0.5]);
  });

  it("starts the top from the left, the right from the top, the bottom from the right, the left from the bottom", () => {
    // Each side scales in along its own edge: the top and the bottom by x, the right and the left by y.
    const timeline = gsap.timeline({ paused: true });
    const sides = strips();
    drawFrame(timeline, sides, 0);
    const props = sides.map((side) => timeline.getChildren(false).find((tween) => tween.targets()[0] === side)!.vars);
    expect(props.map((vars) => Object.keys(vars.startAt ?? vars).find((key) => key.startsWith("scale")))).toEqual([
      "scaleX",
      "scaleY",
      "scaleX",
      "scaleY",
    ]);
  });

  it("is whole when the last side has drawn, then the strips fade over 0.35 s while the real border comes in", () => {
    expect(HANDOVER).toBe(0.35);
    const timeline = gsap.timeline({ paused: true });
    const sides = strips();
    const whole = drawFrame(timeline, sides, 0.2);
    expect(whole).toBeCloseTo(0.2 + 3 * 0.11 + 0.5, 5);
    const fade = timeline.getChildren(false).find((tween) => (tween.targets() as object[]).length === 4)!;
    expect(fade.startTime()).toBeCloseTo(whole, 5);
    expect(fade.duration()).toBe(0.35);
    expect(timeline.duration()).toBeCloseTo(whole + 0.35, 5);
  });

  it("takes a longer side for a larger frame", () => {
    const timeline = gsap.timeline({ paused: true });
    expect(drawFrame(timeline, strips(), 0, 0.6)).toBeCloseTo(3 * 0.11 + 0.6, 5);
  });
});

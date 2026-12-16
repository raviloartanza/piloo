import { gsap } from "gsap";
import { describe, expect, it } from "vitest";
import {
  BUTTON_FILL,
  BUTTON_FRAME,
  BUTTON_LABEL,
  BUTTON_SHADOW,
  ENTRANCE_EASE,
  RISE_DURATION,
  SLIDE_DISTANCE,
  SLIDE_DURATION,
  SLIDE_STAGGER,
  buildButton,
  riseIn,
  slideIn,
} from "./entrance-choreography";

// The parts of the Contacts panel's entrance (`DESIGN.md`, Effects, Entrance Choreography): the
// statement's lines rise, the rows slide in 56 px, 0.1 s apart, and the button builds its frame,
// fill, label, and shadow. Read from a paused timeline, never sampled from frames.

type Target = { y: number; x: number; opacity: number; scaleX: number; scaleY: number };
const target = (): Target => ({ y: 0, x: 0, opacity: 1, scaleX: 1, scaleY: 1 });
const as = (...targets: object[]) => targets as unknown as Element[];

describe("every part runs within Motion in DESIGN.md", () => {
  it("lasts 0.5 to 0.9 s, on power3.out", () => {
    for (const duration of [
      RISE_DURATION,
      SLIDE_DURATION,
      BUTTON_FRAME.duration,
      BUTTON_FILL.duration,
      BUTTON_LABEL.duration,
      BUTTON_SHADOW.duration,
    ]) {
      expect(duration).toBeGreaterThanOrEqual(0.5);
      expect(duration).toBeLessThanOrEqual(0.9);
    }
    expect(ENTRANCE_EASE).toBe("power3.out");
  });
});

describe("lines that rise", () => {
  it("start below their place, hidden, and arrive one after the other", () => {
    const [first, second] = [target(), target()];
    const timeline = gsap.timeline({ paused: true });
    riseIn(timeline, as(first, second), 0);
    timeline.seek(0);
    expect(first.opacity).toBe(0);
    expect(first.y).toBeGreaterThan(0);
    timeline.seek(RISE_DURATION * 0.5);
    // The second line has not moved far by the time the first is half way.
    expect(first.opacity).toBeGreaterThan(second.opacity);
    timeline.seek(timeline.duration());
    expect([first.y, first.opacity, second.y, second.opacity]).toEqual([0, 1, 0, 1]);
  });
});

describe("rows that slide in", () => {
  it("come from 56 px to the right, 0.1 s apart, and settle in place", () => {
    expect(SLIDE_DISTANCE).toBe(56);
    expect(SLIDE_STAGGER).toBe(0.1);
    const [first, second] = [target(), target()];
    const timeline = gsap.timeline({ paused: true });
    slideIn(timeline, as(first, second), 0);
    timeline.seek(0);
    expect([first.x, second.x]).toEqual([SLIDE_DISTANCE, SLIDE_DISTANCE]);
    expect([first.opacity, second.opacity]).toEqual([0, 0]);
    // 0.1 s in, the first has moved and the second has not begun.
    timeline.seek(SLIDE_STAGGER);
    expect(first.x).toBeLessThan(SLIDE_DISTANCE);
    expect(second.x).toBe(SLIDE_DISTANCE);
    timeline.seek(timeline.duration());
    expect([first.x, second.x, first.opacity, second.opacity]).toEqual([0, 0, 1, 1]);
    expect(timeline.duration()).toBeCloseTo(SLIDE_STAGGER + SLIDE_DURATION, 6);
  });
});

describe("a button that builds", () => {
  const parts = () => ({
    frame: { scaleY: 1, opacity: 1 },
    fill: { scaleX: 1 },
    label: [{ y: 0, opacity: 1 }],
    button: { "--btn-shadow-in": 1 },
  });
  const build = () => {
    const p = parts();
    const timeline = gsap.timeline({ paused: true });
    buildButton(timeline, { frame: p.frame, fill: p.fill, label: p.label, button: p.button } as never, 0);
    return { p, timeline };
  };

  it("opens its frame from a thin line, then wipes its fill in from the left, then the label, then the shadow", () => {
    const { p, timeline } = build();
    timeline.seek(0);
    expect(p.frame.scaleY).toBe(0);
    expect(p.fill.scaleX).toBe(0);
    expect(p.label[0].opacity).toBe(0);
    expect(p.button["--btn-shadow-in"]).toBe(0);

    // Each part starts after the one before it, and the fill is not whole when the frame is.
    const at = (time: number) => {
      timeline.seek(time);
      return {
        frame: p.frame.scaleY,
        fill: p.fill.scaleX,
        label: p.label[0].opacity,
        shadow: p.button["--btn-shadow-in"],
      };
    };
    expect(at(BUTTON_FILL.at).frame).toBeGreaterThan(0);
    expect(at(BUTTON_FILL.at).fill).toBe(0);
    expect(at(BUTTON_LABEL.at).fill).toBeGreaterThan(0);
    expect(at(BUTTON_LABEL.at).label).toBe(0);
    expect(at(BUTTON_SHADOW.at).label).toBeGreaterThan(0);
    expect(at(BUTTON_SHADOW.at).shadow).toBe(0);
  });

  it("ends with the real frame, fill, label, and shadow", () => {
    const { p, timeline } = build();
    timeline.seek(timeline.duration());
    expect([p.frame.scaleY, p.frame.opacity, p.fill.scaleX, p.label[0].opacity, p.label[0].y, p.button["--btn-shadow-in"]]).toEqual([
      1, 1, 1, 1, 0, 1,
    ]);
  });
});

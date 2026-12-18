import { describe, expect, it } from "vitest";
import { gsap } from "@/effects/motion-engine";
import { buildProjectsEntrance, type EntranceCard } from "./projects-entrance";

function parts(count: number) {
  const framed: number[] = [];
  const cards: EntranceCard[] = Array.from({ length: count }, (_, i) => ({
    card: { translate: "0px 0px" },
    strips: [{}, {}, {}, {}],
    bar: { opacity: 1 },
    field: { opacity: 1 },
    art: i === 0 ? null : { reveal: 1 },
    framed: () => void framed.push(i),
  }));
  const written: [number, number][] = [];
  const ticks = Array.from({ length: 10 }, () => ({ opacity: 1 }));
  const counter = { opacity: 1 };
  return { cards, framed, written, ticks, counter, args: { cards, counter, ticks, shown: 4, total: 10, write: (c: number, t: number) => void written.push([c, t]) } };
}

const at = (timeline: gsap.core.Timeline, seconds: number) => {
  timeline.seek(seconds, false);
};

describe("the Projects entrance", () => {
  it("slides each card 90 px over 0.9 s, 0.1 s after the one before, the first five steps only", () => {
    const { cards, args } = parts(10);
    const timeline = gsap.timeline({ paused: true });
    buildProjectsEntrance(timeline, args);
    const slides = timeline.getChildren(false).filter((tween) => cards.some((c) => c.card === tween.targets()[0]));
    expect(slides).toHaveLength(10);
    expect(slides.map((tween) => tween.startTime())).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.5, 0.5, 0.5, 0.5].map((t) => expect.closeTo(t, 5)));
    expect(slides.every((tween) => tween.duration() === 0.9)).toBe(true);
    const first = slides[0].vars.startAt as { translate: string };
    expect(first.translate).toBe("90px 0px");
    expect(slides[0].vars.translate).toBe("0px 0px");
  });

  it("draws each card's frame, then brings its real border in once the frame is whole", () => {
    const { cards, framed, args } = parts(2);
    const timeline = gsap.timeline({ paused: true });
    buildProjectsEntrance(timeline, args);
    at(timeline, 0.8);
    expect(framed).toEqual([]);
    // Card 0: 3 × 0.11 + 0.5 = 0.83 s. Card 1 starts 0.1 later.
    at(timeline, 0.84);
    expect(framed).toEqual([0]);
    at(timeline, 0.94);
    expect(framed).toEqual([0, 1]);
    expect(cards).toHaveLength(2);
  });

  it("fades the header strip in 0.5 s from 0.15 s and the body in 0.6 s from 0.3 s, after the card starts", () => {
    const { cards, args } = parts(3);
    const timeline = gsap.timeline({ paused: true });
    buildProjectsEntrance(timeline, args);
    const second = cards[1];
    const bar = timeline.getChildren(false).find((tween) => tween.targets()[0] === second.bar)!;
    const field = timeline.getChildren(false).find((tween) => tween.targets()[0] === second.field)!;
    expect(bar.startTime()).toBeCloseTo(0.1 + 0.15, 5);
    expect(bar.duration()).toBe(0.5);
    expect(field.startTime()).toBeCloseTo(0.1 + 0.3, 5);
    expect(field.duration()).toBe(0.6);
  });

  it("types the digits of an empty slot on over 0.9 s, and leaves a filled card without any", () => {
    const { cards, args } = parts(2);
    const timeline = gsap.timeline({ paused: true });
    buildProjectsEntrance(timeline, args);
    const art = cards[1].art!;
    at(timeline, 0.1);
    expect(art.reveal).toBe(0);
    at(timeline, 0.1 + 0.35 + 0.45);
    expect(art.reveal).toBeGreaterThan(0.3);
    expect(art.reveal).toBeLessThan(0.9);
    at(timeline, 3);
    expect(art.reveal).toBe(1);
  });

  it("fades the counter in and counts it up over 0.7 s to the front slot and the total, then the ticks come on 0.04 s apart", () => {
    const { counter, ticks, written, args } = parts(1);
    const timeline = gsap.timeline({ paused: true });
    buildProjectsEntrance(timeline, args);
    at(timeline, 0.05 + 0.7);
    expect(written.at(-1)).toEqual([4, 10]);
    const fade = timeline.getChildren(false).find((tween) => tween.targets()[0] === counter)!;
    expect(fade.startTime()).toBeCloseTo(0.05, 5);
    expect(fade.duration()).toBe(0.5);
    const first = timeline.getChildren(false).find((tween) => tween.targets()[0] === ticks[0])!;
    expect(first.startTime()).toBeCloseTo(0.15, 5);
    const starts = ticks.map((tick) => timeline.getChildren(false).find((tween) => tween.targets()[0] === tick)!.startTime());
    expect(starts[1] - starts[0]).toBeCloseTo(0.04, 5);
    expect(starts[9] - starts[0]).toBeCloseTo(0.36, 5);
  });

  it("ends within about two seconds, so the section is readable and usable as it settles", () => {
    const { args } = parts(10);
    const timeline = gsap.timeline({ paused: true });
    buildProjectsEntrance(timeline, args);
    expect(timeline.duration()).toBeLessThan(2);
    expect(timeline.duration()).toBeGreaterThan(1.5);
  });
});

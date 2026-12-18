import { readFileSync } from "node:fs";
import { gsap } from "gsap";
import { describe, expect, it } from "vitest";
import { FILM_LENGTH, LOGO_PATH, buildFilm, newFilmState } from "./loader-film";

/** The film's timeline, built as the loader builds it and left paused: the schedule is read from it. */
function film() {
  const state = newFilmState();
  const timeline = gsap.timeline({ paused: true });
  buildFilm(timeline, state);
  return { timeline, state };
}

/** The tween that takes `property` of the film's state to `value`, last in time. */
function tweenTo({ timeline, state }: ReturnType<typeof film>, property: string, value: number) {
  const found = timeline
    .getTweensOf(state.camera)
    .filter((tween) => (tween.vars as Record<string, unknown>)[property] === value)
    .sort((a, b) => a.startTime() - b.startTime());
  expect(found.length, `a tween of ${property} to ${value}`).toBeGreaterThan(0);
  return found[found.length - 1];
}

describe("the loader's film, read from its timeline", () => {
  it("lets the droplet hit at 0.96 s", () => {
    expect(film().timeline.labels.hit).toBe(0.96);
  });

  it("clicks the first cell at 1.88 s", () => {
    expect(film().timeline.labels.click).toBe(1.88);
  });

  it("sinks the field to Black from 5.30 to 5.85 s", () => {
    const sink = tweenTo(film(), "fd", 0);
    expect(sink.startTime()).toBeCloseTo(5.3, 9);
    expect(sink.endTime()).toBeCloseTo(5.85, 9);
  });

  it("holds the finished logo from 5.85 to 6.65 s", () => {
    const { timeline, state } = film();
    expect(timeline.labels.hold).toBe(5.85);
    // The hold is the time between the sink's end and the fade's start, in which nothing of the logo changes.
    const sink = tweenTo({ timeline, state }, "fd", 0);
    const fade = tweenTo({ timeline, state }, "lo", 0);
    expect(sink.endTime()).toBeCloseTo(timeline.labels.hold, 9);
    expect(fade.startTime()).toBeCloseTo(6.65, 9);
    expect(fade.startTime() - timeline.labels.hold).toBeCloseTo(0.8, 9);
  });

  it("fades the whole logo out from 6.65 to 7.45 s", () => {
    const fade = tweenTo(film(), "lo", 0);
    expect(fade.startTime()).toBeCloseTo(6.65, 9);
    expect(fade.endTime()).toBeCloseTo(7.45, 9);
    expect(fade.vars.ease).toBe("sine.inOut");
  });

  it("is 7.8 s long", () => {
    expect(film().timeline.duration()).toBe(7.8);
    expect(FILM_LENGTH).toBe(7.8);
  });

  it("holds no tween that is still moving once the film has run to its length", () => {
    const { timeline, state } = film();
    timeline.time(FILM_LENGTH);
    expect(state.camera.lo).toBe(0);
    expect(state.camera.fd).toBe(0);
    expect(state.camera.z).toBe(1);
    expect(state.camera.r).toBe(0);
  });
});

describe("the logo it builds", () => {
  it("is the path of the logo file, unchanged", () => {
    const file = readFileSync(new URL("../../public/piloo_white.svg", import.meta.url), "utf8");
    expect(file).toContain(`d="${LOGO_PATH}"`);
  });

  it("is drawn as nine pieces: seven whole cells and two chamfer wedges", () => {
    const { state } = film();
    expect(state.pieces).toHaveLength(9);
  });
});

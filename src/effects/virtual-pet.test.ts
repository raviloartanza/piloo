import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gsap } from "./motion-engine";
import {
  buildHop,
  cancelHop,
  catWhole,
  petFx,
  playHop,
  registerCat,
  resetPet,
  settlePet,
  type PetCat,
  type PetFx,
} from "./virtual-pet";

const VOXEL = 8;

/** A cat in the scene that records what the hop asks of it. */
function fakeCat() {
  const calls: string[] = [];
  const cat: PetCat = {
    snapPose: (name) => void calls.push(`snap ${name}`),
    setPose: (name) => {
      calls.push(`pose ${name}`);
      return 0.3;
    },
    voxel: () => VOXEL,
    sit: () => void calls.push("sit"),
  };
  return { cat, calls };
}

const whole = (fx: PetFx) => fx.show === 1 && fx.dy === 0 && fx.sx === 1 && fx.sy === 1 && fx.landed;

/** The window's width as the page asks about it: the cat exists from 1024 px. */
let wide = true;

beforeEach(() => {
  wide = true;
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: wide, media: query }));
  resetPet();
});

afterEach(() => vi.unstubAllGlobals());

/** The hop that is playing, as the timeline its tweens belong to. */
const playingHop = () => gsap.getTweensOf(petFx)[0]?.parent as gsap.core.Timeline | undefined;

describe("the hop-in", () => {
  it("fades the cat in above its place, lands it in 0.2 s, squashes, rebounds, settles, and lets it act from 0.6 s", () => {
    const fx: PetFx = { show: 1, dy: 0, sx: 1, sy: 1, landed: true };
    const { cat, calls } = fakeCat();
    const timeline = gsap.timeline({ paused: true });
    buildHop(timeline, fx, cat, VOXEL);

    // The start state is set as the hop is built.
    expect(fx).toMatchObject({ show: 0, dy: -72, sx: 1, sy: 1, landed: false });
    expect(calls).toEqual(["snap hopA"]);

    timeline.time(0.14);
    expect(fx.show).toBe(1);
    expect(fx.dy).toBeLessThan(0);

    timeline.time(0.2);
    expect(fx.dy).toBe(0);
    expect(calls).toContain("pose down");
    expect(fx.landed).toBe(false);

    // The squash is deepest at 0.27 s, the rebound a little past rest by 0.39 s, and it is at rest by 0.55 s.
    timeline.time(0.27);
    expect(fx.sx).toBeCloseTo(1.17, 5);
    expect(fx.sy).toBeCloseTo(0.74, 5);
    expect(calls.at(-1)).toBe("pose sit");
    timeline.time(0.39);
    expect(fx.sx).toBeCloseTo(0.97, 5);
    expect(fx.sy).toBeCloseTo(1.05, 5);
    timeline.time(0.55);
    expect(fx.sx).toBe(1);
    expect(fx.sy).toBe(1);
    expect(fx.landed).toBe(false);

    timeline.time(0.6);
    expect(whole(fx)).toBe(true);
    expect(timeline.duration()).toBeCloseTo(0.6, 5);
  });
});

describe("the cat's entrance, once per visit", () => {
  it("plays once, when the hero asks for it, and never again", () => {
    const { cat, calls } = fakeCat();
    registerCat(cat);
    const context = gsap.context(() => {});
    playHop(context);
    expect(calls).toEqual(["snap hopA"]);
    expect(petFx.show).toBe(0);
    // A replay of the hero (scrolling back to it) asks again, and the cat is left where it is.
    calls.length = 0;
    playHop(context);
    expect(calls).toEqual([]);
    context.revert();
  });

  it("waits for a cat that has not loaded, and hops in when it has", () => {
    const context = gsap.context(() => {});
    playHop(context);
    // The hero's own end does not give up on a cat still to come.
    settlePet();
    expect(whole(petFx)).toBe(false);
    const { cat, calls } = fakeCat();
    registerCat(cat);
    expect(calls).toEqual(["snap hopA"]);
    context.revert();
  });

  it("plays its whole hop when the cat loads late, though the hero's own end comes in the middle of it", () => {
    const context = gsap.context(() => {});
    playHop(context);
    const { cat, calls } = fakeCat();
    registerCat(cat);
    const hop = playingHop()!;
    expect(hop).toBeDefined();
    hop.time(0.15);
    expect(petFx.show).toBe(1);
    expect(petFx.dy).toBeLessThan(0);
    // The hero's timeline ends now: its final state runs.
    settlePet();
    expect(whole(petFx)).toBe(false);
    expect(petFx.dy).toBeLessThan(0);
    expect(calls).not.toContain("sit");
    expect(playingHop()).toBe(hop);
    // The hop goes on to its landing, and is whole.
    hop.progress(1);
    expect(whole(petFx)).toBe(true);
    expect(calls).toEqual(["snap hopA", "pose down", "pose sit"]);
    context.revert();
  });

  it("makes the cat whole at the hero's end when a revert killed the hop that was playing", () => {
    const { cat } = fakeCat();
    registerCat(cat);
    const context = gsap.context(() => {});
    playHop(context);
    playingHop()!.time(0.15);
    // FX goes off or the preference changes: the context's revert kills the hop and puts its values back to its start.
    context.revert();
    expect(whole(petFx)).toBe(false);
    settlePet();
    expect(whole(petFx)).toBe(true);
  });

  it("ends the hop for the visit when the window is narrower than 1024 px, and a cat that comes later sits whole", () => {
    wide = false;
    const context = gsap.context(() => {});
    playHop(context);
    expect(whole(petFx)).toBe(true);
    // The window is widened, long after the hero's entrance: the cat loads and sits, with no hop.
    wide = true;
    const { cat, calls } = fakeCat();
    registerCat(cat);
    expect(calls).toEqual(["sit"]);
    expect(whole(petFx)).toBe(true);
    expect(gsap.getTweensOf(petFx)).toHaveLength(0);
    // And a replay of the hero does not hop it either.
    playHop(context);
    expect(calls).toEqual(["sit"]);
    context.revert();
  });

  it("does not wait for a cat any more once the hero's setup ends", () => {
    const context = gsap.context(() => {});
    playHop(context);
    cancelHop(context);
    const { cat, calls } = fakeCat();
    registerCat(cat);
    expect(calls).toEqual([]);
  });

  it("makes the cat whole at once when motion goes off, the hero is jumped past or an error ends the entrance", () => {
    const { cat, calls } = fakeCat();
    registerCat(cat);
    const context = gsap.context(() => {});
    playHop(context);
    expect(whole(petFx)).toBe(false);
    expect(gsap.getTweensOf(petFx).length).toBeGreaterThan(0);
    catWhole();
    expect(whole(petFx)).toBe(true);
    expect(calls.at(-1)).toBe("sit");
    // And the hop does not finish later, over the whole cat.
    expect(gsap.getTweensOf(petFx)).toHaveLength(0);
    context.revert();
  });

  it("comes back whole after a revert of the motion context, however long after the hop ended", () => {
    const { cat, calls } = fakeCat();
    registerCat(cat);
    // A hop made in a context, run to its end.
    const context = gsap.context(() => {});
    context.add(() => {
      const timeline = gsap.timeline({ paused: true });
      buildHop(timeline, petFx, cat, VOXEL);
      timeline.progress(1);
    });
    expect(whole(petFx)).toBe(true);
    // FX is switched off: the context's revert puts every tweened value back to the hop's start.
    context.revert();
    expect(whole(petFx), "the revert is what the hero must answer").toBe(false);
    calls.length = 0;
    // The hero's final state, which a setup with motion off runs at once.
    catWhole();
    expect(whole(petFx)).toBe(true);
    expect(calls).toEqual(["sit"]);
    // FX is switched on again: the hero plays again, the cat's hop is not part of it, and nothing changes.
    calls.length = 0;
    playHop(gsap.context(() => {}));
    expect(calls).toEqual([]);
    expect(whole(petFx)).toBe(true);
  });
});

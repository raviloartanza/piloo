import { CAT_WIDTH } from "../background/cat/width";
import { gsap } from "./motion-engine";

// Virtual Pet (TOOLKIT.md; DESIGN.md, Effects): the voxel cat of the hero. Its model, rig, and
// behaviours are drawn and run in the background's scene (`src/background/cat/`), and only on the
// laptop; this module is what the page owns of it and the main bundle carries: the hop-in and the
// cat's plain entrance state. The button over the cat and its bubble load with the cat (`stage.ts`).

// The hop-in, in seconds on its own timeline, which starts 0.4 s into the hero's (the reference's
// timing): the cat fades in some voxels above its place, falls, squashes on landing, rebounds, and
// settles into a sit. It touches down at 0.2 s, has settled by 0.45 s, and may begin its behaviours
// from 0.6 s.
/** The hero's timeline gets to this second before the hop starts. */
export const HOP_AT = 0.4;
/** The cat fades in (0 to 1 of its voxels) over this long. */
const FADE = 0.14;
/** The fall takes this long, from this many voxels above its place. */
const FALL = 0.2;
const FALL_VOXELS = 9;
/** The squash on landing: the cat is this much wide and high (1 is its size) for this long, and the pose it lands in. */
const SQUASH = { x: 1.17, y: 0.74, time: 0.07 };
/** Then it rebounds a little past rest, and settles. */
const REBOUND = { x: 0.97, y: 1.05, time: 0.12 };
const SETTLE = 0.16;
/** The seconds, on the hop's timeline, at which each part begins. */
const AT = { fade: 0, fall: 0, down: 0.15, squash: 0.2, rebound: 0.27, sit: 0.27, settle: 0.39, landed: 0.6 };
/** The blend into the landing pose and into the sit (s). */
const DOWN_BLEND = 0.1;
const SIT_BLEND = 0.42;

/** The cat's entrance, as plain values a timeline tweens: how much of it is drawn, its lift above its place (px, negative is up), its squash, and whether it has landed. */
export type PetFx = { show: number; dy: number; sx: number; sy: number; landed: boolean };

const WHOLE: PetFx = { show: 1, dy: 0, sx: 1, sy: 1, landed: true };
/** Before its hop the cat is not drawn. */
export const petFx: PetFx = { show: 0, dy: 0, sx: 1, sy: 1, landed: false };

/** What the hop asks of the cat in the scene. */
export type PetPoses = {
  snapPose(name: string): void;
  setPose(name: string, duration?: number): number;
};

/**
 * The hop-in, added to `timeline` from second 0: the reference's timing, on the plain values of `fx`.
 * `voxel` is the cat's voxel size (px). The start state is set at once, not by the timeline's first
 * frame, so the cat is never drawn whole for a frame before it hops.
 */
export function buildHop(timeline: gsap.core.Timeline, fx: PetFx, poses: PetPoses, voxel: number) {
  fx.show = 0;
  fx.dy = -Math.round(voxel * FALL_VOXELS);
  fx.sx = fx.sy = 1;
  fx.landed = false;
  poses.snapPose("hopA");
  return timeline
    .to(fx, { show: 1, duration: FADE, ease: "power1.out" }, AT.fade)
    .to(fx, { dy: 0, duration: FALL, ease: "power2.in" }, AT.fall)
    .call(() => void poses.setPose("down", DOWN_BLEND), [], AT.down)
    .to(fx, { sx: SQUASH.x, sy: SQUASH.y, duration: SQUASH.time, ease: "power2.out" }, AT.squash)
    .to(fx, { sx: REBOUND.x, sy: REBOUND.y, duration: REBOUND.time, ease: "power2.out" }, AT.rebound)
    .call(() => void poses.setPose("sit", SIT_BLEND), [], AT.sit)
    .to(fx, { sx: 1, sy: 1, duration: SETTLE, ease: "power2.inOut" }, AT.settle)
    .call(
      () => {
        fx.landed = true;
      },
      [],
      AT.landed,
    );
}

// ---- the cat in the scene, and the hop that waits for it

/** The scene's cat, once it exists: the poses, the voxel size, and what to do when the cat is made whole. */
export type PetCat = PetPoses & {
  voxel(): number;
  /** Sets the rig to a sit, and draws a frame. */
  sit(): void;
};

let cat: PetCat | null = null;
/** The hop-in plays once per visit: it is pending until it has been started. */
let hopPending = true;
let hopTimeline: gsap.core.Timeline | null = null;
let waiting: gsap.Context | null = null;

function startHop(ctx: gsap.Context) {
  hopPending = false;
  ctx.add(() => {
    const timeline = gsap.timeline({
      onComplete: () => {
        if (hopTimeline === timeline) hopTimeline = null;
      },
    });
    hopTimeline = buildHop(timeline, petFx, cat!, cat!.voxel());
  });
}

/** Whether a hop is playing: its timeline has not ended, and no kill or revert has taken it out of the tree. */
const hopRunning = () => !!hopTimeline?.parent;

/**
 * Plays the hop-in, once per visit: the hero's timeline calls it when its own clock reaches
 * `HOP_AT`. A cat that has not loaded yet (a second load in a tab has no loader to wait behind)
 * hops in when it has; until then it is not drawn. Under 1024 px no cat is coming: the hop is over
 * for this visit, and a cat that comes later, because the window was widened, sits there whole.
 * Returns nothing to undo: `cancelHop` does.
 */
export function playHop(ctx: gsap.Context) {
  if (!hopPending || waiting) return;
  if (cat) startHop(ctx);
  else if (matchMedia(CAT_WIDTH).matches) waiting = ctx;
  else catWhole();
}

/** The hero's setup ends: a hop that was waiting under its context waits no more. */
export function cancelHop(ctx: gsap.Context) {
  if (waiting === ctx) waiting = null;
}

/**
 * Puts the cat whole in its place at once, sitting, and ends the hop for this visit, even one that
 * is playing: motion is off, or nothing is to be waited for. A revert of the motion context puts the
 * plain values back to the hop's start, even long after the hop ended, so the hero's final-state and
 * reset functions make the cat whole every time, through `settlePet` (ARCHITECTURE.md, Revert).
 */
export function catWhole() {
  hopPending = false;
  waiting = null;
  hopTimeline?.kill();
  hopTimeline = null;
  gsap.killTweensOf(petFx);
  const whole = petFx.show === 1 && petFx.dy === 0 && petFx.sx === 1 && petFx.sy === 1 && petFx.landed;
  if (whole) return;
  Object.assign(petFx, WHOLE);
  cat?.sit();
}

/**
 * The hero's final state or start state: the cat is made whole, unless its hop is still waiting
 * for the cat to load (it is not drawn anyway) or is playing: a hop that has started always plays
 * whole, even when the hero's own end comes in the middle of it. A motion context's revert kills a
 * hop, and the hero's cleanup that follows it finds none running.
 */
export function settlePet() {
  if (!waiting && !hopRunning()) catWhole();
}

/** The scene has made the cat: it is whole at once if its entrance is over, or plays the hop that waited for it. */
export function registerCat(port: PetCat) {
  cat = port;
  if (waiting) {
    const ctx = waiting;
    waiting = null;
    startHop(ctx);
  } else if (petFx.landed && petFx.show === 1) port.sit();
  return () => {
    if (cat === port) cat = null;
  };
}

/** Puts the module back to a visit not yet begun (tests only). */
export function resetPet() {
  cat = null;
  hopPending = true;
  hopTimeline?.kill();
  hopTimeline = null;
  waiting = null;
  Object.assign(petFx, { show: 0, dy: 0, sx: 1, sy: 1, landed: false });
}

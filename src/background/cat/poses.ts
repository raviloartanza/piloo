import { BONE, BONES, NB } from "./model";

// The cat's poses: a pose is a transform per bone (three offsets, three turns, a scale) plus a few
// traits (how open the eyes are, how wide the mouth, how strongly the tail sways, ...). Rotations are
// written in degrees (about x roll, y yaw, z pitch; the cat faces +x, a positive turn about z lifts
// the nose or swings a leg forward; a positive yaw turns +x toward -z), offsets in design units.
// Traits that drive a repeating motion (the butt wiggle, the purr's tremble, the lick, the head
// shake, the head rub, the tail flick) are amplitudes: a pose sets the amplitude, and the motion
// itself is added on top in `rig.ts`, so each fades in and out with the blend.

/** Numbers a bone has in a pose: px py pz rx ry rz s. */
export const STRIDE = 7;

// Traits: open (eyes, 1 round and open, 0 closed), happy (the ^ ^ arcs), wide (round, wide-eyed),
// dil (pupils), mouth (jaw, 1 a yawn), tongue (put out), look (follows the pointer), tail (idle sway),
// breath, wig (butt wiggle), trem (purr tremble), flick (tail tip), lick (head bob), shake (head
// shake), rub (head rub), puff (the tail's voxels spread), blink (blinks on its own), turn (the whole
// body turned about the up axis, degrees: how it faces on a walk), walk (the gait is on), bfreq
// (breathing speed, rad/s). `happy` is 1 for the ^ ^ arcs of a purr and -1 for the downward arcs of a
// sleeping cat's closed eyes.
export type Traits = {
  open: number;
  happy: number;
  wide: number;
  dil: number;
  mouth: number;
  tongue: number;
  look: number;
  tail: number;
  breath: number;
  wig: number;
  trem: number;
  flick: number;
  lick: number;
  shake: number;
  rub: number;
  puff: number;
  blink: number;
  turn: number;
  walk: number;
  bfreq: number;
};
const DEFT: Traits = {
  open: 1, happy: 0, wide: 0, dil: 0, mouth: 0, tongue: 0, look: 1, tail: 1, breath: 0.12, wig: 0, trem: 0, flick: 0,
  lick: 0, shake: 0, rub: 0, puff: 0, blink: 1, turn: 0, walk: 0, bfreq: 1.5,
};
export const TRAITS = Object.keys(DEFT) as (keyof Traits)[];
/** A fresh copy of the traits of a cat at rest. */
export const restTraits = (): Traits => ({ ...DEFT });

type Bones = Record<string, number[]>;
type PoseDef = { b: Bones; t: Partial<Traits> };

// The tail's shapes (the five links): the rest tail rises behind the cat and hooks forward at the top.
const TAIL_Q: Bones = { tail0: [0, 0, 0, 0, 0, 14], tail1: [0, 0, 0, 0, 0, 8], tail2: [0, 0, 0, 0, 0, -4], tail3: [0, 0, 0, 0, 0, -34], tail4: [0, 0, 0, 0, 0, -48] };
const TAIL_UP: Bones = { tail0: [0, 0, 0, 0, 0, 40], tail1: [0, 0, 0, 0, 0, 14], tail2: [0, 0, 0, 0, 0, 10], tail3: [0, 0, 0, 0, 0, 6], tail4: [0, 0, 0, 0, 0, 4] };
const TAIL_WRAP: Bones = { tail0: [0, -2.4, 0, 0, -90, -20], tail1: [0, 0, 0, 0, -30, 70], tail2: [0, 0, 0, 0, -80, 70], tail3: [0, 0, 0, 0, -50, 0], tail4: [0, 0, 0, 0, -25, 0] };
const TAIL_LOW: Bones = { tail0: [0, 0, 0, 0, 0, -14], tail1: [0, 0, 0, 0, 0, -12], tail2: [0, 0, 0, 0, 0, 4] };
const FOLDED_EARS: Bones = { earN: [0, 0, 0, 0, 22, -6], earP: [0, 0, 0, 0, -22, -6] };

// The loaf: a bread loaf, belly down, the body a rounded loaf, the head upright above the chest. The
// torso is pitched forward until its tall belly lies as a long low oval (and lifted so it rests on the
// floor), the chest follows it, and the head is turned back upright and set down on the chest. The
// forelegs fold inward under the chest: each upper arm hangs from a shoulder moved forward, the
// forearm lies forward along the floor, shortened (scale .7) and drawn a little toward the middle, so
// the folded forearm and wrist show as two rounded bumps at the front base of the chest. The hind legs
// are shrunk and drawn inside the haunches, so they cannot be seen. The tail follows the near flank on
// the floor, tight against the body, its tip tucked in at the middle of the body.
const LOAF_TAIL: Bones = {
  tail0: [-1.2, -0.3, 1, 0, -78.3, 20.4], tail1: [0, 0, 0, 0, -60.3, 56.1], tail2: [0, 0, 0, 0, -47.6, 41.6], tail3: [0, 0, 0, 0, 10.2, 53.2], tail4: [0, 0, 0, 0, 21.6, 27.8],
};
const LOAF: Bones = {
  hips: [0, 0, 0], torso: [-1, 3.2, 0, 0, 0, -60], chest: [0, 0, 0, 0, 0, 18], head: [-3.9, -1.5, 0, 0, 0, 42],
  upperN: [1.4, 3.8, 1.6, 0, 0, 60], upperP: [1.4, 3.8, -1.6, 0, 0, 60], lowerN: [0, 0, 0, 0, 0, 72, 0.7], lowerP: [0, 0, 0, 0, 0, 72, 0.7],
  thighN: [0, 0, 4, 0, 0, 0, 0.55], thighP: [0, 0, -4, 0, 0, 0, 0.55], ...LOAF_TAIL,
};
// The old loaf (the sitting cat lowered, paws still out): the in-between the sleep and the wake pass through.
const LOAF_OLD: Bones = {
  hips: [0, -2.6, 0], torso: [0, -2.2, 0], chest: [0, -1.4, 0], head: [0, -1, 0, 0, 0, -4],
  upperN: [0, 1.5, 0, 0, 0, -6], upperP: [0, 1.5, 0, 0, 0, -6], lowerN: [0, 0, 0, 0, 0, -72], lowerP: [0, 0, 0, 0, 0, -72],
  thighN: [0, -0.6, 0], thighP: [0, -0.6, 0], ...TAIL_WRAP,
};

// The standing walk pose (shared by walkL and walkR).
const TAIL_BAL: Bones = { tail0: [0, 0, 0, 0, 0, 30], tail1: [0, 0, 0, 0, 0, 14], tail2: [0, 0, 0, 0, 0, 6], tail3: [0, 0, 0, 0, 0, -6], tail4: [0, 0, 0, 0, 0, -12] };
const STAND: Bones = {
  hips: [-1, 4.4, 0, 0, 0, -8], torso: [0, -2, 0, 0, 0, -14], chest: [0, -1.2, 0, 0, 0, -8], head: [0, 0, 0, 0, 0, 18],
  upperN: [0, 0, 0, 0, 0, 20], upperP: [0, 0, 0, 0, 0, 20], thighN: [0, -4.5, 0, 0, 0, -30], thighP: [0, -4.5, 0, 0, 0, -30],
  // The feet turn back flat on the floor.
  footN: [0, 0, 0, 0, 0, 30], footP: [0, 0, 0, 0, 0, 30],
  ...TAIL_BAL,
};
const STAND_T: Partial<Traits> = { walk: 1, look: 0.35, tail: 0.4, breath: 0.2 };

const DEF: Record<string, PoseDef> = {
  sit: { b: {}, t: {} },
  // Sleep: curled up, the head tucked down on the forepaws, the eyes closed in soft downward arcs, the
  // mouth shut, the ears relaxed, the tail wrapped round, a slow, deep breath. (Not the yawn: that one
  // is head up, mouth wide, ears back.)
  sleep: {
    b: {
      hips: [0, 0, 0],
      torso: [1.5, -6.5, 0, 0, 0, -12],
      chest: [3, -5.5, 0, 0, 0, -8],
      head: [1.5, -3.5, 2.2, 8, 20, -10],
      upperN: [0, -4, 3.4, 0, 0, 80], upperP: [0, -4, -1.2, 0, 0, 80],
      thighN: [0, 0, 1], thighP: [0, 0, -1],
      ...TAIL_WRAP, ...FOLDED_EARS,
    },
    t: { open: 0, happy: -1, mouth: 0, tongue: 0, look: 0, tail: 0.12, breath: 1.5, bfreq: 1.9, blink: 0 },
  },
  // Slow blink: the head dips a little, the eyes close half way.
  slow: { b: { head: [0, -0.6, 0, 0, 0, -8], torso: [0, 0, 0, 0, 0, -2] }, t: { open: 0.3, blink: 0, tail: 0.7 } },
  // Look around: the head turns and tilts one way and the other, the ears turn separately, the tail makes a question mark.
  lookA: { b: { head: [0, 0, 0, 12, 40, 4], torso: [0, 0, 0, 0, 6, 0], earN: [0, 0, 0, 0, 30, 0], earP: [0, 0, 0, 0, 8, 6], ...TAIL_Q }, t: { look: 0.1, tail: 0.5 } },
  lookB: { b: { head: [0, 0, 0, -12, -38, 5], torso: [0, 0, 0, 0, -6, 0], earN: [0, 0, 0, 0, -6, 6], earP: [0, 0, 0, 0, -30, 0], ...TAIL_Q }, t: { look: 0.1, tail: 0.5 } },
  // Groom: a forepaw to the mouth and licked, then wiped over the ear.
  groomA: {
    b: { torso: [0, -0.5, 0, 0, 0, -8], chest: [0, -0.5, 0, 0, 0, -4], head: [0, -0.5, 0, 0, 14, -12], upperN: [0, 0, 0, 0, 0, 84], lowerN: [0, 0, 0, 0, 0, 96] },
    t: { open: 0.42, tongue: 1, mouth: 0.18, lick: 1, look: 0.3, blink: 0 },
  },
  groomB: {
    b: { torso: [0, -1, 0, 0, -6, -8], head: [0, -1, 0, -16, 6, -6], upperN: [0, 0, 0, 0, 0, 98], lowerN: [0, 0, 0, 0, 0, 70], earN: [0, 0, 0, 0, 0, 0] },
    t: { open: 0.4, look: 0.1, blink: 0 },
  },
  groomC: {
    b: { torso: [0, -1, 0, 0, -6, -8], head: [0, -1, 0, -22, 6, -6], upperN: [0, 0, 0, 0, 0, 104], lowerN: [0, 0, 0, 0, 0, 108], earN: [0, 0, 0, 0, 0, -24] },
    t: { open: 0.4, look: 0.1, blink: 0 },
  },
  // Yawn: the mouth wide, the eyes squeezed shut, the ears back; then a small head shake.
  yawnA: { b: { torso: [0, 0, 0, 0, 0, 4], chest: [0, 0.5, 0, 0, 0, 6], head: [0, 0.5, 0, 0, 0, 16], earN: [0, 0, 0, 0, 32, -14], earP: [0, 0, 0, 0, -32, -14] }, t: { open: 0, mouth: 1, look: 0, tail: 0.5, blink: 0 } },
  yawnB: { b: { head: [0, 0, 0, 0, 0, -3], earN: [0, 0, 0, 0, 18, -6], earP: [0, 0, 0, 0, -18, -6] }, t: { open: 0.4, shake: 1, look: 0, blink: 0 } },
  // Stretch: front paws forward, chest down, rear up, tail high, eyes closed.
  stretchA: {
    b: {
      hips: [-1.5, 4.4, 0, 0, 0, -6], torso: [0, 0, 0, 0, 0, -14], chest: [0, -1, 0, 0, 0, -10], head: [0, -1, 0, 0, 0, 20],
      upperN: [0, 0, 0, 0, 0, 66], upperP: [0, 0, 0, 0, 0, 66], lowerN: [0, 0, 0, 0, 0, 10], lowerP: [0, 0, 0, 0, 0, 10],
      thighN: [0, 0, 0, 0, 0, -6], thighP: [0, 0, 0, 0, 0, -6], tail0: [0, 0, 0, 0, 0, 32],
    },
    t: { open: 0, mouth: 0.18, look: 0, tail: 0.4, blink: 0 },
  },
  // Loaf: a bread loaf (see LOAF above), the eyes normally open and blinking, a slow breath.
  loaf: { b: LOAF, t: { open: 1, look: 0.6, tail: 0.1, breath: 0.34, blink: 1 } },
  // Play: a crouch with the butt in the air and the tail twitching, the pupils wide, the ears forward,
  // the head on the ball (`look`: the scene aims it at the ball). The swat is a wind-up (the near
  // forepaw cocked up and back) and a strike (the paw comes down and forward, out to the side, along
  // the floor to the ball). The ball itself is physics (`ball.ts`); here it only has to be shown (scale 1).
  playA: {
    b: {
      hips: [-1, 3.6, 0, 0, 0, -4], torso: [0, -3.5, 0, 0, 0, -22], chest: [0, -3, 0, 0, 0, -14], head: [0, -3, 0, 0, 0, 10],
      upperN: [0, 0, 0, 0, 0, 28], upperP: [0, 0, 0, 0, 0, 28], lowerN: [0, 0, 0, 0, 0, -6], lowerP: [0, 0, 0, 0, 0, -6],
      thighN: [0, -2, 0], thighP: [0, -2, 0], ...TAIL_LOW, earN: [0, 0, 0, 0, -6, 14], earP: [0, 0, 0, 0, 6, 14], ball: [0, 0, 0, 0, 0, 0, 1],
    },
    t: { dil: 1, wide: 0.3, wig: 1, tail: 2, flick: 0.7, look: 0.9, blink: 0, walk: 0 },
  },
  swatWind: {
    b: {
      hips: [-1, 3.8, 0, 0, 0, -4], torso: [-0.6, -3.5, 0, 0, 0, -20], chest: [-0.3, -3, 0, 0, 0, -12], head: [0, -3, 0, 0, 0, 10],
      upperN: [0, 0, 0, 0, 0, 28], upperP: [0, 0, 0, -12, 0, 45], lowerN: [0, 0, 0, 0, 0, -6], lowerP: [0, 0, 0, 0, 0, -130],
      thighN: [0, -2, 0], thighP: [0, -2, 0], ...TAIL_LOW, tail2: [0, 0, 0, 0, 0, 10], earN: [0, 0, 0, 0, -6, 14], earP: [0, 0, 0, 0, 6, 14], ball: [0, 0, 0, 0, 0, 0, 1],
    },
    t: { dil: 1, wide: 0.3, wig: 0.3, tail: 2, flick: 1, look: 0.9, blink: 0, walk: 0 },
  },
  swatHit: {
    b: {
      hips: [-1, 4, 0, 0, 0, -4], torso: [1.6, -4.4, 0, 0, 0, -28], chest: [0.8, -3.4, 0, 0, 0, -16], head: [0, -3.5, 0, 0, 0, 12],
      upperN: [0, 0, 0, 0, 0, 28], upperP: [0, 0, 0, -12, 0, 44], lowerN: [0, 0, 0, 0, 0, -6], lowerP: [0, 0, 0, 0, 0, 16],
      thighN: [0, -2, 0], thighP: [0, -2, 0], ...TAIL_LOW, tail2: [0, 0, 0, 0, 0, 10], earN: [0, 0, 0, 0, -6, 14], earP: [0, 0, 0, 0, 6, 14], ball: [0, 0, 0, 0, 0, 0, 1],
    },
    t: { dil: 1, wide: 0.3, wig: 0, tail: 1.5, flick: 1, look: 0.9, blink: 0, walk: 0 },
  },
  // Purr: eyes happy arcs, ears relaxed sideways, the head rubbing toward the pointer, the tail upright with a quivering tip.
  purr: {
    b: { head: [0, -0.4, 0, 0, 0, -4], torso: [0, -0.6, 0], earN: [0, 0, 0, 0, 26, -10], earP: [0, 0, 0, 0, -26, -10], ...TAIL_UP },
    t: { open: 0, happy: 1, look: 1, rub: 1, trem: 1, tail: 0.25, breath: 0.2, blink: 0 },
  },
  // Meow: the head up, the ears forward, the mouth open.
  meowA: { b: { head: [0, 0.8, 0, 0, 0, 16], torso: [0, 0, 0, 0, 0, 5], chest: [0, 0.4, 0, 0, 0, 4], earN: [0, 0, 0, 0, -4, 14], earP: [0, 0, 0, 0, 4, 14] }, t: { open: 0.92, mouth: 0.8, look: 0.85, blink: 0 } },
  meowB: { b: { head: [0, 0.4, 0, 0, 0, 10], torso: [0, 0, 0, 0, 0, 3], earN: [0, 0, 0, 0, -4, 12], earP: [0, 0, 0, 0, 4, 12] }, t: { open: 0.94, mouth: 0.4, look: 0.85, blink: 0 } },
  // Startled: a hop back, the ears flat back, the eyes wide and round, the tail puffed.
  startA: {
    b: {
      hips: [-5, 6.6, 0, 0, 0, 4], torso: [-1, 1, 0, 0, 0, 6], head: [0, 0.5, 0, 0, 0, 10],
      upperN: [0, 0, 0, 0, 0, -12], upperP: [0, 0, 0, 0, 0, -12], thighN: [0, 0, 0, 0, 0, -10], thighP: [0, 0, 0, 0, 0, -10],
      earN: [0, 0, 0, 0, 44, -18], earP: [0, 0, 0, 0, -44, -18], ...TAIL_UP, tail0: [0, 0, 0, 0, 0, 46],
    },
    t: { wide: 1, dil: 0.55, puff: 1, look: 0.7, tail: 0.3, blink: 0 },
  },
  startB: {
    b: {
      hips: [-5, -0.4, 0, 0, 0, 2], torso: [-1, -0.4, 0, 0, 0, 4], head: [0, 0, 0, 0, 0, 8],
      upperN: [0, 0, 0, 0, 0, -8], upperP: [0, 0, 0, 0, 0, -8],
      earN: [0, 0, 0, 0, 44, -18], earP: [0, 0, 0, 0, -44, -18], ...TAIL_UP, tail0: [0, 0, 0, 0, 0, 44],
    },
    t: { wide: 1, dil: 0.55, puff: 1, look: 0.7, tail: 0.3, blink: 0 },
  },
  // Walk: the cat is up on all four legs, the body low and level, the head forward, the tail held up
  // for balance. It is turned toward its way (turn: -28 faces the screen's left, 112 the right; the
  // gait itself is added in `rig.ts` from the walk trait and the stride phase). The sitting poses with
  // the same turn let it sit down facing the way it came.
  walkL: { b: { ...STAND }, t: { ...STAND_T, turn: -28 } },
  walkR: { b: { ...STAND }, t: { ...STAND_T, turn: 112 } },
  // Stopped, still up on its legs.
  standL: { b: { ...STAND }, t: { ...STAND_T, walk: 0, turn: -28 } },
  standR: { b: { ...STAND }, t: { ...STAND_T, walk: 0, turn: 112 } },
  sitL: { b: {}, t: { turn: -28, look: 0.6 } },
  sitR: { b: {}, t: { turn: 112, look: 0.6 } },
};

// Natural in-between poses, so a big change of posture passes where a real cat would pass: a fraction of a full pose.
//   rise: a cat getting up to walk (half way up, half way turned)  down: the hindquarters settle, before a curl-up and after waking
//   loafDown: the same, half way to the loaf  leanF: the weight shifts forward onto the forepaws before a stretch
//   crouchPre: low in front, before the play crouch
const partB = (b: Bones, k: number, t: Partial<Traits> = {}): PoseDef => {
  const o: PoseDef = { b: {}, t };
  for (const [bone, v] of Object.entries(b)) o.b[bone] = v.map((x, i) => (i < 6 ? x * k : x));
  return o;
};
const part = (name: string, k: number, t: Partial<Traits> = {}) => partB(DEF[name].b, k, t);
DEF.riseL = { ...part("walkL", 0.5), t: { ...STAND_T, walk: 0, turn: -14, look: 0.7 } };
DEF.riseR = { ...part("walkR", 0.5), t: { ...STAND_T, walk: 0, turn: 56, look: 0.7 } };
DEF.down = { ...partB(LOAF_OLD, 0.55), t: { open: 0.35, look: 0.3, tail: 0.5, breath: 0.25, blink: 0 } };
// loafDown: half way to the loaf, scales included (the bones' scale is the seventh number).
const halfB = (b: Bones, k: number): PoseDef => {
  const o: PoseDef = { b: {}, t: {} };
  for (const [bone, v] of Object.entries(b)) o.b[bone] = v.map((x, i) => (i < 6 ? x * k : i === 6 ? 1 + (x - 1) * k : x));
  return o;
};
DEF.loafDown = { ...halfB(LOAF, 0.5), t: { open: 1, look: 0.5, tail: 0.4, breath: 0.25, blink: 1 } };
DEF.leanF = { ...part("stretchA", 0.45), t: { open: 0.7, look: 0.5, tail: 0.7, blink: 0 } };
DEF.crouchPre = { ...part("playA", 0.5), t: { dil: 0.5, look: 0.9, tail: 1.2, blink: 0 } };
// The entrance's hop (`virtual-pet.ts`): in the air the forelegs reach forward and the hind legs trail,
// the ears forward, the eyes round and wide; it lands in `down`.
DEF.hopA = {
  ...partB({ ...DEF.stretchA.b, head: [0, 0.6, 0, 0, 0, 12], earN: [0, 0, 0, 0, -4, 14], earP: [0, 0, 0, 0, 4, 14], ...TAIL_UP }, 0.45),
  t: { open: 1, wide: 0.7, dil: 0.4, look: 0.8, tail: 0.6, blink: 0 },
};
// Following the ball: the ordinary walk (rise, then walk), with the ball still shown (a pose that
// does not carry the ball makes it shrink away).
const BALL1: Bones = { ball: [0, 0, 0, 0, 0, 0, 1] };
for (const [name, from] of [["chaseUpL", "riseL"], ["chaseUpR", "riseR"], ["chaseL", "walkL"], ["chaseR", "walkR"]]) {
  DEF[name] = { b: { ...DEF[from].b, ...BALL1 }, t: { ...DEF[from].t, look: 0.5 } };
}

export type Pose = { a: Float32Array; t: Traits };

function bake(def: PoseDef): Pose {
  const a = new Float32Array(NB * STRIDE);
  for (let i = 0; i < NB; i++) a[i * STRIDE + 6] = BONES[i].n === "ball" ? 0 : 1;
  for (const [name, v] of Object.entries(def.b)) {
    const i = BONE[name];
    if (i === undefined) throw new Error(`no bone ${name}`);
    v.forEach((x, q) => {
      a[i * STRIDE + q] = x;
    });
  }
  return { a, t: { ...DEFT, ...def.t } };
}

export const POSES: Record<string, Pose> = Object.fromEntries(Object.entries(DEF).map(([name, def]) => [name, bake(def)]));

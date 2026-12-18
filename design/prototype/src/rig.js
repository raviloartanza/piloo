// The cat's skeleton: poses are bone transforms (a translation and three turns per bone) plus a few traits (how open the eyes are, how wide the
// mouth, how strongly the tail sways, ...), blended with eased, staggered interpolation and evaluated forward through the bone chain, so the body
// moves as an animated character does. Nothing here ever moves a voxel off its body part. Rotations are written in degrees (about x roll,
// y yaw, z pitch; the cat faces +x, a positive turn about z lifts the nose or swings a leg forward; a positive yaw turns +x toward -z),
// offsets in design units. Traits that drive a repeating motion (the butt wiggle, the purr's tremble, the lick, the head shake, the head rub,
// the tail flick) are amplitudes: a pose sets the amplitude, the motion itself is added on top in solve(), so each fades in and out with the blend.
import { BONES, NB, BONE, STEP } from './cat.js';

const D = Math.PI / 180;
const STRIDE = 7;            // px py pz rx ry rz s
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// traits: open (eyes, 1 round and open, 0 closed)  happy (the ^ ^ arcs)  wide (round, wide-eyed)  dil (pupils)  mouth (jaw, 1 a yawn)
//         tongue (put out)  look (follows the pointer)  tail (idle sway)  breath  wig (butt wiggle)  trem (purr tremble)  flick (tail tip)
//         lick (head bob)  shake (head shake)  rub (head rub)  puff (the tail's voxels spread)  blink (blinks on its own)
//         turn (the whole body turned about the up axis, degrees: how it faces on a walk)  walk (the gait is on)  bfreq (breathing speed, rad/s)
// happy is 1 for the ^ ^ arcs of a purr and -1 for the downward arcs of a sleeping cat's closed eyes.
const DEFT = { open: 1, happy: 0, wide: 0, dil: 0, mouth: 0, tongue: 0, look: 1, tail: 1, breath: 0.12, wig: 0, trem: 0, flick: 0, lick: 0, shake: 0, rub: 0, puff: 0, blink: 1, turn: 0, walk: 0, bfreq: 1.5 };
export const TRAITS = Object.keys(DEFT);

// the tail's shapes (the five links): the rest tail rises behind the cat and hooks forward at the top
const TAIL_Q = { tail0: [0, 0, 0, 0, 0, 14], tail1: [0, 0, 0, 0, 0, 8], tail2: [0, 0, 0, 0, 0, -4], tail3: [0, 0, 0, 0, 0, -34], tail4: [0, 0, 0, 0, 0, -48] };
const TAIL_UP = { tail0: [0, 0, 0, 0, 0, 40], tail1: [0, 0, 0, 0, 0, 14], tail2: [0, 0, 0, 0, 0, 10], tail3: [0, 0, 0, 0, 0, 6], tail4: [0, 0, 0, 0, 0, 4] };
const TAIL_WRAP = { tail0: [0, -2.4, 0, 0, -90, -20], tail1: [0, 0, 0, 0, -30, 70], tail2: [0, 0, 0, 0, -80, 70], tail3: [0, 0, 0, 0, -50, 0], tail4: [0, 0, 0, 0, -25, 0] };
const TAIL_LOW = { tail0: [0, 0, 0, 0, 0, -14], tail1: [0, 0, 0, 0, 0, -12], tail2: [0, 0, 0, 0, 0, 4] };
const FOLDED_EARS = { earN: [0, 0, 0, 0, 22, -6], earP: [0, 0, 0, 0, -22, -6] };

// the loaf's bones (round 8). A bread loaf: belly down, the body a rounded loaf, the head upright above the chest. The torso is pitched forward until its tall
// belly lies as a long low oval (and lifted so it rests on the floor), the chest follows it, and the head is turned back upright (its turn cancels the torso's and the
// chest's) and set down on the chest. The forelegs fold INWARD under the chest: each upper arm hangs from a shoulder moved forward, the forearm lies forward along the
// floor, shortened (scale .7) and drawn a little toward the middle, so the folded forearm and wrist show as two rounded bumps at the front base of the chest. The
// hind legs are shrunk and drawn inside the haunches, so they cannot be seen. The tail (a five-link chain, fitted so that it follows the near flank on the floor, tight
// against the body, its tip tucked in at the middle of the body) lies against the side. The ears stay as they are and the eyes are open (the traits below).
const LOAF_TAIL = {
  tail0: [-1.2, -0.3, 1, 0, -78.3, 20.4], tail1: [0, 0, 0, 0, -60.3, 56.1], tail2: [0, 0, 0, 0, -47.6, 41.6], tail3: [0, 0, 0, 0, 10.2, 53.2], tail4: [0, 0, 0, 0, 21.6, 27.8],
};
const LOAF = {
  hips: [0, 0, 0], torso: [-1, 3.2, 0, 0, 0, -60], chest: [0, 0, 0, 0, 0, 18], head: [-3.9, -1.5, 0, 0, 0, 42],
  upperN: [1.4, 3.8, 1.6, 0, 0, 60], upperP: [1.4, 3.8, -1.6, 0, 0, 60], lowerN: [0, 0, 0, 0, 0, 72, 0.7], lowerP: [0, 0, 0, 0, 0, 72, 0.7],
  thighN: [0, 0, 4, 0, 0, 0, 0.55], thighP: [0, 0, -4, 0, 0, 0, 0.55], ...LOAF_TAIL,
};
// the old loaf (the sitting cat lowered, paws still out): the in-between the sleep and the wake pass through, kept as it was approved
const LOAF_OLD = {
  hips: [0, -2.6, 0], torso: [0, -2.2, 0], chest: [0, -1.4, 0], head: [0, -1, 0, 0, 0, -4],
  upperN: [0, 1.5, 0, 0, 0, -6], upperP: [0, 1.5, 0, 0, 0, -6], lowerN: [0, 0, 0, 0, 0, -72], lowerP: [0, 0, 0, 0, 0, -72],
  thighN: [0, -0.6, 0], thighP: [0, -0.6, 0], ...TAIL_WRAP,
};

// the standing walk pose (shared by walkL and walkR)
const TAIL_BAL = { tail0: [0, 0, 0, 0, 0, 30], tail1: [0, 0, 0, 0, 0, 14], tail2: [0, 0, 0, 0, 0, 6], tail3: [0, 0, 0, 0, 0, -6], tail4: [0, 0, 0, 0, 0, -12] };
const STAND = {
  hips: [-1, 4.4, 0, 0, 0, -8], torso: [0, -2, 0, 0, 0, -14], chest: [0, -1.2, 0, 0, 0, -8], head: [0, 0, 0, 0, 0, 18],
  upperN: [0, 0, 0, 0, 0, 20], upperP: [0, 0, 0, 0, 0, 20], thighN: [0, -4.5, 0, 0, 0, -30], thighP: [0, -4.5, 0, 0, 0, -30],
  footN: [0, 0, 0, 0, 0, 30], footP: [0, 0, 0, 0, 0, 30],           // the feet turn back flat on the floor
  ...TAIL_BAL,
};
const STAND_T = { walk: 1, look: 0.35, tail: 0.4, breath: 0.2 };

// pose: { b: { bone: [px,py,pz, rx,ry,rz, s] (any prefix) }, t: { trait: value } }
export const DEF = {
  sit: { b: {}, t: {} },
  // sleep: curled up, the head tucked down on the forepaws, the eyes closed in soft downward arcs, the mouth shut, the ears relaxed, the tail wrapped round,
  // a slow, deep breath. (Not the yawn: that one is head up, mouth wide, ears back.)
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
  // slow blink: the head dips a little, the eyes close half way
  slow: { b: { head: [0, -0.6, 0, 0, 0, -8], torso: [0, 0, 0, 0, 0, -2] }, t: { open: 0.3, blink: 0, tail: 0.7 } },
  // look around: the head turns and tilts one way and the other, the ears turn separately, the tail makes a question mark
  lookA: { b: { head: [0, 0, 0, 12, 40, 4], torso: [0, 0, 0, 0, 6, 0], earN: [0, 0, 0, 0, 30, 0], earP: [0, 0, 0, 0, 8, 6], ...TAIL_Q }, t: { look: 0.1, tail: 0.5 } },
  lookB: { b: { head: [0, 0, 0, -12, -38, 5], torso: [0, 0, 0, 0, -6, 0], earN: [0, 0, 0, 0, -6, 6], earP: [0, 0, 0, 0, -30, 0], ...TAIL_Q }, t: { look: 0.1, tail: 0.5 } },
  // groom: a forepaw to the mouth and licked, then wiped over the ear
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
  // yawn: the mouth wide, the eyes squeezed shut, the ears back; then a small head shake
  yawnA: { b: { torso: [0, 0, 0, 0, 0, 4], chest: [0, 0.5, 0, 0, 0, 6], head: [0, 0.5, 0, 0, 0, 16], earN: [0, 0, 0, 0, 32, -14], earP: [0, 0, 0, 0, -32, -14] }, t: { open: 0, mouth: 1, look: 0, tail: 0.5, blink: 0 } },
  yawnB: { b: { head: [0, 0, 0, 0, 0, -3], earN: [0, 0, 0, 0, 18, -6], earP: [0, 0, 0, 0, -18, -6] }, t: { open: 0.4, shake: 1, look: 0, blink: 0 } },
  // stretch: front paws forward, chest down, rear up, tail high, eyes closed
  stretchA: {
    b: {
      hips: [-1.5, 4.4, 0, 0, 0, -6], torso: [0, 0, 0, 0, 0, -14], chest: [0, -1, 0, 0, 0, -10], head: [0, -1, 0, 0, 0, 20],
      upperN: [0, 0, 0, 0, 0, 66], upperP: [0, 0, 0, 0, 0, 66], lowerN: [0, 0, 0, 0, 0, 10], lowerP: [0, 0, 0, 0, 0, 10],
      thighN: [0, 0, 0, 0, 0, -6], thighP: [0, 0, 0, 0, 0, -6], tail0: [0, 0, 0, 0, 0, 32],
    },
    t: { open: 0, mouth: 0.18, look: 0, tail: 0.4, blink: 0 },
  },
  // loaf: a bread loaf, see LOAF above: belly down, a rounded body, the head upright on the chest, the forelegs folded under it (two bumps at the front), the hind legs
  // out of sight, the tail tight along the flank, the eyes normally open and blinking, a slow breath. The bones are LOAF.
  loaf: { b: LOAF, t: { open: 1, look: 0.6, tail: 0.1, breath: 0.34, blink: 1 } },
  // play: a crouch with the butt in the air and the tail twitching, the pupils wide, the ears forward, the head on the ball (look: the application aims it at
  // the ball). The swat is a wind-up (the near forepaw cocked up and back) and a strike (the paw comes down and forward, out to the side, along the floor to the
  // ball: its end point is where the ball is put, see bg.js). The ball itself is physics (ball.js); here it only has to be shown (scale 1).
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
  // purr: eyes happy arcs, ears relaxed sideways, the head rubbing toward the pointer, the tail upright with a quivering tip
  purr: {
    b: { head: [0, -0.4, 0, 0, 0, -4], torso: [0, -0.6, 0], earN: [0, 0, 0, 0, 26, -10], earP: [0, 0, 0, 0, -26, -10], ...TAIL_UP },
    t: { open: 0, happy: 1, look: 1, rub: 1, trem: 1, tail: 0.25, breath: 0.2, blink: 0 },
  },
  // meow: the head up, the ears forward, the mouth open
  meowA: { b: { head: [0, 0.8, 0, 0, 0, 16], torso: [0, 0, 0, 0, 0, 5], chest: [0, 0.4, 0, 0, 0, 4], earN: [0, 0, 0, 0, -4, 14], earP: [0, 0, 0, 0, 4, 14] }, t: { open: 0.92, mouth: 0.8, look: 0.85, blink: 0 } },
  meowB: { b: { head: [0, 0.4, 0, 0, 0, 10], torso: [0, 0, 0, 0, 0, 3], earN: [0, 0, 0, 0, -4, 12], earP: [0, 0, 0, 0, 4, 12] }, t: { open: 0.94, mouth: 0.4, look: 0.85, blink: 0 } },
  // startled: a hop back, the ears flat back, the eyes wide and round, the tail puffed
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
  // walk: the cat is up on all four legs, the body low and level, the head forward, the tail held up for balance. It is turned toward its way
  // (turn: -28 faces the screen's left, 112 the right; the gait itself is added in solve() from the walk trait and the stride phase).
  // The sitting poses with the same turn let it sit down facing the way it came.
  walkL: { b: { ...STAND }, t: { ...STAND_T, turn: -28 } },
  walkR: { b: { ...STAND }, t: { ...STAND_T, turn: 112 } },
  standL: { b: { ...STAND }, t: { ...STAND_T, walk: 0, turn: -28 } },       // stopped, still up on its legs
  standR: { b: { ...STAND }, t: { ...STAND_T, walk: 0, turn: 112 } },
  sitL: { b: {}, t: { turn: -28, look: 0.6 } },
  sitR: { b: {}, t: { turn: 112, look: 0.6 } },
};

// natural in-between poses, so a big change of posture passes where a real cat would pass: a fraction of a full pose
//   rise: a cat getting up to walk (half way up, half way turned)  down: the hindquarters settle, before a curl-up and after waking  loafDown: the same, half
//   way to the loaf  leanF: the weight shifts forward onto the forepaws before a stretch  crouchPre: low in front, before the play crouch
const partB = (b, k, t = {}) => { const o = { b: {}, t }; for (const [bn, v] of Object.entries(b)) o.b[bn] = v.map((x, i) => (i < 6 ? x * k : x)); return o; };
const part = (name, k, t = {}) => partB(DEF[name].b, k, t);
DEF.riseL = { ...part('walkL', 0.5), t: { ...STAND_T, walk: 0, turn: -14, look: 0.7 } };
DEF.riseR = { ...part('walkR', 0.5), t: { ...STAND_T, walk: 0, turn: 56, look: 0.7 } };
DEF.down = { ...partB(LOAF_OLD, 0.55), t: { open: 0.35, look: 0.3, tail: 0.5, breath: 0.25, blink: 0 } };
// loafDown: half way to the loaf, scales included (the bones' scale is the seventh number)
const halfB = (b, k) => { const o = { b: {}, t: {} }; for (const [bn, v] of Object.entries(b)) o.b[bn] = v.map((x, i) => (i < 6 ? x * k : i === 6 ? 1 + (x - 1) * k : x)); return o; };
DEF.loafDown = { ...halfB(LOAF, 0.5), t: { open: 1, look: 0.5, tail: 0.4, breath: 0.25, blink: 1 } };
DEF.leanF = { ...part('stretchA', 0.45), t: { open: 0.7, look: 0.5, tail: 0.7, blink: 0 } };
DEF.crouchPre = { ...part('playA', 0.5), t: { dil: 0.5, look: 0.9, tail: 1.2, blink: 0 } };
// the entrance's hop (enter.js): in the air the forelegs reach forward and the hind legs trail, the ears forward, the eyes round and wide; it lands in `down`
DEF.hopA = { ...partB({ ...DEF.stretchA.b, head: [0, 0.6, 0, 0, 0, 12], earN: [0, 0, 0, 0, -4, 14], earP: [0, 0, 0, 0, 4, 14], ...TAIL_UP }, 0.45), t: { open: 1, wide: 0.7, dil: 0.4, look: 0.8, tail: 0.6, blink: 0 } };
// following the ball: the ordinary walk (rise, then walk), with the ball still shown (a pose that does not carry the ball makes it shrink away)
const BALL1 = { ball: [0, 0, 0, 0, 0, 0, 1] };
for (const [n, from] of [['chaseUpL', 'riseL'], ['chaseUpR', 'riseR'], ['chaseL', 'walkL'], ['chaseR', 'walkR']]) DEF[n] = { b: { ...DEF[from].b, ...BALL1 }, t: { ...DEF[from].t, look: 0.5 } };

function bake(def) {
  const a = new Float32Array(NB * STRIDE);
  for (let i = 0; i < NB; i++) a[i * STRIDE + 6] = BONES[i].n === 'ball' ? 0 : 1;
  for (const [name, v] of Object.entries(def.b)) { const i = BONE[name]; if (i === undefined) throw new Error('no bone ' + name); v.forEach((x, q) => { a[i * STRIDE + q] = x; }); }
  return { a, t: { ...DEFT, ...def.t } };
}
export const POSES = Object.fromEntries(Object.entries(DEF).map(([k, v]) => [k, bake(v)]));
export const POSE_NAMES = Object.keys(POSES);
// prototype checks only: a pose defined on the fly (the same shape as an entry of DEF), under a name
export function tempPose(name, def) { POSES[name] = bake(def); }

// each bone starts a little after its parent and settles with a touch of overshoot: head, paws, ears and tail follow through
const DELAY = { hips: 0, torso: 0.03, chest: 0.06, head: 0.12, earN: 0.16, earP: 0.18, jaw: 0.14, upperN: 0.05, upperP: 0.09, lowerN: 0.1, lowerP: 0.14, thighN: 0.02, thighP: 0.04, footN: 0.05, footP: 0.07, tail0: 0.08, tail1: 0.12, tail2: 0.16, tail3: 0.2, tail4: 0.24, ball: 0.1 };
const OVER = { head: 0.35, upperN: 0.2, upperP: 0.3, lowerN: 0.3, lowerP: 0.4, earN: 0.3, earP: 0.3, tail0: 0.25, tail1: 0.3, tail2: 0.35, tail3: 0.4, tail4: 0.45 };
const MAXD = 0.26;
const SWING = 0.4, LEG_F = 0.34, LEG_H = 0.34, ELBOW = 0.95, HIND_LIFT = 1.8;       // the gait: the share of the cycle a paw is in the air, swing of the fore and hind legs (rad), elbow fold (rad), haunch lift (design units)
const TURN_C = [-2.5 / STEP, 0, 0];                                                  // the middle of the body, which the turn is about (voxel units)
const wrapPi = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const smooth3 = (u) => u * u * (3 - 2 * u);
const BW = BONES.map((b) => (b.n.startsWith('tail') ? 0.25 : b.n.startsWith('ear') ? 0.3 : b.n === 'jaw' || b.n === 'ball' ? 0 : 1));
export const blendFor = (D) => clamp(0.3 + D / 380, 0.3, 0.9);       // seconds: a small change is quick, a big change of posture takes up to 0.9 s
function ease(u, over) {
  const e = smooth3(u);
  if (!over) return e;
  const c = 1.2, c3 = c + 1, back = 1 + c3 * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);        // easeOutBack
  return e + (back - e) * over * 0.5;
}

// 3x4 affine matrices, row-major in a flat array
const m3 = (A, B) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; return o; };
function turn(rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  // R = Ry * Rz * Rx
  const Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], Rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1], Rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
  return m3(m3(Ry, Rz), Rx);
}

export function createRig() {
  const cur = new Float32Array(NB * STRIDE), from = new Float32Array(NB * STRIDE), to = new Float32Array(NB * STRIDE);
  const glob = { ...DEFT }, gFrom = { ...glob }, gTo = { ...glob };
  const W = new Float32Array(NB * 12);           // world matrices, uploaded to the shader
  let k = 1, dur = 1, name = 'sit', pose = POSES.sit;
  const gait = { phase: 0, amp: 0 };            // the stride cycle (0 to 1 and round again; the application advances it by the ground the cat covers) and how big the steps are
  let bph = 0;                                  // breathing phase, so a change of breathing speed never jumps
  cur.set(POSES.sit.a); from.set(cur); to.set(cur);

  // how far a pose is from where the body is now (bone turns in degrees, offsets in design units, the lighter bones counting less), for the blend's length
  function distTo(a, t) {
    let D = 0;
    for (let b = 0; b < NB; b++) { const w = BW[b]; if (!w) continue; const o = b * STRIDE; D += w * (3 * (Math.abs(cur[o] - a[o]) + Math.abs(cur[o + 1] - a[o + 1]) + Math.abs(cur[o + 2] - a[o + 2])) + Math.abs(cur[o + 3] - a[o + 3]) + Math.abs(cur[o + 4] - a[o + 4]) + Math.abs(cur[o + 5] - a[o + 5])); }
    return D + Math.abs(glob.turn - t.turn) * 0.8;
  }
  // a new target starts from where the body is right now (never a snap), however far through the last blend it was; d omitted: the blend is as long as the move is big
  function target(n, d) {
    if (!POSES[n]) return false;
    const P = POSES[n]; if (d == null) d = blendFor(distTo(P.a, P.t));
    from.set(cur); Object.assign(gFrom, glob); name = n; pose = P; to.set(pose.a); Object.assign(gTo, pose.t);
    k = 0; dur = Math.max(0.05, d); return true;
  }
  function snap(n) {
    if (!POSES[n]) return; name = n; pose = POSES[n]; cur.set(pose.a); from.set(cur); to.set(cur); k = 1;
    Object.assign(glob, pose.t); Object.assign(gFrom, pose.t); Object.assign(gTo, pose.t);
  }
  function step(dt) {
    if (k < 1) k = Math.min(1, k + dt / dur);
    for (let b = 0; b < NB; b++) {
      const nm = BONES[b].n; const u = clamp((k - (DELAY[nm] || 0)) / (1 - MAXD), 0, 1); const e = ease(u, OVER[nm] || 0);
      for (let q = 0; q < STRIDE; q++) cur[b * STRIDE + q] = from[b * STRIDE + q] + (to[b * STRIDE + q] - from[b * STRIDE + q]) * e;
    }
    // the traits follow the torso's timing
    const ug = ease(clamp((k - 0.1) / (1 - MAXD), 0, 1), 0);
    for (const key of TRAITS) glob[key] = gFrom[key] + (gTo[key] - gFrom[key]) * ug;
    bph += dt * glob.bfreq;
  }

  // forward kinematics; extra = { t, motion, yaw, pitch } adds breathing, the repeating motions and the head's look-at on top of the pose
  function solve(extra) {
    const t = extra.t || 0, mo = extra.motion ? 1 : 0;
    const wg = Math.sin(t * 13) * glob.wig, wg2 = Math.sin(t * 13 - 0.9) * glob.wig;
    const flk = Math.max(0, Math.sin(t * 3.3)) ** 2 * glob.flick;
    // the gait: a four-beat walk, each leg a quarter of a cycle after the one before (hind, fore on the same side, the other hind, the other fore).
    // A leg swings forward and up for the first 40% of its cycle and then sweeps back along the ground, so the foot stays still on the floor.
    const gw = glob.walk * gait.amp, ph = gait.phase, TP = Math.PI * 2;
    const leg = (off) => { let u = (ph - off) % 1; if (u < 0) u += 1; if (u < SWING) { const q = u / SWING; return [-1 + 2 * smooth3(q), Math.sin(Math.PI * q)]; } return [1 - 2 * (u - SWING) / (1 - SWING), 0]; };
    const GAIT = gw > 0.001 ? { N: leg(0.25), P: leg(0.75), hN: leg(0), hP: leg(0.5) } : null;
    const psi = glob.turn * D;
    for (let b = 0; b < NB; b++) {
      const o = b * STRIDE; let px = cur[o], py = cur[o + 1], pz = cur[o + 2], rx = cur[o + 3] * D, ry = cur[o + 4] * D, rz = cur[o + 5] * D; const s = cur[o + 6];
      const nm = BONES[b].n;
      if (mo) {
        const br = Math.sin(bph) * glob.breath;
        if (nm === 'torso') py += br * 0.35; else if (nm === 'chest') py += br * 0.65;
        if (nm.startsWith('tail')) {
          const j = +nm.slice(4);
          ry += Math.sin(t * 1.7 + j * 0.9) * glob.tail * 0.075; rz += Math.sin(t * 1.1 + j * 0.7) * glob.tail * 0.05;
          ry += wg2 * (j < 3 ? 0.07 : 0.1);                                            // the tail swishes with the wiggle
          if (j >= 3) { ry += Math.sin(t * 15 + j) * flk * 0.34; rz += Math.sin(t * 11 + j) * flk * 0.12; }          // the tip flicks
          if (j >= 3) { ry += Math.sin(t * 41 + j * 2) * glob.trem * 0.06; rz += Math.sin(t * 37 + j) * glob.trem * 0.1; }    // the tip quivers
        }
        if (nm === 'hips') ry += wg * 0.13;                                              // the butt wiggle: the rear swings, the front stays
        if (nm === 'torso') { ry -= wg * 0.11; py += Math.sin(t * 43) * glob.trem * 0.09; }
        if (nm === 'chest') py += Math.sin(t * 43 + 1) * glob.trem * 0.09;
        if (nm === 'head') { ry += Math.sin(t * 17) * glob.shake * 0.2 + Math.sin(t * 2.6) * glob.rub * 0.13; rz += Math.sin(t * 8.5) * glob.lick * 0.06; rx += Math.sin(t * 2.6 + 1.5) * glob.rub * 0.1; }
        if (nm === 'lowerN') rz += Math.sin(t * 8.5 + 1) * glob.lick * 0.07;
        if (GAIT) {
          // the legs (shoulder swing, elbow folding while the paw is in the air, haunch swing and lift), the body's bob and twist, the tail's balance
          const c2 = Math.sin(ph * TP * 2);
          if (nm === 'upperN') rz += GAIT.N[0] * gw * LEG_F; else if (nm === 'upperP') rz += GAIT.P[0] * gw * LEG_F;
          else if (nm === 'lowerN') rz -= GAIT.N[1] * gw * ELBOW; else if (nm === 'lowerP') rz -= GAIT.P[1] * gw * ELBOW;
          else if (nm === 'thighN') { rz += GAIT.hN[0] * gw * LEG_H; py += GAIT.hN[1] * gw * HIND_LIFT; }
          else if (nm === 'thighP') { rz += GAIT.hP[0] * gw * LEG_H; py += GAIT.hP[1] * gw * HIND_LIFT; }
          else if (nm === 'footN') { rz += -GAIT.hN[0] * gw * LEG_H - GAIT.hN[1] * gw * 0.35; py += GAIT.hN[1] * gw * 1.0; }      // flat on the floor against the haunch's swing, toe down as it lifts
          else if (nm === 'footP') { rz += -GAIT.hP[0] * gw * LEG_H - GAIT.hP[1] * gw * 0.35; py += GAIT.hP[1] * gw * 1.0; }
          else if (nm === 'hips') { ry += Math.sin(ph * TP) * gw * 0.06; py += c2 * gw * 0.22; }
          else if (nm === 'torso') { ry -= Math.sin(ph * TP) * gw * 0.05; py += c2 * gw * 0.18; }
          else if (nm === 'chest') py += c2 * gw * 0.16;
          else if (nm === 'head') { ry += Math.sin(ph * TP + 0.6) * gw * 0.06; rz += c2 * gw * 0.03; py -= c2 * gw * 0.1; }
          else if (nm.startsWith('tail')) { const j = +nm.slice(4); ry += Math.sin(ph * TP - 0.5 - j * 0.55) * gw * 0.15; rz += Math.sin(ph * TP * 2 - j * 0.6) * gw * 0.04; }
        }
      }
      if (nm === 'jaw') rz -= glob.mouth * 30 * D;
      let R = turn(rx, ry, rz);
      if (nm === 'head') {   // look-at: yaw about the up axis, pitch about the side axis, applied before the pose's own turn
        // look 0 faces the rest direction, look 1 the pointer; on a turned body the pointer's direction is taken relative to the body (and kept within what a neck allows)
        const aim = psi === 0 ? extra.yaw : clamp(wrapPi(extra.yaw - psi), -0.95, 1.7), bias = extra.yaw0 * clamp(1 - Math.abs(psi) / 0.8, 0, 1);
        R = m3(turn(0, bias + (aim - bias) * glob.look, extra.pitch * glob.look), R);
      }
      const pv = BONES[b].piv, vx = pv[0] / STEP, vy = pv[1] / STEP, vz = pv[2] / STEP;
      // local = T(piv + p) * R * S * T(-piv)
      const A = R.map((v) => v * s);
      const tx = vx + px / STEP - (A[0] * vx + A[1] * vy + A[2] * vz), ty = vy + py / STEP - (A[3] * vx + A[4] * vy + A[5] * vz), tz = vz + pz / STEP - (A[6] * vx + A[7] * vy + A[8] * vz);
      const par = BONES[b].par; const w = b * 12;
      if (par < 0) {
        W[w] = A[0]; W[w + 1] = A[1]; W[w + 2] = A[2]; W[w + 3] = tx; W[w + 4] = A[3]; W[w + 5] = A[4]; W[w + 6] = A[5]; W[w + 7] = ty; W[w + 8] = A[6]; W[w + 9] = A[7]; W[w + 10] = A[8]; W[w + 11] = tz;
        if (psi !== 0) {      // the whole body turns about the up axis through its middle: R * (p - c) + c
          const cs = Math.cos(psi), sn = Math.sin(psi);
          for (let q = 0; q < 4; q++) { const x0 = W[w + q], z0 = W[w + 8 + q]; W[w + q] = cs * x0 + sn * z0; W[w + 8 + q] = -sn * x0 + cs * z0; }
          W[w + 3] += TURN_C[0] - (cs * TURN_C[0] + sn * TURN_C[2]); W[w + 11] += TURN_C[2] - (-sn * TURN_C[0] + cs * TURN_C[2]);
        }
      }
      else {
        const p = par * 12;
        for (let r = 0; r < 3; r++) {
          const a0 = W[p + r * 4], a1 = W[p + r * 4 + 1], a2 = W[p + r * 4 + 2], at = W[p + r * 4 + 3];
          W[w + r * 4] = a0 * A[0] + a1 * A[3] + a2 * A[6]; W[w + r * 4 + 1] = a0 * A[1] + a1 * A[4] + a2 * A[7]; W[w + r * 4 + 2] = a0 * A[2] + a1 * A[5] + a2 * A[8];
          W[w + r * 4 + 3] = a0 * tx + a1 * ty + a2 * tz + at;
        }
      }
    }
    return W;
  }
  // a point of the rest model (voxel units) carried by a bone
  // the toy ball is physics, not a pose: its place and turn are set from outside (R: a 3x3 turn, C: where its middle is, voxel units); the pose only gives its scale
  const BALL_C0 = [34 / STEP, 3.1 / STEP, 0];
  function placeBall(Rm, C) {
    const b = BONE.ball, sc = cur[b * STRIDE + 6], w = b * 12, A = Rm.map((v) => v * sc);
    W[w] = A[0]; W[w + 1] = A[1]; W[w + 2] = A[2]; W[w + 3] = C[0] - (A[0] * BALL_C0[0] + A[1] * BALL_C0[1] + A[2] * BALL_C0[2]);
    W[w + 4] = A[3]; W[w + 5] = A[4]; W[w + 6] = A[5]; W[w + 7] = C[1] - (A[3] * BALL_C0[0] + A[4] * BALL_C0[1] + A[5] * BALL_C0[2]);
    W[w + 8] = A[6]; W[w + 9] = A[7]; W[w + 10] = A[8]; W[w + 11] = C[2] - (A[6] * BALL_C0[0] + A[7] * BALL_C0[1] + A[8] * BALL_C0[2]);
  }
  function carry(b, p, o = [0, 0, 0]) { const w = b * 12; o[0] = W[w] * p[0] + W[w + 1] * p[1] + W[w + 2] * p[2] + W[w + 3]; o[1] = W[w + 4] * p[0] + W[w + 5] * p[1] + W[w + 6] * p[2] + W[w + 7]; o[2] = W[w + 8] * p[0] + W[w + 9] * p[1] + W[w + 10] * p[2] + W[w + 11]; return o; }
  return { target, snap, step, solve, carry, placeBall, get ballScale() { return cur[BONE.ball * STRIDE + 6]; }, glob, gait, get dur() { return dur; }, get moving() { return k < 1; }, get name() { return name; }, get k() { return k; }, W };
}

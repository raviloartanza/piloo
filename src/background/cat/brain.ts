import { clamp } from "../math";
import type { CatOut } from "./cat";
import { HEART, S } from "./strings";

// The cat's behaviours and its speech bubble (Virtual Pet, DESIGN.md, Effects). Every behaviour drives the
// eyes, ears, tail, posture and mouth together: it is a short script of key poses (`poses.ts`), each
// blended seamlessly into the next, with repeating motions (wiggle, tremble, lick, shake) switched on
// as traits. Nothing here moves a voxel off its body part; the voxel cat is bone animation only. Blends
// are eased, staggered bone by bone with a little follow-through, and last as long as the move is big
// (0.3 to 0.9 s); a new behaviour always starts from the pose the body is in. What is short is the wait
// between behaviours. In every behaviour the head and eyes keep following the pointer as far as the
// pose allows (the `look` trait of each pose).
//
//   sit       default. Relaxed eyes, a blink every 3 to 6 s, ears up, the tail tip swaying, the head following the pointer.
//   slow      slow blink: the eyes close halfway and reopen with a slight head dip. Random; and when the pointer rests still on the cat.
//   look      look around: the head tilts side to side, the ears swivel separately, the tail curls into a question mark. Bubble "Mrrp?".
//   groom     lifts a forepaw, licks it with a small pink tongue, wipes it over an ear, eyes half closed.
//   yawn      the mouth wide showing pink, the eyes squeezed shut, the ears back, then a small head shake. Random only (never from a click),
//             and always the moment before sleep.
//   stretch   front paws forward, chest down, rear up, tail high, eyes closed. Random, and always after waking.
//   loaf      a bread loaf, for 5 to 8 s: belly on the floor, the body low and rounded, the head upright above the chest, the forelegs folded
//             inward under the chest, the hind legs tucked away, the tail close along the side, the eyes open and blinking, a slow breath.
//   play      a voxel ball (red, with white spots) is put down in front of the cat; it crouches (butt wiggle, pupils wide, ears forward, the
//             tail twitching), its head and eyes on the ball, cocks the near forepaw and swats: the paw reaches the ball and meets it, the
//             ball leaves the paw, rolls with friction, hops a little and stops; the cat watches it, gets up, walks to it with the ordinary
//             walk, crouches again and swats again, 2 or 3 times in all (as far as the room left of the cat allows, the ball never leaving
//             the hero or reaching the text), then sits. Bubble "Mrrp!".
//   meow      the mouth opens, the ears go forward, the head goes up. Bubble "Meow".
//   startled  the ears flat back, the eyes wide and round, the tail puffed, a small hop back, then calm. Bubble "!".
//   purr      the head rubs toward the pointer, happy arcs for eyes, ears relaxed sideways, the tail upright with a quivering tip. Bubble "Prrr".
//             On a click it purrs for about 2.6 s; with the pointer resting on the cat for 1.5 s (touch: a long press) it purrs while the pointer stays.
//   walk      a short walk (110 to 240 px) left or right inside the hero, never into the text or out of the window: the body turns toward
//             the way, four legs in a walking gait, the head turned a little to the way (and a little to the pointer), the tail held up to
//             balance; then it stops, sits facing the way for a moment, then turns round and walks back (see home). Random.
//   home      not picked: after any behaviour that took the cat away from its place (a walk, a play, a click that stopped it on the way) the cat
//             walks back to exactly where it started, with the same walk, sits down there, and only then may it sleep or pick the next behaviour.
//   sleep     after 5 s with no input: a short yawn, then curled up with the head tucked down, closed eyes in downward arcs, mouth shut, ears
//             relaxed, a slow breath. Bubble "Zzz…". Any input wakes it, and it stretches.
//   A click on the cat picks one behaviour at random from slow, look, groom, stretch, loaf, play, meow, startled, purr and walk (never yawn or
//   sleep, never the same one twice in a row); a click on the sleeping cat only wakes it. Each behaviour keeps its own bubble.
// A random scheduler picks an idle behaviour every 5 to 12 s while the cat sits and is on screen (the first 3 to 6 s after it has landed from
// its entrance), never the same one twice in a row. With motion off the cat stays a still sitting cat and nothing changes.

/** Seconds with no input before the cat falls asleep. */
const IDLE_SLEEP = 5;
/** Seconds a click's purr lasts, and a touch's long press. */
const PURR_CLICK = 2.6;
const PURR_PRESS = 3.4;
/** Milliseconds a touch holds before it counts as a long press. */
const LONG_PRESS = 550;

/** A step: the pose, the blend's seconds (`null`: as long as the move is big, 0.3 to 0.9 s), and the hold's seconds (or a range to draw them from; `walk`: until the cat has stopped). */
type Step = readonly [pose: string, blend: number | null, hold: number | readonly [number, number] | "walk"];
/** What a behaviour says: its line (or lines, one picked at random), seconds in, and seconds shown (1.8 unless given). */
type Say = readonly [line: string | readonly string[], delay: number, shown?: number];
type Behaviour = { pri: number; say?: Say; steps: readonly Step[] };

const rnd = (random: () => number, from: number, to: number) => from + random() * (to - from);

// What may interrupt what is `pri`. A big change of posture passes through the in-between pose a real
// cat would pass through: it rises before it walks, its hindquarters settle before it lies down.
const BEHAVIOURS: Record<string, Behaviour> = {
  // Sitting and looking, with its bubble: nothing else moves.
  stare: { pri: 1, say: [S.says.sit, 0.15], steps: [["sit", null, 2.4]] },
  slow: { pri: 1, say: [S.says.slow, 0.15], steps: [["slow", null, 0.35], ["sit", null, 0]] },
  // The same, when the pointer rests on the cat: short, so a purr can follow (its bubble is gone by then).
  slowH: { pri: 1, say: [S.says.slow, 0.15, 1.1], steps: [["slow", null, 0.15], ["sit", null, 0]] },
  look: { pri: 1, say: [S.bubble.look, 0.4], steps: [["lookA", null, 1.0], ["lookB", null, 1.0], ["lookA", null, 0.7], ["sit", null, 0]] },
  groom: {
    pri: 1,
    say: [S.says.groom, 1.5],
    steps: [["groomA", null, 1.8], ["groomB", null, 0.3], ["groomC", null, 0.3], ["groomB", null, 0.3], ["groomC", null, 0.3], ["sit", null, 0]],
  },
  yawn: { pri: 1, say: [S.says.yawn, 0.45], steps: [["yawnA", null, 1.5], ["yawnB", null, 1.0], ["sit", null, 0]] },
  stretch: { pri: 1, say: [S.says.stretch, 0.45], steps: [["leanF", null, 0], ["stretchA", null, 1.8], ["sit", null, 0]] },
  loaf: { pri: 1, say: [S.says.loaf, 0.9, 2.2], steps: [["loafDown", null, 0.1], ["loaf", null, [5, 8]], ["loafDown", null, 0.05], ["sit", null, 0]] },
  // A script of its own (`beginPlay`): the ball is physics, so the timing is the ball's.
  play: { pri: 3, say: [S.bubble.play, 0.4], steps: [] },
  meow: { pri: 3, say: [S.bubble.meow, 0.1], steps: [["meowA", 0.3, 0.45], ["meowB", 0.2, 0.3], ["meowA", 0.2, 0.35], ["sit", null, 0]] },
  startled: { pri: 5, say: [S.bubble.startle, 0], steps: [["startA", 0.16, 0.28], ["startB", 0.22, 1.1], ["sit", null, 0]] },
  sleepIn: { pri: 4, say: [S.says.yawn, 0.45], steps: [["yawnA", null, 1.4], ["down", null, 0.15], ["sleep", null, 0]] },
  wake: { pri: 3, say: [S.says.wake, 0.3], steps: [["down", null, 0.1], ["stretchA", null, 1.5], ["sit", null, 0]] },
};
/** What the scheduler may pick, with weights. */
const PICKS: readonly (readonly [string, number])[] = [
  ["stare", 2], ["slow", 3], ["look", 3], ["groom", 2.5], ["walk", 3], ["yawn", 1.2], ["stretch", 1.5], ["loaf", 3.5], ["play", 1.5], ["meow", 0.8],
];
/** What a click may pick (all of them except yawn and sleep; all equally likely). */
const CLICKS = ["slow", "look", "groom", "stretch", "loaf", "play", "meow", "startled", "purr", "walk"];

/** What the brain asks of the cat in the scene (`cat.ts`). */
export type CatPort = {
  setPose(name: string, duration?: number): number;
  snapPose(name: string): void;
  readonly pose: string;
  readonly morphing: boolean;
  walkRoom(): { left: number; right: number };
  walkBy(dx: number, speed?: number, free?: boolean, fit?: boolean): void;
  stopWalk(): void;
  readonly walking: boolean;
  readonly walkX: number;
  ball: {
    start(): void;
    arm(distance: number): void;
    readonly room: number;
    release(): void;
    disarm(): void;
    followDx(): number;
    readonly hits: number;
    readonly settled: boolean;
  };
  readonly out: Pick<CatOut, "on" | "landed" | "formed">;
};

/** What the brain asks of the page: the button over the cat and its bubble (`virtual-pet.ts`). */
export type Stage = {
  /** Shows the bubble with `line`, or with the pixel heart (`heart`; the bubble's face has no glyph for it). */
  say(line: string, heart: boolean): void;
  clearSay(): void;
  /** The button's accessible name. */
  label(text: string): void;
  /** Whether the cat can be pressed: it has landed and is drawn. */
  available(on: boolean): void;
  /** Puts the button over the cat and the bubble above its head. */
  place(): void;
};

export type BrainEnv = {
  cat: CatPort;
  stage: Stage;
  /** Whether the page animates now (the motion engine's answer). */
  motion(): boolean;
  random?: () => number;
  /** The pointer the scene tracks. */
  pointer: { x: number; y: number; type: string; inside: boolean };
};

type WalkOptions = { dir?: "L" | "R"; dist?: number; then?: string; nochain?: boolean };
type Plan = { dir: "L" | "R"; dist: number; speed: number; home?: boolean };
type Play = { n: number; d: number; k: number; phase: string; pt: number; aim: number; miss: number; h0: number; pre: number; dir?: "L" | "R"; up?: number; crouch?: number };
type Act = {
  name: string;
  i: number;
  t: number;
  el: number;
  dur: number;
  said: boolean;
  pri: number;
  b: Behaviour;
  until: boolean;
  plan: Plan | null;
  then: string | null;
  click?: boolean;
  play?: Play;
};

/** Moves a play on to its next phase. */
function toPhase(P: Play, phase: string) {
  P.phase = phase;
  P.pt = 0;
}

export function createBrain(env: BrainEnv) {
  const { cat, stage, pointer } = env;
  const random = env.random ?? Math.random;
  const between = (from: number, to: number) => rnd(random, from, to);

  /** `sit` (an act runs on top of it), `sleep`, or `purr`. */
  let mode: "sit" | "sleep" | "purr" = "sit";
  let act: Act | null = null;
  let clock = 0;
  let idle = 0;
  let pick = between(3, 6);
  let last = "";
  let hovering = false;
  let hoverT = 0;
  let stillT = 0;
  let hoverBlinked = false;
  let say: { text: string; until: number } = { text: "", until: 0 };
  let zT = 0;
  let purrUntil = 0;
  let calmT = 0;
  let wokeAt = -9;
  let homeWait = 0;
  let px = pointer.x;
  let py = pointer.y;
  let pSpeed = 0;
  let pressTimer: ReturnType<typeof setTimeout> | undefined;
  let suppressClick = false;
  let usable = false;
  let hideTimer: ReturnType<typeof setTimeout> | undefined;

  const canAnimate = () => env.motion();

  // ---- bubble (pixel style); shown only where a behaviour says so
  function show(text: string, seconds = 1.8) {
    say = { text, until: seconds ? clock + seconds : 0 };
    stage.say(text, text === HEART);
  }
  /** A behaviour's line: a plain string is its one line; a list gives one at random, never the one it gave last time (the list is the key, so the yawn and the yawn before sleep share it). */
  const lastLine = new Map<readonly string[], string>();
  function line(value: string | readonly string[]) {
    if (typeof value === "string") return value;
    const previous = lastLine.get(value);
    const pool = value.length > 1 ? value.filter((x) => x !== previous) : value;
    const chosen = pool[Math.floor(random() * pool.length)];
    lastLine.set(value, chosen);
    return chosen;
  }
  function hide(only?: string) {
    if (only && say.text !== only) return;
    say = { text: "", until: 0 };
    stage.clearSay();
  }

  const label = () =>
    stage.label(mode === "sleep" ? S.cat.sleep : act && act.name === "play" ? S.cat.play : S.cat.aria);

  // ---- poses
  /** Returns the blend's length in seconds. */
  function go(pose: string, duration?: number | null) {
    if (canAnimate()) return cat.setPose(pose, duration ?? undefined);
    cat.snapPose("sit");
    return 0;
  }

  // ---- a walk: which way, how far (the room is what the layout leaves: right of the hero text, inside the window)
  function planWalk(dir: "L" | "R" | undefined, opts: WalkOptions): Plan | null {
    const room = cat.walkRoom();
    const choices: ["L" | "R", number][] = [];
    if (room.left > 80 && (!dir || dir === "L")) choices.push(["L", room.left]);
    if (room.right > 80 && (!dir || dir === "R")) choices.push(["R", room.right]);
    if (!choices.length) return null;
    let k = random() * choices.reduce((a, c) => a + c[1], 0);
    let chosen = choices[0];
    for (const c of choices) {
      k -= c[1];
      if (k <= 0) {
        chosen = c;
        break;
      }
    }
    return {
      dir: chosen[0],
      dist: opts.dist ? Math.min(chosen[1], opts.dist) : Math.min(chosen[1], between(110, 240)),
      speed: between(95, 125),
    };
  }
  const canWalk = () => {
    const room = cat.walkRoom();
    return Math.max(room.left, room.right) > 80;
  };

  // ---- play: the swat and the ball (physics in `ball.ts`, contact detected in `cat.ts` against the paw's real place)
  // pre (crouch) > aim (the head on the ball, the butt wiggling) > wind (the paw cocked) > strike (the paw comes down on the ball; at contact it
  // rolls) > back (it watches the ball roll and stop) > rise (it gets up) > follow (the ordinary walk to where the ball lies, the ball still shown)
  // > down (it crouches again) > aim again, until all swats are done; then it sits.
  function beginPlay(opts: WalkOptions = {}) {
    const room = cat.walkRoom();
    // Not enough room on the left for the ball to roll and the cat to follow it: it first walks to the right, then plays.
    if (!opts.nochain && cat.ball.room < 150 && room.right > 70 && begin("walk", { dir: "R", dist: Math.min(room.right, 170 - cat.ball.room), then: "play" })) return true;
    // The ball's room, not the cat's: it lies in front of the cat.
    const budget = Math.max(0, Math.min(room.left - 10, cat.ball.room - 6));
    // Swats, and how far (px) the ball is sent by each one.
    const n = budget >= 150 ? 3 : 2;
    const d = clamp(budget / n, 48, 92);
    hide();
    act = {
      name: "play", i: 0, t: 0, el: 0, dur: 1e9, said: false, pri: 3, b: BEHAVIOURS.play, until: false, plan: null, then: null,
      play: { n, d, k: 0, phase: "pre", pt: 0, aim: 0.95, miss: 0, h0: 0, pre: 0 },
    };
    if (mode === "purr") mode = "sit";
    cat.ball.start();
    act.play!.pre = go("crouchPre") + 0.1;
    label();
    return true;
  }
  function updatePlay(dt: number) {
    const P = act!.play!;
    P.pt += dt;
    if (P.phase === "pre") {
      if (P.pt >= P.pre) {
        go("playA");
        toPhase(P, "aim");
      }
    } else if (P.phase === "aim") {
      if (P.pt >= P.aim) {
        go("swatWind", 0.24);
        toPhase(P, "wind");
      }
    } else if (P.phase === "wind") {
      if (P.pt >= 0.34) {
        cat.ball.arm(P.d * between(0.92, 1.08));
        P.h0 = cat.ball.hits;
        go("swatHit", 0.14);
        toPhase(P, "strike");
      }
    } else if (P.phase === "strike") {
      if (P.pt >= 0.34) {
        if (cat.ball.hits === P.h0) {
          P.miss++;
          cat.ball.disarm();
        }
        go("playA");
        toPhase(P, "back");
      }
    } else if (P.phase === "back") {
      if ((cat.ball.settled && P.pt > 0.5) || P.pt > 2.2) {
        P.k++;
        if (P.k >= P.n || P.miss) toPhase(P, "done");
        else {
          const dx = cat.ball.followDx();
          if (Math.abs(dx) < 6) {
            P.aim = 0.35;
            toPhase(P, "aim");
          } else {
            P.dir = dx < 0 ? "L" : "R";
            P.up = go(P.dir === "L" ? "chaseUpL" : "chaseUpR");
            toPhase(P, "rise");
          }
        }
      }
    } else if (P.phase === "rise") {
      if (P.pt >= P.up!) {
        cat.walkBy(cat.ball.followDx(), between(100, 118), false, true);
        go(P.dir === "L" ? "chaseL" : "chaseR");
        toPhase(P, "follow");
      }
    } else if (P.phase === "follow") {
      if (P.pt > 0.3 && !cat.walking) {
        if (Math.abs(cat.ball.followDx()) > 14) P.miss++;
        if (P.miss) toPhase(P, "done");
        else {
          P.crouch = go("playA");
          toPhase(P, "down");
        }
      }
    } else if (P.phase === "down") {
      if (P.pt >= P.crouch!) {
        P.aim = 0.35;
        toPhase(P, "aim");
      }
    } else if (P.phase === "done") {
      // The look at the ball ends, it sits back (the ball shrinks away with the pose).
      if (P.pt === dt) {
        cat.ball.release();
        go("sit");
      }
      if (P.pt >= 0.7) finish();
    }
  }

  // ---- acts: a script of key poses
  function begin(name: string, opts: WalkOptions = {}): boolean {
    if (name === "play") return beginPlay(opts);
    let b: Behaviour | undefined = BEHAVIOURS[name];
    let plan: Plan | null = null;
    if (name === "walk") {
      plan = planWalk(opts.dir, opts);
      if (!plan) return false;
      const L = plan.dir === "L";
      const steps: Step[] = [
        [L ? "riseL" : "riseR", null, 0],
        [L ? "walkL" : "walkR", null, "walk"],
        [L ? "standL" : "standR", null, 0.2],
        [L ? "sitL" : "sitR", null, 0.5],
      ];
      // A walk that makes room for the play: it turns back and sits, then the play starts; any other walk goes straight on, home.
      if (opts.then) steps.push(["sit", null, 0]);
      // The walk that makes room for the play says nothing (the play has its own bubble), nor does the way home.
      b = { pri: 1, steps, say: opts.then ? undefined : [S.says.walk, 0.35, 1.6] };
    }
    if (name === "home") {
      const x = cat.walkX;
      if (Math.abs(x) < 2) return false;
      const L = x > 0;
      plan = { dir: L ? "L" : "R", dist: Math.abs(x), speed: between(95, 125), home: true };
      // Already on its legs (a walk cut short): it only turns round.
      const up = ["standL", "standR", "walkL", "walkR", "chaseL", "chaseR"].includes(cat.pose);
      b = {
        pri: 1,
        steps: [
          [up ? (L ? "standL" : "standR") : L ? "riseL" : "riseR", null, 0],
          [L ? "walkL" : "walkR", null, "walk"],
          [L ? "standL" : "standR", null, 0.2],
          [L ? "sitL" : "sitR", null, 0.35],
          ["sit", null, 0],
        ],
      };
    }
    if (!b) return false;
    if (name !== "home") hide();
    act = { name, i: -1, t: 0, el: 0, dur: 0, said: !b.say, pri: b.pri, b, until: false, plan, then: opts.then ?? null };
    if (mode === "purr" || (mode === "sleep" && name === "wake")) mode = "sit";
    next();
    label();
    return true;
  }
  function next() {
    const a = act!;
    const b = a.b;
    a.i++;
    if (a.i >= b.steps.length) {
      finish();
      return;
    }
    const [pose, blend, hold] = b.steps[a.i];
    const h = typeof hold === "number" ? hold : hold === "walk" ? 0 : between(hold[0], hold[1]);
    a.t = 0;
    a.until = hold === "walk";
    const blended = go(pose, blend);
    a.dur = a.until ? 12 : (blend == null ? blended : blend) + h;
    if (a.plan && a.i === 1) {
      if (a.plan.home) cat.walkBy(-cat.walkX, a.plan.speed, true, true);
      else cat.walkBy((a.plan.dir === "L" ? -1 : 1) * a.plan.dist, a.plan.speed);
    }
  }
  function finish() {
    const done = act!;
    act = null;
    if (done.name === "sleepIn") {
      mode = "sleep";
      zT = 1.0;
      label();
      return;
    }
    mode = "sit";
    pick = between(5, 12);
    idle = done.name === "wake" ? 0 : idle;
    label();
    // The way home starts at once after the walk's own pause, after a beat otherwise; after a way home that fell short, not for 4 s.
    homeWait = done.name === "home" ? (Math.abs(cat.walkX) > 2 ? 4 : 0) : done.name === "walk" ? 0 : 0.5;
    // A walk that made room for the play that follows it.
    if (done.then) begin(done.then, { nochain: true });
  }
  /** May a request of this priority break in on what is running? */
  const free = (pri: number) => (!act ? mode !== "sleep" : act.pri < pri);
  function request(name: string, opts?: WalkOptions) {
    const b = BEHAVIOURS[name];
    if (!canAnimate() || (b && !free(b.pri))) return false;
    if (mode === "purr") mode = "sit";
    return begin(name, opts);
  }
  /** Drops whatever is running (a click always gets its way). */
  function interrupt() {
    act = null;
    cat.stopWalk();
    cat.ball.release();
    if (mode === "purr") mode = "sit";
    hide();
  }

  // ---- hold mode: purr (on a click for a few seconds, or while the pointer rests on the cat)
  function enterPurr(seconds = 0) {
    mode = "purr";
    act = null;
    calmT = 0;
    purrUntil = seconds ? clock + seconds : 0;
    go("purr");
    show(S.bubble.purr, 2.4);
    label();
  }
  function leaveHold() {
    mode = "sit";
    go("sit");
    pick = between(5, 12);
    homeWait = 0.4;
    hide(S.bubble.purr);
    label();
  }

  // ---- input
  function wake() {
    if (mode === "sleep") {
      mode = "sit";
      wokeAt = clock;
      hide(S.bubble.sleep);
      begin("wake");
      return true;
    }
    if (act && act.name === "sleepIn") {
      act = null;
      mode = "sit";
      go("sit");
      hide();
      label();
    }
    return false;
  }
  /** Any input of the visitor's: the idle clock starts again, and a sleeping cat wakes. */
  function activity() {
    idle = 0;
    wake();
  }

  /** A click: one behaviour at random from the click pool, never the one before. */
  function poke() {
    idle = 0;
    // The press that woke it only wakes it.
    if (clock - wokeAt < 0.9) return;
    if (!canAnimate()) {
      // The cat sits still and says so; the bubble goes by a timer, for a page with no frames to count.
      show(S.bubble.meow, 0);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => hide(S.bubble.meow), 1500);
      return;
    }
    const pool = CLICKS.filter((n) => n !== last && (n !== "walk" || canWalk()));
    const name = pool[Math.floor(random() * pool.length)];
    last = name;
    interrupt();
    if (name === "purr") enterPurr(PURR_CLICK);
    else if (begin(name) && act) {
      // A behaviour a click picked plays through, even with the pointer resting on the cat.
      act.click = true;
    }
  }

  /** The pointer settling on the cat while it walks: it stops where it is. */
  function interruptWalkFree() {
    if (act && act.plan && !act.click) {
      act = null;
      cat.stopWalk();
    }
  }

  function choose() {
    let pool = PICKS.filter(([n]) => n !== last);
    for (let tries = 0; tries < 4; tries++) {
      let sum = 0;
      pool.forEach((p) => {
        sum += p[1];
      });
      let k = random() * sum;
      let name = pool[0][0];
      for (const [n, w] of pool) {
        k -= w;
        if (k <= 0) {
          name = n;
          break;
        }
      }
      if (request(name)) {
        last = name;
        return;
      }
      // It could not start (a walk with no room): try another.
      pool = pool.filter(([n]) => n !== name);
      if (!pool.length) return;
    }
  }

  /** Motion off or reduced: back to the still sitting cat. */
  function motionChanged() {
    if (canAnimate()) return;
    act = null;
    mode = "sit";
    cat.stopWalk();
    cat.ball.release();
    cat.snapPose("sit");
    label();
    hide();
  }

  // ---- per frame
  function update(dt: number) {
    clock += dt;
    const o = cat.out;
    // The button and every behaviour: only while the cat has landed from its entrance and is on screen (it is the hero's, so it scrolls with the
    // hero; while the hero is out of view its simulation is paused, and so is this: the scheduler's clock, the idle clock and any behaviour in hand wait for it).
    const whole = o.on && o.landed && o.formed > 0.97;
    if (whole !== usable) {
      usable = whole;
      stage.available(whole);
      if (!whole) {
        hide();
        hovering = false;
      }
      label();
    }
    stage.place();
    if (say.until && clock > say.until) hide();
    if (!canAnimate() || !whole) return;

    // How fast the pointer moves (it still tells a rest from a pass).
    const v = dt > 0 ? Math.hypot(pointer.x - px, pointer.y - py) / dt : 0;
    px = pointer.x;
    py = pointer.y;
    pSpeed += (Math.min(v, 6000) - pSpeed) * (1 - Math.exp(-dt * 12));
    const mouse = pointer.type === "mouse" && pointer.inside;

    // Asleep: the slow Zzz bubble, nothing else.
    if (mode === "sleep" && !act) {
      zT -= dt;
      if (zT <= 0) {
        if (say.text === S.bubble.sleep) {
          hide();
          zT = 1.1;
        } else if (!cat.morphing) {
          show(S.bubble.sleep, 0);
          zT = 2.6;
        } else zT = 0.4;
      }
      return;
    }

    // The act in hand.
    if (act) {
      act.t += dt;
      act.el += dt;
      if (!act.said && act.b.say && act.el >= act.b.say[1]) {
        act.said = true;
        show(line(act.b.say[0]), act.b.say[2] || 1.8);
      }
      if (act.play) updatePlay(dt);
      else if (act.until ? (act.t > 0.25 && !cat.walking) || act.t >= act.dur : act.t >= act.dur) next();
      // That act was the yawn before sleep: it has just finished and the cat is asleep.
      if (mode === "sleep") return;
    }

    if (mouse && hovering) {
      hoverT += pSpeed < 450 ? dt : 0;
      stillT = pSpeed < 140 ? stillT + dt : 0;
    } else {
      hoverT = 0;
      stillT = 0;
    }

    // Purr: held while the pointer rests on the cat (or for a few seconds after a click).
    if (mode === "purr") {
      if (purrUntil) {
        if (clock > purrUntil) leaveHold();
      } else if (!(hovering && mouse)) {
        calmT += dt;
        if (calmT > 0.45) {
          calmT = 0;
          leaveHold();
        }
      } else calmT = 0;
      idle = 0;
      return;
    }

    // The pointer resting on the cat: a slow blink, then a purr.
    if (mouse && hovering) {
      if (!hoverBlinked && stillT > 0.5 && (!act || (act.pri <= 1 && !act.click))) {
        hoverBlinked = true;
        interruptWalkFree();
        begin("slowH");
      } else if (hoverT >= 1.5 && (!act || (act.pri <= 1 && act.name !== "slowH" && !act.click))) {
        interruptWalkFree();
        act = null;
        enterPurr();
        return;
      }
    }

    // Nothing running: the idle clock, and the random scheduler.
    if (!act && mode === "sit") {
      // Away from its place and nothing to do: walk home, before anything else (a sleep or the next behaviour starts from home).
      homeWait -= dt;
      if (homeWait <= 0 && Math.abs(cat.walkX) > 2 && !cat.walking) {
        if (begin("home")) return;
        homeWait = 4;
      }
      idle += dt;
      if (idle >= IDLE_SLEEP) {
        begin("sleepIn");
        return;
      }
      if (!hovering) {
        pick -= dt;
        if (pick <= 0) {
          pick = between(5, 12);
          choose();
        }
      }
      // The clock runs through a behaviour too: 5 s without input, and the sleep starts as soon as it ends.
    } else if (act) idle += dt;
  }

  label();
  return {
    update,
    activity,
    click() {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      poke();
    },
    /** The pointer enters or leaves the cat's button; only a mouse hovers. */
    hover(on: boolean, type: string) {
      if (!on) {
        hovering = false;
        return;
      }
      if (type !== "mouse") return;
      hovering = true;
      hoverT = stillT = 0;
      hoverBlinked = false;
    },
    /** Touch: a long press purrs, and the tap that ends it is not a click. */
    press(type: string) {
      if (type !== "touch") return;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => {
        suppressClick = true;
        idle = 0;
        if (!wake() && canAnimate() && free(2) && mode === "sit") enterPurr(PURR_PRESS);
      }, LONG_PRESS);
    },
    release() {
      clearTimeout(pressTimer);
    },
    /** A finger that moves is a swipe, not a press. */
    move(type: string, movement: number) {
      if (type === "touch" && movement > 8) clearTimeout(pressTimer);
    },
    motionChanged,
    /** What the cat is doing: the act's name, else its mode. */
    get state() {
      return act ? act.name : mode;
    },
    get said() {
      return say.text;
    },
    dispose() {
      clearTimeout(pressTimer);
      clearTimeout(hideTimer);
    },
  };
}

export type Brain = ReturnType<typeof createBrain>;

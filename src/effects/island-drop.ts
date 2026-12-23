import { gsap } from "gsap";
import { stroke } from "./device-pixels";
import { BAYER8, clamp, ez, lerp } from "./loader-layout";
import { col } from "./loader-palette";

// The Dynamic Island's entrance (DESIGN.md, Effects): a White pixel-stepped droplet hangs from the top edge,
// swells, lets go, falls and stretches with its speed, hits the spot where the island will rest
// (a flat squash, a damped rebound, splash droplets, two dithered rings in Red echoing the
// loader's), and squares up into the island's seed cell. At that moment the island takes over,
// White at first, and swells into the mini island on a spring (`dynamic-island.ts`). The droplet is
// drawn on one small canvas of whole-cell rows, so every edge is on the cell grid; its profile is
// the loader's blob (tear 1 is a droplet, tear 0 a round blob, `u` 1 the square).

/** Seconds, as in `DESIGN.md` (Effects, Dynamic Island): the fall, the hit, the flat squash, the island taking over, and the end of everything. */
export const DROP_T = { fall: 0.3, hit: 0.58, flat: 0.07, swell: 0.7, end: 1.75 } as const;

/** The droplet's width, and the side of the seed cell the island starts from. */
const WIDTH = 13;
const SEED = 18;
/**
 * The rings the impact sends out: when each starts after the hit, how long it takes, and how far it
 * reaches (pixels). Both grow on `power2.out`, as the reference draws them (it declares `expo.out`
 * for the second and draws `power2.out`).
 */
const RINGS = [
  { delay: 0, duration: 0.95, reach: 100 },
  { delay: 0.13, duration: 0.8, reach: 64 },
] as const;
const RING_EASE = "power2.out";
const CANVAS = { width: 300, height: 120 };
const GRAVITY = 9;

/** How far ring `index` has grown (pixels) `after` seconds after the hit, with the share of its life it has lived; null while it is not out. */
export function ringAt(index: 0 | 1, after: number): { radius: number; life: number } | null {
  const r = RINGS[index];
  const life = (after - r.delay) / r.duration;
  if (life <= 0 || life >= 1) return null;
  return { radius: lerp(4, r.reach, ez(RING_EASE)(life)), life };
}

const smoothstep = (x: number) => x * x * (3 - 2 * x);
/** The eight splash droplets: a repeatable sideways and upward speed, start offset, and size in cells. */
const SPLASH = Array.from({ length: 8 }, (_, k) => {
  const hash = (n: number) => {
    const s = Math.sin((k * 7 + n) * 12.9898) * 43758.5453;
    return s - Math.floor(s);
  };
  return { vx: (hash(1) - 0.5) * 2 * 2.6, vy: 2.2 + 2 * hash(2), x0: (hash(3) - 0.5) * 0.7, size: 1 + Math.floor(hash(4) * 2) };
});

export type DropShape = { cy: number; w: number; h: number; tear: number; u: number };

/**
 * The droplet at time `t` seconds, or `null` once the island has taken over. `groundY` is the line it
 * lands on and `centerY` the centre of the island's seed cell, both from the top of the window.
 */
export function dropShape(t: number, groundY: number, centerY: number): DropShape | null {
  if (t < 0 || t >= DROP_T.swell) return null;
  let shape: { cy: number; w: number; h: number; tear: number };
  if (t < DROP_T.fall) {
    // Hanging from the top edge: the bulb swells, the tip stays at the edge, it jiggles.
    const f = t / DROP_T.fall;
    const e = ez("power2.out")(f);
    const wobble = Math.sin(2 * Math.PI * 9 * t) * Math.sin(Math.PI * f);
    const h = WIDTH * (0.35 + 0.95 * e) * (1 + 0.07 * wobble);
    const w = WIDTH * (0.4 + 0.5 * e) * (1 - 0.05 * wobble);
    shape = { cy: 0.44 * h, w, h, tear: 1 };
  } else if (t < DROP_T.hit) {
    // The fall: power3.in, stretching with its speed.
    const f = (t - DROP_T.fall) / (DROP_T.hit - DROP_T.fall);
    const e = ez("power3.in")(f);
    const v = 3 * f * f;
    const h = 1.3 * WIDTH * (1 + 0.2 * v);
    const w = WIDTH * (0.9 - 0.06 * v);
    shape = { cy: lerp(0.572 * WIDTH, groundY - (1.3 * WIDTH * 1.6) / 2, e), w, h, tear: 1 };
  } else {
    const after = t - DROP_T.hit;
    if (after < DROP_T.flat) {
      const a = ez("expo.out")(after / DROP_T.flat);
      const w = lerp(0.72 * WIDTH, 1.8 * WIDTH, a);
      const h = lerp(2.08 * WIDTH, WIDTH / 1.8, a);
      shape = { cy: groundY - h / 2, w, h, tear: 1 - a };
    } else {
      const bounce = 1 + 0.8 * Math.exp(-(after - DROP_T.flat) / 0.18) * Math.cos(2 * Math.PI * 2.8 * (after - DROP_T.flat));
      const w = WIDTH * bounce;
      const h = WIDTH / bounce;
      shape = { cy: groundY - h / 2, w, h, tear: 0 };
    }
  }
  // The last frames square the blob up into the island's seed cell.
  const u = smoothstep(clamp((t - (DROP_T.swell - 0.09)) / 0.09, 0, 1));
  if (u > 0) {
    shape.w = lerp(shape.w, SEED, u);
    shape.h = lerp(shape.h, SEED, u);
    shape.cy = lerp(shape.cy, centerY, u);
  }
  return { ...shape, u };
}

/**
 * The entrance's timeline: one tween of `t` from 0 to `DROP_T.end`, so every frame is a function of
 * the timeline's time. `frame` draws it, `onSwell` runs when the island takes over, `onEnd` at the end.
 */
export function buildDropTimeline(frame: (t: number) => void, { onSwell, onEnd }: { onSwell?: () => void; onEnd?: () => void }) {
  const clock = { t: 0 };
  let swelled = false;
  return gsap.timeline({ onComplete: onEnd }).to(clock, {
    t: DROP_T.end,
    duration: DROP_T.end,
    ease: "none",
    onUpdate: () => {
      if (!swelled && clock.t >= DROP_T.swell) {
        swelled = true;
        onSwell?.();
      }
      frame(clock.t);
    },
  });
}

export function createDrop(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!;
  let cell = 2;
  let cols = 0;
  let timeline: gsap.core.Timeline | null = null;

  function size() {
    const dpr = window.devicePixelRatio || 1;
    const cellDevice = Math.max(2, stroke(2, dpr));
    cell = cellDevice / dpr;
    cols = Math.ceil(CANVAS.width / cell);
    if (cols % 2) cols++;
    const rows = Math.ceil(CANVAS.height / cell);
    canvas.width = cols * cellDevice;
    canvas.height = rows * cellDevice;
    canvas.style.width = `${cols * cell}px`;
    canvas.style.height = `${rows * cell}px`;
    canvas.style.marginLeft = `${-(cols * cell) / 2}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function blob(cy: number, w: number, h: number, tear: number, u: number) {
    const rows = Math.max(2, Math.round(h / cell));
    const top = Math.round((cy - (rows * cell) / 2) / cell) * cell;
    g.fillStyle = col("white");
    for (let r = 0; r < rows; r++) {
      const v = (r + 0.5) / rows;
      const ellipse = Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2));
      const teardrop = v < 0.62 ? Math.pow(v / 0.62, 1.7) : Math.sqrt(Math.max(0, 1 - ((v - 0.62) / 0.38) ** 2));
      let half = (lerp(lerp(ellipse, teardrop, tear), 1, u) * w) / 2;
      if (half < 0.05 * cell) continue;
      if (u > 0.94 && rows >= 8) {
        // The stepped corners of the island: three cells.
        const edge = Math.min(r, rows - 1 - r);
        half = edge < 3 ? w / 2 - (3 - edge) * cell : w / 2;
      }
      half = Math.max(cell, Math.round(half / cell) * cell);
      g.fillRect((cols / 2) * cell - half, top + r * cell, half * 2, cell);
    }
  }

  /** A ring of Bayer-dithered cells, an ellipse squashed to `ratio`, at density `density`. */
  function ring(cx: number, cy: number, radius: number, thickness: number, density: number, ratio: number, colour: string) {
    if (density <= 0.01) return;
    const outer = radius + thickness / 2;
    const inner = Math.max(0, radius - thickness / 2);
    const j0 = Math.floor((cy - outer * ratio) / cell);
    const j1 = Math.ceil((cy + outer * ratio) / cell);
    const path = new Path2D();
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5) * cell;
      const dy = (y - cy) / ratio;
      if (Math.abs(dy) >= outer) continue;
      const x1 = Math.sqrt(outer * outer - dy * dy);
      const x0 = Math.abs(dy) < inner ? Math.sqrt(inner * inner - dy * dy) : 0;
      const row = BAYER8[((j % 8) + 8) % 8];
      for (const side of [-1, 1]) {
        const a = side > 0 ? cx + x0 : cx - x1;
        const b = side > 0 ? cx + x1 : cx - x0;
        const i0 = Math.floor(a / cell);
        const i1 = Math.ceil(b / cell);
        let run = -1;
        for (let i = i0; i <= i1; i++) {
          const x = (i + 0.5) * cell;
          const on = i < i1 && x >= a && x <= b && density > row[((i % 8) + 8) % 8];
          if (on) {
            if (run < 0) run = i;
          } else if (run >= 0) {
            path.rect(run * cell, j * cell, (i - run) * cell, cell);
            run = -1;
          }
        }
      }
    }
    g.fillStyle = colour;
    g.fill(path);
  }

  function draw(t: number, groundY: number, centerY: number) {
    g.clearRect(0, 0, CANVAS.width + cell * 2, CANVAS.height + cell * 2);
    const cx = (cols / 2) * cell;
    const after = t - DROP_T.hit;
    if (after > 0) {
      for (const index of [0, 1] as const) {
        const out = ringAt(index, after);
        if (!out) continue;
        const fade = Math.pow(1 - out.life, 1.2);
        ring(cx, groundY, out.radius, 5 * cell, 0.42 * fade, 0.34, col("redDim"));
        ring(cx, groundY, out.radius, 2 * cell, 0.8 * fade, 0.34, col("red"));
      }
      // The splash droplets the impact throws up, in arcs under gravity.
      g.fillStyle = col("white");
      for (const p of SPLASH) {
        const flight = after - 0.03;
        const life = (2 * p.vy) / GRAVITY;
        if (flight <= 0 || flight >= life) continue;
        const x = cx + (p.x0 + p.vx * flight) * WIDTH;
        const y = groundY - Math.max(0, p.vy * flight - 0.5 * GRAVITY * flight * flight) * WIDTH * 0.8;
        const side = cell * p.size;
        g.fillRect(Math.round(x / cell) * cell - side / 2, Math.round(y / cell) * cell - side / 2, side, side);
      }
    }
    const shape = dropShape(t, groundY, centerY);
    if (shape) blob(shape.cy, shape.w, shape.h, shape.tear, shape.u);
  }

  return {
    /**
     * Plays the entrance. `groundY` is the line the droplet lands on and `centerY` the centre of the
     * island's seed cell, both in CSS pixels from the top of the window. Call it inside the
     * motion engine's context, so a change of the FX switch reverts it.
     */
    play({ groundY, centerY, onSwell, onEnd }: { groundY: number; centerY: number; onSwell?: () => void; onEnd?: () => void }) {
      size();
      canvas.hidden = false;
      timeline = buildDropTimeline((t) => draw(t, groundY, centerY), {
        onSwell,
        onEnd: () => {
          canvas.hidden = true;
          g.clearRect(0, 0, CANVAS.width + cell * 2, CANVAS.height + cell * 2);
          timeline = null;
          onEnd?.();
        },
      });
      return timeline;
    },
    kill() {
      timeline?.kill();
      timeline = null;
      canvas.hidden = true;
    },
  };
}

export type Drop = ReturnType<typeof createDrop>;

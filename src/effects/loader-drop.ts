import { BAYER8, clamp, ditherCell, ez, hash, lerp, type Layout } from "./loader-layout";
import { col } from "./loader-palette";

// The opening of the film (Motion Logo Loader in `DESIGN.md`, Effects): a droplet hangs from the top
// edge, falls and stretches while the camera pushes in, hits a surface that sends dithered ripples
// out, rebounds, throws splash droplets, and swells into the first cell of the logo. Every frame is
// a function of the film's time, in device pixels.

/** Seconds: the droplet hangs, lets go, hits, and swells into the cell. */
export const DROP = { hang: 0.02, fall: 0.42, hit: 0.96, swellFrom: 1.3, swellTo: 1.75 };
/** The film draws the opening until this second, and the ripples until 2.5. */
export const OPENING_END = 2.6;
const RIPPLES_END = 2.5;
/** The squash on the hit takes this long, and the droplet's size at the end of the fall, in droplet widths. */
const FLAT = 0.07;
const FALL_END = { w: 0.72, h: 2.08 };
/** The three rings: when each starts after the hit, how long it lasts, how far it reaches (of the screen's short side), and its ease. */
const RINGS = [
  { delay: 0, duration: 1.55, reach: 0.56, ease: "power2.out" },
  { delay: 0.17, duration: 1.3, reach: 0.4, ease: "expo.out" },
  { delay: 0.36, duration: 1.05, reach: 0.27, ease: "power3.out" },
];
const SPLASH_COUNT = 11;
const GRAVITY = 9;
/** The camera's first zoom: the film opens on it, and the droplet is sized on the cell it becomes at this zoom. */
export const ZOOM_OPEN = 1.75;
/** The rebound after the squash, in seconds: the blob's width swings `hertz` times a second, and the swing dies away over `decay`. */
const REBOUND = { decay: 0.18, hertz: 2.8 };
/** The camera's kick on the hit, in seconds: it lasts `end`, and its push, its lift, and its sideways shake each swing at their own rate and die away over their own `decay`. */
const KICK = { end: 0.72, zoom: { decay: 0.12, hertz: 3 }, lift: { decay: 0.09, hertz: 6 }, shake: { decay: 0.1, hertz: 7 } };
/** The ripples' ground: its density rises over `rise` seconds after the hit, and falls away from `fadeFrom` over `fadeDuration`. */
const RIPPLE_GROUND = { rise: 0.2, fadeFrom: 1.8, fadeDuration: 0.65 };
/** The splash droplets leave `SPLASH_LAG` seconds after the hit, each up to `SPLASH_SPREAD` seconds later, and stay one cell wide for `SPLASH_LANDED` seconds once they have landed. */
const SPLASH_LAG = 0.03;
const SPLASH_SPREAD = 0.03;
const SPLASH_LANDED = 0.06;

const smooth = (x: number) => x * x * (3 - 2 * x);
/** The droplet's width: 0.46 of the cell it becomes (the cell at the camera's first zoom). */
const dropWidth = (layout: Layout) => 0.46 * ZOOM_OPEN * layout.C;
/** The ground the droplet lands on. */
const groundY = (layout: Layout) => layout.cy + 0.28 * dropWidth(layout);
/** The width of the blob after the squash: 1.8, then a taller rebound, then round. */
const spring = (tau: number) => 1 + 0.8 * Math.exp(-tau / REBOUND.decay) * Math.cos(2 * Math.PI * REBOUND.hertz * tau);

type Drop = { cx: number; cy: number; w: number; h: number; tear: number; u: number; mode: "hang" | "fall" | "land"; v?: number };

/** The droplet at time `t` (before the camera), or null when it is not on screen. */
function dropShape(t: number, layout: Layout): Drop | null {
  const D = dropWidth(layout);
  const cell = ZOOM_OPEN * layout.C;
  const ground = groundY(layout);
  if (t < DROP.hang || t >= DROP.swellTo) return null;
  if (t < DROP.fall) {
    // Hanging from the top edge: the bulb swells, the tip stays at the edge, it jiggles.
    const f = (t - DROP.hang) / (DROP.fall - DROP.hang);
    const e = ez("power2.out")(f);
    const wobble = Math.sin(2 * Math.PI * 9 * (t - DROP.hang)) * Math.sin(Math.PI * f);
    const h = D * (0.35 + 0.95 * e) * (1 + 0.07 * wobble);
    const w = D * (0.4 + 0.5 * e) * (1 - 0.05 * wobble);
    return { cx: layout.cx, cy: 0.44 * h, w, h, tear: 1, u: 0, mode: "hang" };
  }
  if (t < DROP.hit) {
    // The fall: power3.in, stretching with the speed.
    const f = (t - DROP.fall) / (DROP.hit - DROP.fall);
    const e = ez("power3.in")(f);
    const v = 3 * f * f;
    const h = 1.3 * D * (1 + 0.2 * v);
    const w = D * (0.9 - 0.06 * v);
    return { cx: layout.cx, cy: lerp(0.572 * D, ground - (1.3 * D * 1.6) / 2, e), w, h, tear: 1, u: 0, mode: "fall", v };
  }
  const tau = t - DROP.hit;
  const sx = spring(Math.max(0, tau - FLAT));
  let w: number;
  let h: number;
  let tear = 0;
  let u = 0;
  if (tau < FLAT) {
    const a = ez("expo.out")(tau / FLAT);
    w = lerp(FALL_END.w * D, 1.8 * D, a);
    h = lerp(FALL_END.h * D, D / 1.8, a);
    tear = 1 - a;
  } else {
    w = D * sx;
    h = D / sx;
  }
  let cy = ground - h / 2;
  if (t >= DROP.swellFrom) {
    // The swell grows out of the rebound: the spring fades as the blob squares up.
    const f = (t - DROP.swellFrom) / (DROP.swellTo - DROP.swellFrom);
    u = smooth(clamp(f * 1.6, 0, 1));
    const sxe = 1 + (sx - 1) * (1 - u);
    const grow = lerp(1, cell / D, ez("back.out(1.7)")(f));
    w = D * sxe * grow;
    h = (D / sxe) * grow;
    cy = lerp(ground - h / 2, layout.cy, smooth(f));
  }
  return { cx: layout.cx, cy, w, h, tear, u, mode: "land" };
}

/** A push in as the droplet nears the ground, then a damped kick and a tiny shake, in whole pixels. */
function camera(t: number, layout: Layout) {
  let z = 1;
  let dx = 0;
  let dy = 0;
  if (t >= DROP.fall && t < DROP.hit) {
    const f = (t - DROP.fall) / (DROP.hit - DROP.fall);
    z = 1 + 0.05 * f * f;
  } else if (t >= DROP.hit && t < DROP.hit + KICK.end) {
    const tau = t - DROP.hit;
    z = 1 + 0.05 * Math.exp(-tau / KICK.zoom.decay) * Math.cos(2 * Math.PI * KICK.zoom.hertz * tau);
    dy = Math.round(-0.012 * layout.Hd * Math.exp(-tau / KICK.lift.decay) * Math.cos(2 * Math.PI * KICK.lift.hertz * tau));
    dx = Math.round(0.004 * layout.Wd * Math.exp(-tau / KICK.shake.decay) * Math.sin(2 * Math.PI * KICK.shake.hertz * tau));
  }
  return { z, dx, dy };
}

/** A pixel-stepped blob: from a droplet (tear 1) or a round blob (tear 0) to the square cell (u 1), in rows of one dither cell. */
function blob(g: CanvasRenderingContext2D, layout: Layout, cx: number, cy: number, w: number, h: number, tear: number, u: number, color: string) {
  const cell = ditherCell(layout);
  const rows = Math.max(2, Math.round(h / cell));
  const top = cy - h / 2;
  g.fillStyle = color;
  for (let r = 0; r < rows; r++) {
    const v = (r + 0.5) / rows;
    const ellipse = Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2));
    const teardrop = v < 0.62 ? Math.pow(v / 0.62, 1.7) : Math.sqrt(Math.max(0, 1 - ((v - 0.62) / 0.38) ** 2));
    let half = (lerp(lerp(ellipse, teardrop, tear), 1, u) * w) / 2;
    if (u >= 0.999) half = w / 2;
    else if (half > 0.05 * cell) half = Math.max(cell / 2, Math.round((half * 2) / cell) * (cell / 2));
    else continue;
    const a = Math.round(top + (r * h) / rows);
    const b = Math.round(top + ((r + 1) * h) / rows);
    g.fillRect(Math.round(cx - half), a, Math.round(cx + half) - Math.round(cx - half), b - a);
  }
}

/**
 * The ripples: rings run out over a dithered ground, each bright Red at its leading edge and
 * decaying to dim, fading with distance, and shifting the Bayer pattern of the ground as it passes.
 */
function ripples(g: CanvasRenderingContext2D, layout: Layout, t: number, cam: ReturnType<typeof camera>) {
  const tau = t - DROP.hit;
  if (tau < 0 || t > RIPPLES_END) return;
  const cell = ditherCell(layout);
  const ground = groundY(layout);
  const ratio = 0.34;
  const base = Math.min(layout.Wd, layout.Hd * 1.1) * (layout.portrait ? 1.3 : 1.1);
  const rMax = 0.56 * base;
  const sigma = 3.2 * cell;
  const rise = smooth(clamp(tau / RIPPLE_GROUND.rise, 0, 1));
  const fade = smooth(clamp((t - RIPPLE_GROUND.fadeFrom) / RIPPLE_GROUND.fadeDuration, 0, 1));
  const density0 = 0.15 * rise * (1 - fade);
  const rings = RINGS.flatMap((ring) => {
    const f = (tau - ring.delay) / ring.duration;
    if (f <= 0 || f >= 1) return [];
    const R = lerp(0.05, 1, ez(ring.ease)(f)) * ring.reach * base;
    return [{ R, e: Math.pow(1 - R / (ring.reach * base), 1.2) }];
  });
  const spanX = rMax * cam.z;
  const i0 = Math.max(0, Math.floor((layout.cx + cam.dx - spanX) / cell) - 3);
  const i1 = Math.min(Math.ceil(layout.Wd / cell), Math.ceil((layout.cx + cam.dx + spanX) / cell) + 3);
  const spanY = rMax * ratio * cam.z;
  const centreY = layout.cy + (ground - layout.cy) * cam.z + cam.dy;
  const j0 = Math.max(0, Math.floor((centreY - spanY) / cell) - 3);
  const j1 = Math.min(Math.ceil(layout.Hd / cell), Math.ceil((centreY + spanY) / cell) + 3);
  const bright = new Path2D();
  const dim = new Path2D();
  for (let j = j0; j < j1; j++) {
    const y = layout.cy + ((j + 0.5) * cell - cam.dy - layout.cy) / cam.z;
    const dy = (y - ground) / ratio;
    for (let i = i0; i < i1; i++) {
      const x = layout.cx + ((i + 0.5) * cell - cam.dx - layout.cx) / cam.z;
      const dx = x - layout.cx;
      const q = Math.hypot(dx, dy);
      if (q > rMax && !rings.length) continue;
      let di = 0;
      let dj = 0;
      let lead = 0;
      let front = 0;
      for (const r of rings) {
        const dl = q - r.R;
        if (Math.abs(dl) > 9 * sigma) continue;
        const gate = Math.exp(-((dl / (3 * sigma)) ** 2));
        const phase = Math.sin((dl / sigma) * 1.5);
        dj += Math.round(2.4 * r.e * gate * phase);
        di += Math.round(1.4 * r.e * gate * Math.cos((dl / sigma) * 1.5) * Math.sign(dx));
        const profile = dl > 0 ? Math.exp(-((dl / (0.55 * sigma)) ** 2)) : Math.exp(dl / (2.4 * sigma));
        const light = r.e * profile;
        if (light > lead) lead = light;
        if (dl > -0.8 * sigma && dl < 0.8 * sigma && r.e > 0.3 && light > front) front = light;
      }
      const density = q < rMax ? density0 * (1 - smooth(q / rMax)) : 0;
      const threshold = BAYER8[(((j + dj) % 8) + 8) % 8][(((i + di) % 8) + 8) % 8];
      if (front > 0.2 && front > BAYER8[((j % 8) + 8) % 8][((i % 8) + 8) % 8]) bright.rect(i * cell, j * cell, cell, cell);
      else if ((lead > 0.05 && lead * 0.8 > threshold) || density > threshold) dim.rect(i * cell, j * cell, cell, cell);
    }
  }
  g.fillStyle = col("redDim");
  g.fill(dim);
  g.fillStyle = col("red");
  g.fill(bright);
}

const SPLASH = Array.from({ length: SPLASH_COUNT }, (_, k) => ({
  vx: (hash(k * 7 + 1) - 0.5) * 2 * 2.6,
  vy: 2.3 + 2 * hash(k * 7 + 2),
  x0: (hash(k * 7 + 3) - 0.5) * 0.7,
  size: 2 + Math.floor(hash(k * 7 + 4) * 2),
  delay: SPLASH_SPREAD * hash(k * 7 + 5),
}));

/** Pixel droplets thrown up by the impact, in arcs under gravity; each lands in the ground and is gone. */
function splash(g: CanvasRenderingContext2D, layout: Layout, t: number, cam: ReturnType<typeof camera>) {
  const tau = t - DROP.hit - SPLASH_LAG;
  if (tau <= 0) return;
  const D = dropWidth(layout);
  const cell = ditherCell(layout);
  const ground = groundY(layout);
  g.fillStyle = col("white");
  for (const p of SPLASH) {
    const tt = tau - p.delay;
    const life = (2 * p.vy) / GRAVITY;
    if (tt <= 0 || tt >= life + SPLASH_LANDED) continue;
    const x = layout.cx + (p.x0 + p.vx * Math.min(tt, life)) * D;
    const y = ground - Math.max(0, p.vy * tt - 0.5 * GRAVITY * tt * tt) * D;
    const size = cell * (tt > life ? 1 : p.size);
    const X = Math.round((layout.cx + (x - layout.cx) * cam.z + cam.dx) / cell) * cell;
    const Y = Math.round((layout.cy + (y - layout.cy) * cam.z + cam.dy) / cell) * cell;
    g.fillRect(X - size / 2, Y - size / 2, size, size);
  }
}

/** A speed streak above a falling thing: dither, longer and brighter the faster it goes. */
function streak(g: CanvasRenderingContext2D, layout: Layout, X: number, tip: number, length: number, halfWidth: number, gain: number) {
  const cell = ditherCell(layout);
  if (length < cell) return;
  g.fillStyle = col("line");
  for (let j = Math.floor((tip - length) / cell); j < Math.floor(tip / cell); j++) {
    const y = (j + 0.5) * cell;
    const alpha = (1 - (tip - y) / length) * gain;
    const row = BAYER8[((j % 8) + 8) % 8];
    for (let i = Math.floor((X - halfWidth) / cell); i <= Math.ceil((X + halfWidth) / cell); i++) {
      if (alpha > row[((i % 8) + 8) % 8]) g.fillRect(i * cell, j * cell, cell, cell);
    }
  }
}

/** Draws the opening at time `t`: the ripples always, and the droplet and its splash while there is one. */
export function drawOpening(g: CanvasRenderingContext2D, layout: Layout, t: number, withDrop: boolean) {
  const cam = camera(t, layout);
  ripples(g, layout, t, cam);
  if (!withDrop) return;
  const d = dropShape(t, layout);
  if (!d) return;
  const X = layout.cx + (d.cx - layout.cx) * cam.z + cam.dx;
  const Y = layout.cy + (d.cy - layout.cy) * cam.z + cam.dy;
  const w = d.w * cam.z;
  const h = d.h * cam.z;
  if (d.mode === "fall") streak(g, layout, X, Y - h / 2, 0.7 * h * d.v!, w * 0.14, 0.1 * d.v!);
  blob(g, layout, X, Y, w, h, d.tear, d.u, col("white"));
  splash(g, layout, t, cam);
}

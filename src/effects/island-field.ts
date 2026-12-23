import { stroke } from "./device-pixels";
import { BAYER8, clamp } from "./loader-layout";

// 1-Bit Dithering (DESIGN.md, Effects) behind the Dynamic Island's contents, in canvas 2D: a slow drifting
// value noise is compared with the 8 by 8 Bayer matrix, one canvas pixel per cell, written with
// `putImageData` at about 22 frames a second and scaled up with `image-rendering: pixelated`. It
// has two colours only: the page's Black and one dim warm tone made of the Red and Red light tokens at
// a low strength, so every lit cell is the same colour and the text above it always has the same,
// known contrast. The tone follows the section in view (the hero neutral, Projects Red,
// Contacts Red light); a live activity sends one soft ripple through it; it drifts faster while
// the island morphs and settles after; on a fine pointer it leans a little toward the pointer. It
// draws nothing while the island or the tab is not visible, and with FX off it is one still frame.

/** Frames a second while it runs (`DESIGN.md`, Effects). */
export const FIELD_FPS = 22;
/** How much of the warm tone each section lights, `DESIGN.md` (Effects). */
export const STRENGTH = { hero: 0.085, projects: 0.115, contacts: 0.115 } as const;
export type Tone = keyof typeof STRENGTH;

/** The noise's scale across and down a cell, its drift in cells per second, and how much a morph speeds it up. */
const SCALE_X = 0.07;
const SCALE_Y = 0.16;
const DRIFT = [0.1, 0.04] as const;
const MORPH_BOOST = 3.2;
/** The longest step one frame takes into the field, in seconds, so a stalled frame does not throw its drift. */
const MAX_STEP = 0.1;
/** One ripple: seconds, how far it reaches in pixels, how wide its ring is, and how bright. */
const RIPPLE = { duration: 1.0, reach: 300, width: 15, amplitude: 0.55 } as const;

type Rgb = readonly [number, number, number];
export type Colours = { base: Rgb; red: Rgb; redLight: Rgb };

type Channels = [number, number, number];

/** Writes into `out` the colour of every lit cell: the Black moved `strength` of the way to the Red-to-Red light mix at `redLightShare`. */
function toneInto(out: Channels, { base, red, redLight }: Colours, redLightShare: number, strength: number) {
  for (let c = 0; c < 3; c++) {
    const warm = red[c] + (redLight[c] - red[c]) * redLightShare;
    out[c] = Math.round(base[c] + (warm - base[c]) * strength);
  }
  return out;
}

/** The colour of every lit cell: the Black moved `strength` of the way to the Red-to-Red light mix at `redLightShare`. */
export const fieldTone = (colours: Colours, redLightShare: number, strength: number): Rgb =>
  toneInto([0, 0, 0], colours, redLightShare, strength);

// A value noise on a periodic 128 by 128 lattice, hashed once: the work per cell is four table reads.
const LATTICE = 128;
const lattice = new Float32Array(LATTICE * LATTICE);
for (let y = 0; y < LATTICE; y++) {
  for (let x = 0; x < LATTICE; x++) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    lattice[y * LATTICE + x] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
}
function valueNoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const x0 = xi & 127;
  const x1 = (xi + 1) & 127;
  const y0 = (yi & 127) * LATTICE;
  const y1 = ((yi + 1) & 127) * LATTICE;
  const a = lattice[y0 + x0];
  const b = lattice[y0 + x1];
  const c = lattice[y1 + x0];
  const d = lattice[y1 + x1];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Where the tone sits between Red (0) and Red light (1), and how strong it is, for a section. */
const toneOf = (tone: Tone) => ({ redLight: tone === "projects" ? 0 : tone === "contacts" ? 1 : 0.5, strength: STRENGTH[tone] });

export type Pointer = { x: number; y: number };

/**
 * What the island says each frame: how big it is, whether it morphs, where the pointer is (from its
 * centre). The island owns one of these and rewrites it; the loop that calls `tick` runs only while
 * the island and the tab are visible and motion is on.
 */
export type FieldFrame = { morphing: boolean; pointer: Pointer | null; width: number; height: number };

export function createField(canvas: HTMLCanvasElement, colours: Colours) {
  const context = canvas.getContext("2d", { alpha: false })!;
  let cols = 0;
  let rows = 0;
  let cell = 2;
  let image: ImageData | null = null;
  let pixels: Uint32Array | null = null;
  let palette = colours;
  let time = 0;
  let waited = 0;
  let boost = 0;
  let still = false;
  let drawn = false;
  const lit: Channels = [0, 0, 0];
  const current: { redLight: number; strength: number } = { redLight: 0.5, strength: STRENGTH.hero };
  const goal = { ...current };
  // The ripples in flight, as their ages, the oldest first (at most two); a frame writes their rings in place.
  const ripples: number[] = [];
  const ringRadius = [0, 0];
  const ringAmplitude = [0, 0];
  const lean = { x: 0, y: 0 };
  const pointerAt = { on: 0, x: 0, y: 0 };

  const pack = (r: number, g: number, b: number) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;

  function draw(width: number, height: number) {
    if (!image || !pixels) return;
    toneInto(lit, palette, current.redLight, current.strength);
    const litPixel = pack(lit[0], lit[1], lit[2]);
    const basePixel = pack(palette.base[0], palette.base[1], palette.base[2]);
    // Only the cells the island shows, and a margin for the next frames of a growing island, are
    // computed; the rest keep their last values, and a fresh canvas starts as the base colour.
    if (!drawn) pixels.fill(basePixel);
    const cx = cols / 2;
    const cy = rows / 2;
    const driftX = time * DRIFT[0];
    const driftY = time * DRIFT[1];
    const halfCols = width ? Math.min(cx, Math.ceil((width / 2 + 56) / cell)) : cx;
    const halfRows = width ? Math.min(cy, Math.ceil((height / 2 + 20) / cell)) : cy;
    const i0 = Math.floor(cx - halfCols);
    const i1 = Math.ceil(cx + halfCols);
    const j0 = Math.floor(cy - halfRows);
    const j1 = Math.ceil(cy + halfRows);
    const rings = ripples.length;
    for (let r = 0; r < rings; r++) {
      const f = ripples[r] / RIPPLE.duration;
      ringRadius[r] = RIPPLE.reach * (1 - (1 - f) ** 2.2);
      ringAmplitude[r] = RIPPLE.amplitude * (1 - f) ** 1.4;
    }
    const px = cx + pointerAt.x / cell;
    const py = cy + pointerAt.y / cell;
    for (let j = j0; j < j1; j++) {
      const threshold = BAYER8[j & 7];
      const y = (j + lean.y) * SCALE_Y + driftY;
      const y2 = y * 2.3 + 5.2;
      for (let i = i0; i < i1; i++) {
        const x = (i + lean.x) * SCALE_X + driftX;
        const noise = 0.65 * valueNoise(x, y) + 0.35 * valueNoise(x * 2.3 + 11.7 - time * 0.05, y2);
        let value = smooth(0.38, 0.86, noise) * 0.6;
        for (let r = 0; r < rings; r++) {
          const ex = (i - cx) * cell;
          const ey = (j - cy) * cell * 2.2;
          const distance = (Math.sqrt(ex * ex + ey * ey) - ringRadius[r]) / RIPPLE.width;
          if (distance < 3 && distance > -3) value += ringAmplitude[r] * Math.exp(-distance * distance);
        }
        if (pointerAt.on > 0.01) {
          const ex = (i - px) * cell;
          const ey = (j - py) * cell * 1.6;
          const spread = (ex * ex + ey * ey) / 900;
          if (spread < 6) value += 0.17 * pointerAt.on * Math.exp(-spread);
        }
        pixels[j * cols + i] = value > threshold[i & 7] ? litPixel : basePixel;
      }
    }
    context.putImageData(image, 0, 0);
    drawn = true;
  }

  /** One still frame at the tone of the section in view, with the pointer, the ripples, and the morph let go. */
  function paintStill() {
    current.redLight = goal.redLight;
    current.strength = goal.strength;
    draw(0, 0);
  }

  return {
    /** The colour of every lit cell now, for a check of the text's contrast. */
    get tone(): Rgb {
      return lit;
    },
    setColours(next: Colours) {
      palette = next;
      if (still) paintStill();
    },
    /** Sizes the canvas to cover `cssWidth` by `cssHeight` of the island on whole device pixels: one canvas pixel per cell of 2 px. */
    resize(cssWidth: number, cssHeight: number, dpr: number) {
      const cellDevice = Math.max(2, stroke(2, dpr));
      cell = cellDevice / dpr;
      cols = Math.ceil(cssWidth / cell);
      rows = Math.ceil(cssHeight / cell);
      if (cols % 2) cols++;
      if (rows % 2) rows++;
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${cols * cell}px`;
      canvas.style.height = `${rows * cell}px`;
      canvas.style.marginLeft = `${-(cols * cell) / 2}px`;
      canvas.style.marginTop = `${-(rows * cell) / 2}px`;
      image = context.createImageData(cols, rows);
      pixels = new Uint32Array(image.data.buffer);
      drawn = false;
      if (still) paintStill();
    },
    /** The tone of the section in view; `now` puts it there at once instead of crossfading. */
    setTone(tone: Tone, now: boolean) {
      const next = toneOf(tone);
      goal.redLight = next.redLight;
      goal.strength = next.strength;
      if (now) {
        current.redLight = goal.redLight;
        current.strength = goal.strength;
      }
      if (still) paintStill();
    },
    /** One soft ripple through the field, for a live activity. */
    ripple() {
      if (still) return;
      ripples.push(0);
      if (ripples.length > 2) ripples.shift();
    },
    /** FX off or reduced motion: the field is one still frame, drawn now, and runs no more. */
    setStill(on: boolean) {
      still = on;
      if (on) {
        ripples.length = 0;
        paintStill();
      }
    },
    /** Draws one frame now, at the current time, as the island appears. */
    drawNow(width: number, height: number) {
      if (!still) draw(width, height);
    },
    /** One frame of the page's ticker, `dt` seconds: draws about `FIELD_FPS` times a second. */
    tick(dt: number, { morphing, pointer, width, height }: FieldFrame) {
      if (still || !image) return;
      waited += Math.min(dt, MAX_STEP);
      if (waited < 1 / FIELD_FPS) return;
      const step = waited;
      waited = Math.min(waited - 1 / FIELD_FPS, 1 / FIELD_FPS);
      boost += ((morphing ? 1 : 0) - boost) * (1 - Math.exp(-step * (morphing ? 9 : 2.2)));
      time += step * (1 + MORPH_BOOST * boost);
      const follow = 1 - Math.exp(-step * 2.6);
      current.redLight += (goal.redLight - current.redLight) * follow;
      current.strength += (goal.strength - current.strength) * follow;
      for (let i = 0; i < ripples.length; i++) ripples[i] += step;
      // The oldest is first, so the ones that are over are at the front.
      while (ripples.length && ripples[0] > RIPPLE.duration) ripples.shift();
      if (pointer) {
        pointerAt.on += (1 - pointerAt.on) * (1 - Math.exp(-step * 6));
        pointerAt.x = pointer.x;
        pointerAt.y = pointer.y;
      } else pointerAt.on += (0 - pointerAt.on) * (1 - Math.exp(-step * 4));
      const toward = 1 - Math.exp(-step * 3);
      lean.x += ((pointer ? clamp(pointer.x / 200, -1, 1) : 0) * 7 - lean.x) * toward;
      lean.y += ((pointer ? clamp(pointer.y / 40, -1, 1) : 0) * 2.5 - lean.y) * toward;
      draw(width, height);
    },
  };
}

export type Field = ReturnType<typeof createField>;

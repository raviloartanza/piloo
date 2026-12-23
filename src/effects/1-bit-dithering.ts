import type { Plan } from "@/background/frame-plan";
import { stroke, watchDevicePixelRatio } from "./device-pixels";
import { BAYER8, clamp } from "./loader-layout";
import { loadPalette, u32 } from "./loader-palette";
import { gsap } from "./motion-engine";
import { createTickerLoop } from "./ticker-host";

// 1-Bit Dithering (DESIGN.md, Effects) on the Contacts panel: a field of noise in two close warm tones,
// rising toward the bottom, drifting, brightening a little under the pointer, dithered on canvas 2D
// at one canvas pixel per cell and scaled up with `image-rendering: pixelated`. It is drawn only
// while the panel is on screen, and rests as one still frame when motion is off. Its frames ride the
// page's ticker (`createTickerLoop`) only while the panel is on screen with motion on: out of view,
// or with motion off, the loop is not on the ticker at all. A frame reads nothing from the page and
// makes no object: the panel's place is read when the panel is sized, comes into view, or the pointer
// moves (at most every `REMEASURE` ms), and a scroll moves it by arithmetic.

/** CSS pixels per cell, as in `DESIGN.md` (Effects): the canvas draws each cell in whole device pixels. */
export const CELL = 4;
/** Frames a second while the panel is in view. */
export const FRAME_RATE = 22;
/** The moment of the field's still frame, in seconds of its drift. */
export const STILL_TIME = 3.4;
/** The pointer's glow: its strength, its size in cells (a Gaussian's two sigma squared), and how far outside the panel it still counts. */
export const GLOW_STRENGTH = 0.3;
export const GLOW_SPREAD = 420;
export const GLOW_REACH = 60;
/** How quickly the glow follows the pointer and fades in or out, per second. */
const FOLLOW = 10;
const FADE = 4;
/** The panel's place is read again after this long (ms) when the pointer moves. */
const REMEASURE = 100;

const hash = (x: number, y: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Smooth value noise: the hash of the four corners of the cell, eased between. */
export function valueNoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return (
    (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) +
    (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v
  );
}

export type Glow = { x: number; y: number; a: number };

/** How much light a cell holds, 0 to about 1, before the Bayer threshold turns it into on or off. */
export function fieldValue(x: number, y: number, rows: number, time: number, glow: Glow) {
  const rise = Math.pow(clamp((y / rows - 0.36) / 0.64, 0, 1), 1.1) * 0.8;
  const noise =
    valueNoise(x * 0.045 + time * 0.07, y * 0.06 - time * 0.05) * 0.65 +
    valueNoise(x * 0.12 - time * 0.11, y * 0.14 + time * 0.08) * 0.35;
  let value = rise * (0.35 + noise);
  if (glow.a > 0.01) {
    const dx = x - glow.x;
    const dy = y - glow.y;
    value += glow.a * GLOW_STRENGTH * Math.exp(-(dx * dx + dy * dy) / GLOW_SPREAD);
  }
  return value;
}

/**
 * Writes one frame of the field into `pixels` (`cols` × `rows`, packed): a lit cell takes Dither B
 * where its value is above one half, Dither A below it, and an unlit cell is transparent.
 */
export function drawField(
  pixels: Uint32Array,
  cols: number,
  rows: number,
  time: number,
  glow: Glow,
  tones: { a: number; b: number },
) {
  for (let y = 0; y < rows; y++) {
    const row = BAYER8[y & 7];
    for (let x = 0; x < cols; x++) {
      const value = fieldValue(x, y, rows, time, glow);
      pixels[y * cols + x] = value > row[x & 7] ? (value > 0.5 ? tones.b : tones.a) : 0;
    }
  }
}

/**
 * Sets the field up on `canvas` behind the panel `host`. `animate` is whether motion is on: with it
 * off the canvas holds one still frame. `active` says whether the field may move now; it rests while
 * the panel's own entrance plays, so that entrance owns the frame budget. Returns the cleanup.
 */
export function setupDitherPanel(host: HTMLElement, canvas: HTMLCanvasElement, { animate, active }: { animate: boolean; active: () => boolean }) {
  const context = canvas.getContext("2d")!;
  loadPalette(getComputedStyle(document.documentElement));
  const tones = { a: u32("ditherA"), b: u32("ditherB") };
  const glow: Glow = { x: -999, y: -999, a: 0 };
  const pointer = { x: 0, y: 0, mouse: false };

  let cols = 0;
  let rows = 0;
  let cell = CELL;
  let image: ImageData | undefined;
  let pixels = new Uint32Array(0);
  let visible = false;
  let drawn = false;
  let dirty = true;
  let sinceDraw = 0;
  let stopped = false;
  // The panel's place in the page and its size, as last read (`measureBox`).
  let pageLeft = 0;
  let pageTop = 0;
  let boxWidth = 0;
  let boxHeight = 0;
  let measuredAt = -Infinity;
  // The panel's own entrance was playing at the last frame, so the field rested.
  let resting = false;

  /** Reads where the panel stands in the page. Never in a frame. */
  function measureBox() {
    const box = host.getBoundingClientRect();
    pageLeft = box.left + scrollX;
    pageTop = box.top + scrollY;
    boxWidth = box.width;
    boxHeight = box.height;
    measuredAt = performance.now();
  }

  /** One canvas pixel per cell, each cell a whole number of device pixels, the canvas a little past the panel's edges where they do not divide. */
  function size() {
    if (stopped) return;
    const dpr = window.devicePixelRatio || 1;
    cell = stroke(CELL, dpr) / dpr;
    measureBox();
    cols = Math.max(1, Math.ceil(boxWidth / cell));
    rows = Math.max(1, Math.ceil(boxHeight / cell));
    canvas.width = cols;
    canvas.height = rows;
    canvas.style.width = `${(cols * cell).toFixed(4)}px`;
    canvas.style.height = `${(rows * cell).toFixed(4)}px`;
    image = new ImageData(cols, rows);
    pixels = new Uint32Array(image.data.buffer);
    dirty = true;
    if (!animate) draw(STILL_TIME);
    else if (visible) loop.wake();
  }

  function draw(time: number) {
    if (!image) return;
    drawField(pixels, cols, rows, time, glow, tones);
    context.putImageData(image, 0, 0);
    drawn = true;
    dirty = false;
  }

  /** The loop draws while the panel is on screen and there is a field to draw. */
  const loop = createTickerLoop(
    "1-bit-dithering",
    (): Plan => (visible && image ? "run" : "rest"),
    (dt) => {
      // While the panel's entrance plays, the field rests as it is.
      if (drawn && !active()) {
        resting = true;
        return;
      }
      // The entrance moved the panel: it is where it ends now.
      if (resting) {
        resting = false;
        measureBox();
      }
      const left = pageLeft - scrollX;
      const top = pageTop - scrollY;
      const near =
        pointer.mouse &&
        pointer.x > left - GLOW_REACH &&
        pointer.x < left + boxWidth + GLOW_REACH &&
        pointer.y > top - GLOW_REACH &&
        pointer.y < top + boxHeight + GLOW_REACH;
      if (near) {
        const follow = 1 - Math.exp(-FOLLOW * dt);
        const tx = (pointer.x - left) / cell;
        const ty = (pointer.y - top) / cell;
        glow.x = glow.a < 0.01 ? tx : glow.x + (tx - glow.x) * follow;
        glow.y = glow.a < 0.01 ? ty : glow.y + (ty - glow.y) * follow;
      }
      glow.a += ((near ? 1 : 0) - glow.a) * Math.min(1, dt * FADE);
      sinceDraw += dt;
      if (sinceDraw >= 1 / FRAME_RATE || dirty) {
        sinceDraw = 0;
        draw(gsap.ticker.time);
      }
    },
  );

  const move = (event: PointerEvent) => {
    pointer.mouse = event.pointerType === "mouse";
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (pointer.mouse && visible && performance.now() - measuredAt >= REMEASURE) measureBox();
  };
  const leave = () => void (pointer.mouse = false);

  size();
  const resize = new ResizeObserver(size);
  resize.observe(host);
  const view = new IntersectionObserver(
    (entries) => {
      visible = entries.at(-1)!.isIntersecting;
      if (visible) {
        dirty = true;
        measureBox();
        if (animate) loop.wake();
      } else loop.pause();
    },
    { rootMargin: "80px" },
  );
  view.observe(host);
  const stopScaling = watchDevicePixelRatio(size);
  // A late face changes the panel's height.
  void document.fonts.ready.then(size);

  if (animate) {
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("blur", leave);
  }

  return () => {
    stopped = true;
    loop.pause();
    removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
    removeEventListener("blur", leave);
    resize.disconnect();
    view.disconnect();
    stopScaling();
  };
}

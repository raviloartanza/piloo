import { gsap } from "./motion-engine";

// ASCII Effect (TOOLKIT.md), the large-number form on a 2D canvas: the digits are drawn with
// `fillText` into a mask at full size, the mask is averaged per cell, and a flowing noise picks the
// glyph from a ramp inside the digits while a faint dust drifts outside. Glyphs are stamped from a
// sprite sheet per colour, so a frame costs one `drawImage` per glyph.

/** The glyph ramp, light to dense, as in `DESIGN.md` (Effects, ASCII layers). */
export const RAMP = " .:-=+*#%@";
/** A cell in CSS pixels. */
export const CELL_W = 9;
export const CELL_H = 16;
/** Frames a second while the number moves; typing on redraws every frame. */
const FRAME_RATE = 16;
/** The moment of the noise that a still frame shows, for motion off. */
const STILL_TIME = 3.2;
/** The canvas backing store never takes more than twice the CSS size. */
const MAX_DPR = 2;

export type Tone = "ink" | "red" | "orange" | "dim";
const TONE_TOKENS: Record<Tone, string> = {
  ink: "--color-white",
  red: "--color-red",
  orange: "--color-orange",
  dim: "--color-ink-mute",
};

/** How many whole cells a canvas of this size holds, and the gap that centres them, in whole pixels. */
export function gridOf(width: number, height: number) {
  const cols = Math.floor(width / CELL_W);
  const rows = Math.floor(height / CELL_H);
  return {
    cols,
    rows,
    offsetX: Math.round((width - cols * CELL_W) / 2),
    offsetY: Math.round((height - rows * CELL_H) / 2),
  };
}

/** The share of each cell that the drawn digits cover, from the alpha of RGBA `pixels` `width` wide. */
export function averageMask(pixels: Uint8ClampedArray, width: number, cols: number, rows: number) {
  const mask = new Float32Array(cols * rows);
  // Every 4th row and every 3rd column of a cell is enough to tell how much of it is covered.
  const samples = Math.ceil(CELL_H / 4) * Math.ceil(CELL_W / 3);
  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      let covered = 0;
      for (let y = 0; y < CELL_H; y += 4) {
        for (let x = 0; x < CELL_W; x += 3) covered += pixels[((cy * CELL_H + y) * width + cx * CELL_W + x) * 4 + 3];
      }
      mask[cy * cols + cx] = covered / 255 / samples;
    }
  }
  return mask;
}

function hash(x: number, y: number) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = (x - xi) ** 2 * (3 - 2 * (x - xi));
  const v = (y - yi) ** 2 * (3 - 2 * (y - yi));
  const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
  const bottom = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
  return top * (1 - v) + bottom * v;
}

/** The flowing noise at a cell and a moment, 0 to 1. */
const flowAt = (cx: number, cy: number, t: number) =>
  valueNoise(cx * 0.16 + t * 0.35, cy * 0.24 - t * 0.5) * 0.65 + valueNoise(cx * 0.4 - t * 0.6, cy * 0.5 + t * 0.4) * 0.35;

/** Whether the typing on has reached a cell: left to right, a little scattered, `rev` from 0 to 1. */
export const isRevealed = (cx: number, cy: number, cols: number, rev: number) =>
  (cx / cols) * 0.82 + hash(cx + 5, cy + 9) * 0.18 < rev;

/**
 * The glyph of one cell, or null for an empty one. `coverage` is the mask of the cell, `flow` the
 * noise there, `dust` a fixed random value of the cell. The digits are drawn denser where the noise
 * runs high, in Red and Orange with White at the densest, and dimmer at their thin edges.
 */
export function glyphFor(coverage: number, flow: number, dust: number): { index: number; tone: Tone; alpha: number } | null {
  if (coverage > 0.12) {
    const density = Math.min(1, coverage * (0.55 + flow * 0.75) + 0.1);
    const index = Math.min(RAMP.length - 1, Math.max(1, Math.floor(density * 9.99)));
    let tone: Tone;
    if (coverage > 0.8) tone = index > 7 ? "red" : index > 5 ? "orange" : "ink";
    else tone = flow > 0.62 ? "orange" : "red";
    if (coverage < 0.45 && flow < 0.4) tone = "dim";
    return { index, tone, alpha: 1 };
  }
  const level = flow + dust * 0.35 - 0.2;
  if (level < 0.72) return null;
  return { index: level > 0.95 ? 3 : level > 0.82 ? 2 : 1, tone: "dim", alpha: 0.55 };
}

/** What the entrance holds of one number: its typing progress, and a way to ask for a redraw. */
export type AsciiNumber = { rev: number; invalidate(): void };

type Art = AsciiNumber & {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  label: string;
  visible: boolean;
  dirty: boolean;
  dpr: number;
  grid: ReturnType<typeof gridOf>;
  mask: Float32Array | null;
};

const rootStyle = () => getComputedStyle(document.documentElement);

/**
 * Draws the number named by each canvas's `data-label` (`01`, `02`, ...), while the canvas is in
 * view. With `animate` the noise flows at 16 frames a second; without it each number is one still
 * frame, drawn again only when its canvas changes size or the entrance types it. The canvases are
 * decorative: the caller marks them `aria-hidden`. Returns the numbers, in canvas order, and the cleanup.
 */
export function setupAsciiNumbers(canvases: HTMLCanvasElement[], { animate }: { animate: boolean }) {
  let ready = false;
  let ended = false;
  let lastFrame = -Infinity;
  const sheets = new Map<Tone, { sheet: HTMLCanvasElement; width: number; height: number; dpr: number }>();

  const arts: Art[] = canvases.map((canvas) => {
    const art: Art = {
      canvas,
      context: canvas.getContext("2d")!,
      label: canvas.dataset.label!,
      visible: false,
      dirty: true,
      dpr: 1,
      grid: gridOf(0, 0),
      mask: null,
      rev: 1,
      invalidate() {
        art.dirty = true;
      },
    };
    return art;
  });

  const sheetFor = (tone: Tone, dpr: number) => {
    const held = sheets.get(tone);
    if (held && held.dpr === dpr) return held;
    const width = Math.round(CELL_W * dpr);
    const height = Math.round(CELL_H * dpr);
    const sheet = document.createElement("canvas");
    sheet.width = width * RAMP.length;
    sheet.height = height;
    const g = sheet.getContext("2d")!;
    g.fillStyle = rootStyle().getPropertyValue(TONE_TOKENS[tone]).trim();
    g.font = `500 ${Math.round(13 * dpr)}px ${rootStyle().getPropertyValue("--font-jetbrains")}`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    [...RAMP].forEach((glyph, index) => {
      if (glyph !== " ") g.fillText(glyph, width * index + width / 2, Math.round(12 * dpr));
    });
    const made = { sheet, width, height, dpr };
    sheets.set(tone, made);
    return made;
  };

  /** Measures the canvas, sizes its backing store, and samples the digits into a mask. */
  const build = (art: Art) => {
    const { canvas } = art;
    // The layout size, not the bounding box: a slot scaled down at rest would measure small.
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < CELL_W || height < CELL_H) return false;
    art.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(width * art.dpr);
    canvas.height = Math.round(height * art.dpr);
    art.grid = gridOf(width, height);
    const { cols, rows } = art.grid;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = cols * CELL_W;
    maskCanvas.height = rows * CELL_H;
    const g = maskCanvas.getContext("2d", { willReadFrequently: true })!;
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const size = Math.min(maskCanvas.height * 0.98, maskCanvas.width * 0.5);
    g.font = `700 ${size}px ${rootStyle().getPropertyValue("--font-pixelify")}`;
    g.fillText(art.label, maskCanvas.width / 2, maskCanvas.height * 0.53);
    art.mask = averageMask(g.getImageData(0, 0, maskCanvas.width, maskCanvas.height).data, maskCanvas.width, cols, rows);
    art.dirty = true;
    return true;
  };

  const draw = (art: Art, t: number) => {
    const { context, grid, mask, dpr } = art;
    if (!mask) return;
    context.clearRect(0, 0, art.canvas.width, art.canvas.height);
    for (let cy = 0; cy < grid.rows; cy++) {
      for (let cx = 0; cx < grid.cols; cx++) {
        if (art.rev < 1 && !isRevealed(cx, cy, grid.cols, art.rev)) continue;
        const glyph = glyphFor(mask[cy * grid.cols + cx], flowAt(cx, cy, t), hash(cx, cy));
        if (!glyph) continue;
        const { sheet, width, height } = sheetFor(glyph.tone, dpr);
        context.globalAlpha = glyph.alpha;
        context.drawImage(
          sheet,
          width * glyph.index,
          0,
          width,
          height,
          Math.round((grid.offsetX + cx * CELL_W) * dpr),
          Math.round((grid.offsetY + cy * CELL_H) * dpr),
          width,
          height,
        );
      }
    }
    context.globalAlpha = 1;
  };

  const tick = (time: number) => {
    if (!ready) return;
    const flowing = animate && time - lastFrame >= 1 / FRAME_RATE;
    if (flowing) lastFrame = time;
    for (const art of arts) {
      if (!art.visible || !art.mask) continue;
      // The typing on and the flowing noise redraw at the frame rate; anything else, when it is made dirty.
      if (art.dirty || flowing) {
        draw(art, animate ? time : STILL_TIME);
        art.dirty = false;
      }
    }
  };

  const rebuildVisible = () =>
    arts.forEach((art) => {
      art.mask = null;
      if (art.visible) build(art);
    });

  const sizes = new ResizeObserver(rebuildVisible);
  const views = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const art = arts.find((candidate) => candidate.canvas === target)!;
      art.visible = isIntersecting;
      if (isIntersecting && ready && !art.mask) build(art);
    }
  });
  canvases.forEach((canvas) => {
    sizes.observe(canvas);
    views.observe(canvas);
  });

  // The canvas needs both faces before it can measure the digits and stamp the glyphs.
  const mono = rootStyle().getPropertyValue("--font-jetbrains");
  const pixel = rootStyle().getPropertyValue("--font-pixelify");
  void Promise.all([document.fonts.load(`700 40px ${pixel}`, "0123456789"), document.fonts.load(`500 13px ${mono}`, RAMP)]).then(() => {
    if (ended) return;
    ready = true;
    rebuildVisible();
  });

  gsap.ticker.add(tick);
  return {
    numbers: arts as AsciiNumber[],
    cleanup() {
      ended = true;
      gsap.ticker.remove(tick);
      sizes.disconnect();
      views.disconnect();
    },
  };
}

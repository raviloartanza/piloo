import { smooth } from "@/background/math";
import { hash, type Layout } from "./loader-layout";
import { FLICKER_EVERY, HEAT, blockFor, createRiftPlan, heatBand, ms, type CrackBlock, type RiftPlan } from "./rift-plan";

// Pixel Transition, rift form (DESIGN.md, Effects): a canvas 2D over the page, the size of the screen in
// device pixels, that holds the cover as a bitmap of its own (the loader's last frame, drawn by the
// loader) and breaks it into square blocks, from the centre outward, behind a ragged stepped edge:
// first the crack, then the opening, its lip burning through White, Red light, and Red. A block is
// copied from the bitmap with `drawImage`, so the crack opens on exactly what was on screen. The
// plan is `rift-plan.ts`; this module paints it and runs it. Under motion off there is no rift.

/** White and Red light are the page's own; the heat's Red is a stronger one than the page's Red token, as in the reference. */
const HEAT_RED = "oklch(0.62 0.21 27)";
const TOKENS = { white: "--color-white", redLight: "--color-red-light" };
/** How many blocks of heat a lip carries: the band's width in blocks. */
const LIP = 11;
const FLICKER_MS = ms(FLICKER_EVERY);
/** The crack's first spark: the centre block and its four neighbours flash as it is born, for this long (seconds). */
const SPARK = 0.22;
const SPARK_MS = ms(SPARK);
const SPARKS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

export type Rgb = readonly [number, number, number];
export type HeatColours = { white: Rgb; redLight: Rgb; red: Rgb };

const css = (r: number, g: number, b: number) => `rgb(${r} ${g} ${b})`;

/**
 * Paints the frames of a plan with a given set of colours. It keeps the strings of the colours it
 * has made, and creates no object while it draws.
 */
export function createPainter({ white, redLight, red }: HeatColours) {
  const byte = (c: Rgb): [number, number, number] => [Math.round(c[0] * 255), Math.round(c[1] * 255), Math.round(c[2] * 255)];
  const band = [null, css(...byte(white)), css(...byte(redLight)), css(...byte(red))];
  const blends = new Map<number, string>();
  const box = new Int32Array(4);
  let target: CanvasRenderingContext2D;
  let source: CanvasImageSource;
  let plan: RiftPlan;
  /** The moment of the frame being drawn, in ms after the first block. */
  let now = 0;

  /** Whether a block of the crack line is born and still on the cover: not yet under the gap. */
  const live = (c: CrackBlock) => c.t <= now && !(plan.open[c.i] && c.y >= plan.ylo[c.i] - plan.shU[c.i] && c.y <= plan.yhi[c.i] + plan.shD[c.i]);

  /** The crack line: White-hot as it appears, settling to Red light, with a flare back to White now and then. */
  function lineColour(age: number, block: CrackBlock, t: number) {
    const slot = Math.floor(t / FLICKER_MS + hash(block.n * 5 + 1) * 4);
    let m = smooth(70, 330, age);
    if (age > 330 && hash(block.n * 11 + slot * 313) < 0.2) m *= 0.2;
    const k = m * (block.branch ? 1 : 0.85);
    const r = Math.round((white[0] + (redLight[0] - white[0]) * k) * 255);
    const g = Math.round((white[1] + (redLight[1] - white[1]) * k) * 255);
    const b = Math.round((white[2] + (redLight[2] - white[2]) * k) * 255);
    const key = (r << 16) | (g << 8) | b;
    let made = blends.get(key);
    if (made === undefined) blends.set(key, (made = css(r, g, b)));
    return made;
  }

  const fill = (u: number, v0: number, v1: number, style: string) => {
    if (!plan.rect(u, v0, v1, box)) return;
    target.fillStyle = style;
    target.fillRect(box[0], box[1], box[2], box[3]);
  };
  const blit = (u: number, v0: number, v1: number) => {
    if (plan.rect(u, v0, v1, box)) target.drawImage(source, box[0], box[1], box[2], box[3], box[0], box[1], box[2], box[3]);
  };

  /** The heat on one lip of a column's gap: `start` is the first row beyond it, `step` the way outward. */
  function burn(i: number, u: number, start: number, step: 1 | -1, age: number, t: number) {
    const rows = 2 * plan.halfRows + 1;
    for (let k = 0; k < LIP; k++) {
      const v = start + step * k;
      if (step < 0 ? v < -plan.halfRows - 1 : v > plan.halfRows + 1) break;
      if (step < 0 ? v > plan.halfRows + 1 : v < -plan.halfRows - 1) continue;
      const style = band[heatBand(k, i * rows + v + plan.halfRows, age, t)];
      if (style) fill(u, v, v + 1, style);
    }
  }

  /** Draws the frame the plan is at, `t` ms after the first block, into `context`, with the cover copied from `cover`. */
  function draw(context: CanvasRenderingContext2D, cover: CanvasImageSource, riftPlan: RiftPlan, t: number) {
    target = context;
    source = cover;
    plan = riftPlan;
    now = t;
    const { columns, halfColumns, open, ylo, yhi, shU, shD, tOp, cells } = plan;
    context.clearRect(0, 0, plan.width, plan.height);
    // The cover, column by column (a column is one block wide along the crack): whole until it opens, then above and below the gap.
    for (let i = 0; i < columns; i++) {
      const u = i - halfColumns;
      if (!open[i]) {
        blit(u, -Infinity, Infinity);
        continue;
      }
      blit(u, -Infinity, ylo[i] - shU[i]);
      blit(u, yhi[i] + shD[i] + 1, Infinity);
    }
    // The burn on both lips.
    for (let i = 0; i < columns; i++) {
      if (!open[i]) continue;
      const u = i - halfColumns;
      burn(i, u, ylo[i] - shU[i] - 1, -1, t - tOp[i], t);
      burn(i, u, yhi[i] + shD[i] + 1, 1, t - tOp[i], t);
    }
    // The crack line, on the cover that has not opened yet at that place: embers beside it first, then its blocks.
    for (let n = 0; n < cells.length; n++) {
      const c = cells[n];
      if (c.branch || !live(c) || t - c.t < 50) continue;
      const slot = Math.floor(t / FLICKER_MS + hash(c.n * 7 + 2) * 4);
      for (let dv = -1; dv <= 1; dv += 2) {
        const h = hash(c.n * 23 + (dv + 2) * 101 + slot * 53);
        if (h > 0.22) continue;
        const v = c.y + dv;
        if (open[c.i] && v >= ylo[c.i] - shU[c.i] && v <= yhi[c.i] + shD[c.i]) continue;
        fill(c.u, v, v + 1, band[h < 0.07 ? HEAT.redLight : HEAT.red]!);
      }
    }
    for (let n = 0; n < cells.length; n++) {
      const c = cells[n];
      if (live(c)) fill(c.u, c.y, c.y + 1, lineColour(t - c.t, c, t));
    }
    // The first spark: the centre block and its four neighbours flash as the crack is born.
    if (t < SPARK_MS) {
      const a = 1 - t / SPARK_MS;
      for (let n = 0; n < SPARKS.length; n++) {
        const [du, dv] = SPARKS[n];
        if (hash(du * 5 + dv * 11 + Math.floor(t / 40)) < a * 1.1) fill(du, dv, dv + 1, band[HEAT.redLight]!);
      }
    }
  }

  return { draw };
}

/** The colour a CSS colour is on a canvas, as 0 to 1 per channel: `oklch()` resolves as the browser resolves it. */
function resolveColour(colour: string): Rgb {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = "#000";
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

export type Rift = {
  /** Milliseconds from the first block to the last, this rift's own, between 3.7 and 4.4 s. */
  readonly total: number;
  /**
   * Puts the first frame on the screen, calls `onStart` in the same task, and runs the rift. It
   * settles when the last block is gone, and the canvas with it; a failed frame ends it as a rejection.
   */
  open(onStart: () => void): Promise<void>;
  /** Stops the rift, takes its canvas off the page, and frees its bitmaps. */
  dispose(): void;
};

/**
 * Makes the rift for a screen of `layout`'s size. `paint` draws the cover's bitmap: the loader's
 * last frame. The bitmap starts as plain `black`, so a `paint` that fails leaves the rift to open on
 * empty Black.
 */
export function createRift({ layout, black, paint, seed = (Math.random() * 1e9) | 0 }: {
  layout: Layout;
  black: string;
  paint: (context: CanvasRenderingContext2D) => void;
  seed?: number;
}): Rift {
  const { Wd, Hd, dpr } = layout;
  const plan = createRiftPlan({ width: Wd, height: Hd, block: blockFor(dpr), seed });
  const style = getComputedStyle(document.documentElement);
  const painter = createPainter({
    white: resolveColour(style.getPropertyValue(TOKENS.white).trim()),
    redLight: resolveColour(style.getPropertyValue(TOKENS.redLight).trim()),
    red: resolveColour(HEAT_RED),
  });

  // The cover, as a bitmap of the rift's own.
  const cover = document.createElement("canvas");
  cover.width = Wd;
  cover.height = Hd;
  const coverContext = cover.getContext("2d")!;
  coverContext.fillStyle = black;
  coverContext.fillRect(0, 0, Wd, Hd);
  try {
    paint(coverContext);
  } catch (error) {
    console.error(error);
  }

  const canvas = document.createElement("canvas");
  canvas.className = "rift";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = Wd;
  canvas.height = Hd;
  // Its CSS size is exactly its device pixels, so nothing is resampled.
  canvas.style.width = `${Wd / dpr}px`;
  canvas.style.height = `${Hd / dpr}px`;
  const context = canvas.getContext("2d")!;
  context.imageSmoothingEnabled = false;

  let handle = 0;
  function dispose() {
    cancelAnimationFrame(handle);
    canvas.remove();
    cover.width = canvas.width = 0;
  }

  return {
    total: plan.total,
    open(onStart) {
      return new Promise<void>((resolve, reject) => {
        const fail = (error: unknown) => {
          dispose();
          reject(error);
        };
        try {
          plan.advance(0);
          painter.draw(context, cover, plan, 0);
          document.body.append(canvas);
          onStart();
        } catch (error) {
          fail(error);
          return;
        }
        const started = performance.now();
        const frame = (now: number) => {
          try {
            const t = Math.max(0, now - started);
            plan.advance(t);
            painter.draw(context, cover, plan, t);
            if (t < plan.total) {
              handle = requestAnimationFrame(frame);
              return;
            }
          } catch (error) {
            fail(error);
            return;
          }
          dispose();
          resolve();
        };
        handle = requestAnimationFrame(frame);
      });
    },
    dispose,
  };
}

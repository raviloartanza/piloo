import { BAYER8, clamp, ditherCell, hash, type Layout } from "./loader-layout";
import { u32 } from "./loader-palette";

// The dither of the film: the ground that builds up from the first cell and sinks to plain Black
// (1-Bit Dithering in `DESIGN.md`, Effects), and the mask that dissolves a shape cell by cell.

const SIZE = 64;
const LATTICE = Float32Array.from({ length: SIZE * SIZE }, (_, i) => hash(i * 7 + 3));

/** Value noise on a torus of 64, in 0 to 1. */
function noise(x: number, y: number) {
  const xf = Math.floor(x);
  const yf = Math.floor(y);
  const fx = x - xf;
  const fy = y - yf;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const i0 = xf & 63;
  const i1 = (xf + 1) & 63;
  const j0 = (yf & 63) << 6;
  const j1 = ((yf + 1) & 63) << 6;
  const a = LATTICE[j0 + i0];
  const b = LATTICE[j0 + i1];
  const c = LATTICE[j1 + i0];
  const d = LATTICE[j1 + i1];
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/** How far out from the screen's centre the ground reaches (1 is the corner) and how dense it is. */
export const GROUND = { density: 0.85, reach: 1.25 };

/**
 * The dither ground: Panel where a density beats the Bayer threshold, a drifting noise in two warmer
 * tiers on top, one pass over the cells of the whole screen, drawn from one small canvas scaled up
 * with no smoothing. `paint` takes the density of 0 to 1 at a cell's centre, in device pixels.
 */
export class Ground {
  private cell = 4;
  private columns = 0;
  private rows = 0;
  private scale = 0;
  private canvas = document.createElement("canvas");
  private context = this.canvas.getContext("2d")!;
  private image: ImageData | null = null;
  private pixels = new Uint32Array(0);
  private colors = { black: 0, panel: 0, a: 0, b: 0 };

  resize(layout: Layout) {
    this.cell = ditherCell(layout);
    this.columns = Math.ceil(layout.Wd / this.cell);
    this.rows = Math.ceil(layout.Hd / this.cell);
    this.scale = 0.84 / layout.C;
    this.canvas.width = this.columns;
    this.canvas.height = this.rows;
    this.image = this.context.createImageData(this.columns, this.rows);
    this.pixels = new Uint32Array(this.image.data.buffer);
    this.colors = { black: u32("black"), panel: u32("panel"), a: u32("ditherA"), b: u32("ditherB") };
  }

  paint(g: CanvasRenderingContext2D, time: number, density: (x: number, y: number) => number) {
    const { columns, rows, cell, pixels, scale, colors } = this;
    const drift = time * 0.1;
    let any = false;
    for (let j = 0; j < rows; j++) {
      const y = (j + 0.5) * cell;
      const row = BAYER8[j & 7];
      for (let i = 0; i < columns; i++) {
        const x = (i + 0.5) * cell;
        const level = density(x, y);
        let out = colors.black;
        if (level > 0.001) {
          const threshold = row[i & 7];
          if (level > threshold) {
            any = true;
            out = colors.panel;
            const ux = x * scale + drift;
            const uy = y * scale - drift * 0.6;
            const v = clamp((noise(ux, uy) * 0.72 + noise(ux * 3.1 - drift * 2, uy * 3.1) * 0.28 - 0.4) * 2.3, 0, 1) * level;
            if (v > threshold) out = v > 0.62 ? colors.b : colors.a;
          }
        }
        pixels[j * columns + i] = out;
      }
    }
    if (!any) return;
    this.context.putImageData(this.image!, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(this.canvas, 0, 0, columns * cell, rows * cell);
  }
}

/**
 * Paints `shape` only through the cells of the box where `amount` beats their Bayer threshold: a
 * shape that dissolves (or builds up) in dither. Cells are on the screen's own grid, `cell` device pixels.
 */
export function ditherMask(g: CanvasRenderingContext2D, cell: number, box: number[], amount: number, shape: () => void) {
  if (amount <= 0) return;
  if (amount >= 1) {
    shape();
    return;
  }
  const i0 = Math.floor(box[0] / cell);
  const i1 = Math.ceil(box[2] / cell);
  const j0 = Math.floor(box[1] / cell);
  const j1 = Math.ceil(box[3] / cell);
  const path = new Path2D();
  for (let j = j0; j < j1; j++) {
    const row = BAYER8[j & 7];
    let run = -1;
    for (let i = i0; i <= i1; i++) {
      const on = i < i1 && amount > row[i & 7];
      if (on) {
        if (run < 0) run = i;
      } else if (run >= 0) {
        path.rect(run * cell, j * cell, (i - run) * cell, cell);
        run = -1;
      }
    }
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clip(path);
  shape();
  g.restore();
}

import { BAYER8, clamp, ditherCell, type Layout } from "./loader-layout";
import { col } from "./loader-palette";

// The parts of the design editor the film draws, all in whole device pixels: text on the grid, the
// dithered click ring, the tool chips, and the pixel cursor (Motion Logo Loader in `DESIGN.md`,
// Effects). Where a part depends on the pieces of the logo (selection boxes, guides, the pen, the
// marquee) it is in `loader-film.ts`.

export type Point = [number, number];
export type CursorKind = "arrow" | "pen" | "none";

/** A convex polygon cut by the half plane `a x + b y >= d`. */
export function cutPoly(poly: Point[], a: number, b: number, d: number) {
  const out: Point[] = [];
  const f = (p: Point) => a * p[0] + b * p[1] - d;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const fp = f(p);
    const fq = f(q);
    if (fp >= 0) out.push(p);
    if (fp >= 0 !== fq >= 0) {
      const u = fp / (fp - fq);
      out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]);
    }
  }
  return out;
}

/** A line of `width` pixels (of the layout's one pixel line) between two points. */
export function line(g: CanvasRenderingContext2D, layout: Layout, a: number[], b: number[], color: string, width = 1) {
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.lineWidth = width * layout.lw;
  g.strokeStyle = color;
  g.stroke();
}

/** A ring of dither around `(cx, cy)`: lit cells where `density` beats the Bayer threshold, as one path. */
export function ditherRing(g: CanvasRenderingContext2D, layout: Layout, cx: number, cy: number, radius: number, ratio: number, thick: number, density: number, color: string) {
  if (density <= 0.01) return;
  const cell = ditherCell(layout);
  const outer = radius + thick / 2;
  const inner = Math.max(0, radius - thick / 2);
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
        const xc = (i + 0.5) * cell;
        const on = i < i1 && xc >= a && xc <= b && density > row[((i % 8) + 8) % 8];
        if (on) {
          if (run < 0) run = i;
        } else if (run >= 0) {
          path.rect(run * cell, j * cell, (i - run) * cell, cell);
          run = -1;
        }
      }
    }
  }
  g.fillStyle = color;
  g.fill(path);
}

/** The cursors' bitmaps: filled cells, outlined in Black one cell wide. `hx` and `hy` are the hot spot. */
const MASKS = {
  arrow: { hx: 0, hy: 0, rows: ["x", "xx", "xxx", "xxxx", "xxxxx", "xxxxxx", "xxxxxxx", "xxxxxxxx", "xxxxxxxxx", "xxxxxxxxxx", "xxxxxx", "xxxxxx", "xx xxx", "x  xxx", "    xxx", "    xxx"] },
  pen: { hx: 0, hy: 11, rows: ["          xx", "         xxx", "        xxx ", "       xxx  ", "      xxx   ", "     xxx    ", "    xxxx    ", "   xxxxx    ", "  xxxxxx    ", " xxxx xx    ", "xxx         ", "x           "] },
  plus: { hx: 0, hy: 0, rows: ["  x  ", "  x  ", "xxxxx", "  x  ", "  x  "] },
};

type Sprite = { fill: Path2D; out: Path2D; hx: number; hy: number };
const sprites = new Map<keyof typeof MASKS, Sprite>();

function sprite(kind: keyof typeof MASKS): Sprite {
  let found = sprites.get(kind);
  if (found) return found;
  const mask = MASKS[kind];
  const on = new Set<string>();
  const fill = new Path2D();
  const out = new Path2D();
  mask.rows.forEach((row, y) =>
    [...row].forEach((cell, x) => {
      if (cell !== "x") return;
      on.add(`${x},${y}`);
      fill.rect(x, y, 1, 1);
    }),
  );
  const seen = new Set<string>();
  for (const key of on) {
    const [x, y] = key.split(",").map(Number);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const neighbour = `${x + dx},${y + dy}`;
        if (!on.has(neighbour) && !seen.has(neighbour)) {
          seen.add(neighbour);
          out.rect(x + dx, y + dy, 1, 1);
        }
      }
    }
  }
  found = { fill, out, hx: mask.hx, hy: mask.hy };
  sprites.set(kind, found);
  return found;
}

/** The pixel cursor at `at`, with the `+` badge while Alt is down. */
export function drawCursor(g: CanvasRenderingContext2D, layout: Layout, at: number[], kind: CursorKind, plus: boolean) {
  if (kind === "none") return;
  const unit = Math.max(2, layout.u(layout.narrow ? 1.5 : 2));
  const x = Math.round(at[0]);
  const y = Math.round(at[1]);
  const draw = (shape: keyof typeof MASKS, ox: number, oy: number) => {
    const s = sprite(shape);
    g.setTransform(unit, 0, 0, unit, x + ox * unit - s.hx * unit, y + oy * unit - s.hy * unit);
    g.fillStyle = col("black");
    g.fill(s.out);
    g.fillStyle = col("white");
    g.fill(s.fill);
    g.setTransform(1, 0, 0, 1, 0, 0);
  };
  draw(kind, 0, 0);
  if (plus && kind === "arrow") draw("plus", 9, 11);
}

/**
 * The editor's text, in the face the film waited for (Departure Mono), on whole device pixels. A
 * letter takes the advance of an `M`, plus `track` device pixels.
 */
export function createText(face: string) {
  const advances = new Map<number, number>();
  const advance = (g: CanvasRenderingContext2D, size: number) => {
    let width = advances.get(size);
    if (width === undefined) {
      g.font = `400 ${size}px ${face}`;
      advances.set(size, (width = g.measureText("M").width));
    }
    return width;
  };

  /** The width of `s` as `text` draws it. */
  const width = (g: CanvasRenderingContext2D, s: string, size: number, track = 0) => s.length * (advance(g, size) + track) - track;

  const text = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, align: "left" | "center" = "left", track = 0) => {
    g.font = `400 ${size}px ${face}`;
    g.textBaseline = "alphabetic";
    g.fillStyle = color;
    g.textAlign = "left";
    const step = advance(g, size) + track;
    const w = s.length * step - track;
    const left = align === "center" ? x - w / 2 : x;
    if (!track) {
      g.fillText(s, Math.round(left), Math.round(y));
      return;
    }
    for (let i = 0; i < s.length; i++) if (s[i] !== " ") g.fillText(s[i], Math.round(left + i * step), Math.round(y));
  };

  /** A tool chip beside the cursor: the key's keycap and the tool's name, on a Panel plate. */
  const chip = (g: CanvasRenderingContext2D, layout: Layout, at: number[], key: string, label: string) => {
    const size = layout.u(layout.narrow ? 10 : 12);
    const track = Math.round(size * 0.1);
    const pad = layout.u(5);
    const keyWidth = width(g, key, size, track) + layout.u(8);
    const labelWidth = label ? width(g, label, size, track) : 0;
    const h = size + layout.u(10);
    const w = pad + keyWidth + (label ? layout.u(6) + labelWidth : 0) + pad;
    const x = clamp(Math.round(at[0] + layout.u(16)), layout.u(6), layout.Wd - w - layout.u(6));
    const y = clamp(Math.round(at[1] + layout.u(30)), layout.u(6), layout.Hd - h - layout.u(6));
    g.fillStyle = col("panel");
    g.fillRect(x, y, w, h);
    g.lineWidth = layout.lw;
    g.strokeStyle = col("line");
    g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    const keyTop = y + layout.u(4);
    const keyHeight = h - layout.u(8);
    g.fillStyle = col("panel2");
    g.fillRect(x + pad, keyTop, keyWidth, keyHeight);
    g.strokeStyle = col("inkMute");
    g.strokeRect(x + pad + 0.5, keyTop + 0.5, keyWidth - 1, keyHeight - 1);
    text(g, key, x + pad + keyWidth / 2, keyTop + keyHeight - layout.u(3), size, col("white"), "center", track);
    if (label) text(g, label, x + pad + keyWidth + layout.u(6), keyTop + keyHeight - layout.u(3), size, col("inkDim"), "left", track);
  };

  return { text, width, chip };
}

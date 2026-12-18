// Shared parts of the round 6 loaders (v6 cell, v7 blueprint, v8 diagonal): the lockup (the logo and the name PILOO, as the header sets them, scaled up), the camera matrix, a dithered
// ground, diagonal bands with Bayer-dithered edges, and a dither mask. Everything is drawn in DEVICE pixels, as core.js does.
import { BAYER8, clamp, lerp, col, PAL, LOGO, ditherCell, noise, u32 } from './core.js';

export const SQ = Math.SQRT2, BIG = 1e6;
export const ANT = '"Antonio Wordmark", "Arial Narrow", Impact, sans-serif';
export const WORD = 'PILOO';
const WM_CAP = 0.859375, WM_GAP = 12 / 26, WM_RATIO = 0.6, WM_LS = 0.08;            // cap height / font size of Antonio; the header's gap beside a 26 px logo; the cap height beside the logo; letter-spacing in em

export const pmat = (cx, cy, s, r, fx, fy) => { const c = Math.cos(r) * s, n = Math.sin(r) * s; return [c, n, -n, c, cx - (c * fx - n * fy), cy - (n * fx + c * fy)]; };
export const lerpM = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const setM = (g, M) => g.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]);
export const eio = (t) => { t = clamp(t, 0, 1); return 0.5 - 0.5 * Math.cos(Math.PI * t); };

// ---- the wordmark's metrics, measured once the font is there (em units: the x of each letter, the width of the word)
const mg = document.createElement('canvas').getContext('2d');
let WM = null;
export const wordReady = () => document.fonts.check(`700 40px ${ANT}`);
function wm() {
  if (WM) return WM;
  mg.font = `700 100px ${ANT}`;
  const xs = [...WORD].map((_, i) => mg.measureText(WORD.slice(0, i)).width / 100), w = mg.measureText(WORD).width / 100;
  const ws = [...WORD].map((ch) => mg.measureText(ch).width / 100);
  const m = { xs, w, ws, cap: mg.measureText('H').actualBoundingBoxAscent / 100 };
  if (wordReady()) WM = m;
  return m;
}

// ---- the lockup: the logo and the name as the header sets them (the name's cap height 60 % of the logo's height, the gap 12 / 26 of it), centred as a group, on whole device pixels.
// In a row when the logo can keep at least two thirds of its resting size; else the name is stacked under the logo (cap height 50 % of the logo's, never wider than 80 % of the screen).
export function lockLayout(L) {
  const m = wm(), em = m.w + (WORD.length - 1) * WM_LS, C = L.C;
  const fac = 1 + WM_GAP + (WM_RATIO / WM_CAP) * em, cRow = Math.floor((0.82 * L.Wd) / fac / 4);
  let c = C, stack = true;
  if (!L.portrait && cRow >= 0.66 * C) { c = Math.min(C, cRow); stack = false; }
  let cap, gy = 0;
  if (stack) {
    for (c = C; c > 8; c--) {
      const Ld = 4 * c; cap = Math.min(Math.round(0.5 * Ld), Math.floor((0.8 * L.Wd * WM_CAP) / em)); gy = Math.round(0.2 * Ld);
      if (Ld + gy + cap <= 0.8 * L.Hd && Ld <= 0.9 * L.Wd) break;
    }
  }
  const Ld = 4 * c, k = c / 400;
  if (!stack) cap = Math.round(WM_RATIO * Ld);
  const size = cap / WM_CAP, tr = WM_LS * size, ww = Math.round(em * size), gap = Math.round(WM_GAP * Ld);
  let lx, ly, wx0, base;
  if (!stack) { const gw = Ld + gap + ww; lx = Math.round((L.Wd - gw) / 2); ly = Math.round((L.Hd - Ld) / 2); wx0 = lx + Ld + gap; base = Math.round(ly + Ld / 2 + cap / 2); }
  else { lx = Math.round((L.Wd - Ld) / 2); ly = Math.round((L.Hd - (Ld + gy + cap)) / 2); wx0 = Math.round((L.Wd - ww) / 2); base = ly + Ld + gy + cap; }
  const xs = m.xs.map((v, i) => Math.round(wx0 + v * size + i * tr)), wl = m.ws.map((v) => Math.round(v * size));
  return { stack, c, k, Ld, lx, ly, cap, size, tr, ww, wx0, base, xs, wl, right: lx + Ld, M: [k, 0, 0, k, lx, ly], cx: L.Wd / 2, cy: L.Hd / 2 };
}
export const wordFont = (g, lay) => { g.font = `700 ${lay.size}px ${ANT}`; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = col('white'); };
// one letter at (x, y) with the given fill; the caller sets any clip
export function letter(g, lay, i, x, y, fill) { wordFont(g, lay); g.fillStyle = fill; g.fillText(WORD[i], Math.round(x), Math.round(y)); }

// the finished lockup, White on Black: the reduced-motion still, and the frame every film passes through at rest
export function drawLockup(g, L, lay = lockLayout(L)) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = col('black'); g.fillRect(0, 0, L.Wd, L.Hd);
  g.setTransform(lay.k, 0, 0, lay.k, lay.lx, lay.ly); g.fillStyle = col('white'); g.fill(LOGO); g.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < WORD.length; i++) letter(g, lay, i, lay.xs[i], lay.base, col('white'));
}

// ---- convex polygon cut by a half plane  a x + b y >= d
export function cutPoly(poly, a, b, d) {
  const out = [], f = (p) => a * p[0] + b * p[1] - d;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)) { const u = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); }
  }
  return out;
}

// ---- a mask of dither cells: where a > the Bayer threshold of the cell (cells on the screen's own grid, `cell` device px), inside the box [x0, y0, x1, y1]; `fn` paints through it
export function ditherMask(g, cell, box, a, fn, from = null) {
  if (a <= 0) return; if (a >= 1) { fn(); return; }
  const i0 = Math.floor(box[0] / cell), i1 = Math.ceil(box[2] / cell), j0 = Math.floor(box[1] / cell), j1 = Math.ceil(box[3] / cell), p = new Path2D();
  for (let j = j0; j < j1; j++) {
    const row = BAYER8[j & 7]; let run = -1;
    for (let i = i0; i <= i1; i++) {
      const on = i < i1 && a > (from ? from(i, j, row[i & 7]) : row[i & 7]);
      if (on) { if (run < 0) run = i; } else if (run >= 0) { p.rect(run * cell, j * cell, (i - run) * cell, cell); run = -1; }
    }
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clip(p); fn(); g.restore();
}

// ---- bands along the 45 degree axis s = (x + y) / sqrt 2, with dithered edges. The band is where trail <= s <= lead: the leading edge ramps over `soft` below `lead`, the trailing edge over
// `soft` above `trail` (a ramp is a Bayer-dithered edge). `fn` paints what the band holds, through its clip. `lo` keeps the band past s = lo; `flip` mirrors the axis (s = (W - x + y) / sqrt 2).
const polyClip = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); };
export function strip(lo, hi, Wd, Hd) {
  let p = [[0, 0], [Wd, 0], [Wd, Hd], [0, Hd]];
  if (lo > -BIG / 2) p = cutPoly(p, 1 / SQ, 1 / SQ, lo);
  if (hi < BIG / 2 && p.length) p = cutPoly(p, -1 / SQ, -1 / SQ, -hi);
  if (p.length < 3) return null; let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; }
  return Math.abs(a / 2) > 4 ? p : null;
}
function litCells(L, cell, trail, lead, soft, a, b, lo) {
  const fw = Math.ceil(L.Wd / cell), fh = Math.ceil(L.Hd / cell), path = new Path2D();
  for (let j = 0; j < fh; j++) {
    const y = (j + 0.5) * cell, row = BAYER8[j & 7], i0 = Math.max(0, Math.floor((a * SQ - y) / cell - 0.5)), i1 = Math.min(fw - 1, Math.ceil((b * SQ - y) / cell + 0.5)); let run = -1;
    for (let i = i0; i <= i1 + 1; i++) {
      let on = false;
      if (i <= i1) { const s = ((i + 0.5) * cell + y) / SQ; on = s >= lo && s >= a && s <= b && Math.min(clamp((lead - s) / soft, 0, 1), clamp((s - trail) / soft, 0, 1)) > row[i & 7]; }
      if (on) { if (run < 0) run = i; } else if (run >= 0) { path.rect(run * cell, j * cell, (i - run) * cell, cell); run = -1; }
    }
  }
  return path;
}
export function band(g, L, cell, trail, lead, soft, fn, o = {}) {
  const lo = o.lo ?? -BIG, smax = (L.Wd + L.Hd) / SQ, pad = 2 * cell; soft = Math.max(1, soft);
  if (lead <= trail || lead <= Math.max(lo, 0) || trail >= smax) return;
  if (o.flip) { g.save(); g.setTransform(-1, 0, 0, 1, L.Wd, 0); } else g.save();
  const edges = [], whole = strip(Math.max(lo, trail + soft), lead - soft, L.Wd, L.Hd);
  if (lead - soft < smax) edges.push([Math.max(lo, lead - soft - pad), lead + pad]);
  if (trail + soft > Math.max(lo, 0)) edges.push([Math.max(lo, trail - pad), trail + soft + pad]);
  const draw = (clipFn) => { g.save(); clipFn(); if (o.flip) g.setTransform(1, 0, 0, 1, 0, 0); fn(); g.restore(); };
  if (whole) draw(() => polyClip(g, whole));
  for (const [a, b] of edges) draw(() => { const p = litCells(L, cell, trail, lead, soft, a, b, lo); g.setTransform(o.flip ? -1 : 1, 0, 0, 1, o.flip ? L.Wd : 0, 0); g.clip(p); });
  g.restore();
}

// ---- the dither ground: Panel where a density beats the Bayer threshold, a drifting noise in two warmer tiers on top (as in v4 and v5), one pass over the cells of the whole screen.
// `dens(x, y)` gives the density 0..1 at a cell's centre in device pixels.
export class Ground {
  resize(L) {
    this.cell = ditherCell(L); this.fw = Math.ceil(L.Wd / this.cell); this.fh = Math.ceil(L.Hd / this.cell); this.K = 0.84 / L.C;
    this.cv = document.createElement('canvas'); this.cv.width = this.fw; this.cv.height = this.fh; this.g = this.cv.getContext('2d'); this.img = this.g.createImageData(this.fw, this.fh); this.px = new Uint32Array(this.img.data.buffer);
    this.c = { black: u32('black'), panel: u32('panel'), a: u32('ditherA'), b: u32('ditherB') };
  }
  paint(g, t, dens) {
    const { fw, fh, cell, px, K, c } = this, drift = t * 0.1; let any = false;
    for (let j = 0; j < fh; j++) {
      const y = (j + 0.5) * cell, row = BAYER8[j & 7];
      for (let i = 0; i < fw; i++) {
        const x = (i + 0.5) * cell, bl = dens(x, y); let o = c.black;
        if (bl > 0.001) {
          const bay = row[i & 7];
          if (bl > bay) {
            any = true; o = c.panel; const ux = x * K + drift, uy = y * K - drift * 0.6;
            const v = clamp((noise(ux, uy) * 0.72 + noise(ux * 3.1 - drift * 2, uy * 3.1) * 0.28 - 0.4) * 2.3, 0, 1) * bl;
            if (v > bay) o = v > 0.62 ? c.b : c.a;
          }
        }
        px[j * fw + i] = o;
      }
    }
    if (!any) return;
    this.g.putImageData(this.img, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(this.cv, 0, 0, fw * cell, fh * cell);
  }
}
export { LOGO, PAL };

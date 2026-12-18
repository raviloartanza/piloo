// Shared parts of the motion-logo loader prototypes (v1 drafting, v2 orbit, v3 cuts): palette, the logo and its pieces, the pen's route, the layout on whole device pixels,
// the 2D camera, text, Bayer helpers. Everything is drawn in DEVICE pixels (the canvas is Wd x Hd, no CSS scaling), so the resting logo's edges sit on whole pixels at any scale.
import { rgb, BAYER8 } from '../util.js';
import { gsap } from '../engine.js';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sm = (v) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
export const hash = (n) => { let h = Math.imul(n | 0, 374761393) ^ 0x9e3779b9; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export { BAYER8 };

// ---- palette: DESIGN.md tokens, read through the browser so oklch() resolves exactly as on the page
const px = (s) => rgb(s).map((v) => Math.round(v * 255));
export const PAL = {
  black: px('#120E0C'), white: px('#EBE7DF'), red: px('oklch(0.68 0.2 27)'), redDim: px('oklch(0.4 0.12 27)'), orange: px('oklch(0.79 0.14 62)'),
  panel: px('oklch(0.225 0.008 55)'), panel2: px('oklch(0.27 0.009 55)'), line: px('oklch(0.4 0.01 60)'), lineDim: px('oklch(0.3 0.008 60)'),
  inkDim: px('oklch(0.77 0.012 80)'), inkMute: px('oklch(0.66 0.012 75)'), ditherA: px('oklch(0.275 0.035 40)'), ditherB: px('oklch(0.315 0.05 40)'),
};
export const col = (n, a = 1) => { const c = PAL[n]; return a >= 1 ? `rgb(${c[0]} ${c[1]} ${c[2]})` : `rgb(${c[0]} ${c[1]} ${c[2]} / ${Math.max(0, a)})`; };
export const mixc = (a, b, t, al = 1) => { const A = PAL[a], B = PAL[b]; const r = (i) => Math.round(A[i] + (B[i] - A[i]) * clamp(t, 0, 1)); return al >= 1 ? `rgb(${r(0)} ${r(1)} ${r(2)})` : `rgb(${r(0)} ${r(1)} ${r(2)} / ${Math.max(0, al)})`; };
export const u32 = (n) => { const c = PAL[n]; return (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]; };
export const FONT = '"Departure Mono", ui-monospace, Menlo, Consolas, monospace';

// ---- the logo: public/piloo_white.svg, its path unchanged (1600 x 1600, 4 x 4 cells of 400)
export const LOGO_D = 'M400 1600H0V1200L400 800H1200V1200H400V1600ZM400 800H0V400H400V800ZM1600 400V800H1200V400H400V0H1200L1600 400Z';
export const LOGO = new Path2D(LOGO_D);

// its nine pieces: seven whole cells and the two chamfer wedges (each the kept half of a cell). `poly` is the shape that is there, `cell` the 400 x 400 box it sits in.
const sq = (x, y) => [[x, y], [x + 400, y], [x + 400, y + 400], [x, y + 400]];
export const PIECES = [
  { id: 'r3c0', x: 0, y: 1200, poly: sq(0, 1200), sub: 0 }, { id: 'bl', x: 0, y: 800, poly: [[0, 1200], [400, 800], [400, 1200]], wedge: true, sub: 0 },
  { id: 'r2c1', x: 400, y: 800, poly: sq(400, 800), sub: 0 }, { id: 'r2c2', x: 800, y: 800, poly: sq(800, 800), sub: 0 },
  { id: 'r1c0', x: 0, y: 400, poly: sq(0, 400), sub: 1 },
  { id: 'r0c1', x: 400, y: 0, poly: sq(400, 0), sub: 2 }, { id: 'r0c2', x: 800, y: 0, poly: sq(800, 0), sub: 2 },
  { id: 'tr', x: 1200, y: 0, poly: [[1200, 0], [1600, 400], [1200, 400]], wedge: true, sub: 2 }, { id: 'r1c3', x: 1200, y: 400, poly: sq(1200, 400), sub: 2 },
];
for (const p of PIECES) p.path = new Path2D(`M${p.poly.map((q) => q.join(' ')).join('L')}Z`);

// the pen's road: the logo's three closed subpaths in the order the SVG path draws them. A pen-up move joins one subpath to the next.
export const SUBS = [
  [[400, 1600], [0, 1600], [0, 1200], [400, 800], [1200, 800], [1200, 1200], [400, 1200]],
  [[400, 800], [0, 800], [0, 400], [400, 400]],
  [[1600, 400], [1600, 800], [1200, 800], [1200, 400], [400, 400], [400, 0], [1200, 0]],
];
export const ANCH = [];                     // the 18 anchor points
export const ROUTE = [];                    // 18 pen-down segments and 2 pen-up moves, with the distance at which each starts
{
  let cum = 0, prev = null;
  SUBS.forEach((sub, si) => {
    if (prev) { const len = Math.hypot(sub[0][0] - prev[0], sub[0][1] - prev[1]); ROUTE.push({ x0: prev[0], y0: prev[1], x1: sub[0][0], y1: sub[0][1], len, c0: cum, up: true, sub: si }); cum += len; }
    const base = ANCH.length; sub.forEach((p) => ANCH.push({ x: p[0], y: p[1], sub: si }));
    sub.forEach((p, k) => {
      const q = sub[(k + 1) % sub.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      ROUTE.push({ x0: p[0], y0: p[1], x1: q[0], y1: q[1], len, c0: cum, up: false, sub: si, k, a: base + k, diag: Math.abs(q[0] - p[0]) === Math.abs(q[1] - p[1]), close: k === sub.length - 1 }); cum += len;
    });
    prev = sub[0];
  });
}
export const ROUTE_LEN = ROUTE[ROUTE.length - 1].c0 + ROUTE[ROUTE.length - 1].len;
export const penPos = (d) => {
  let r = ROUTE[0]; for (const s of ROUTE) { if (s.c0 <= d) r = s; else break; }
  const f = r.len ? clamp((d - r.c0) / r.len, 0, 1) : 0; return [lerp(r.x0, r.x1, f), lerp(r.y0, r.y1, f)];
};
// the pen's clock, a pure function of time: each piece of the route takes a time of its own and eases on its own, so the pen runs and stops at every corner.
// `t0` is when the pen touches down; returns the schedule and `at(t)`, the distance travelled by time t.
export function penClock(t0, o = {}) {
  const ease = gsap.parseEase('power2.inOut'), easeUp = gsap.parseEase('power3.inOut');
  const dn = o.down ?? [0.1, 0.00022], up = o.up ?? [0.2, 0.00016], hold = o.hold ?? 0.03, closeHold = o.closeHold ?? 0.14;
  let t = t0; const pieces = ROUTE.map((s) => {
    const dur = s.up ? up[0] + s.len * up[1] : dn[0] + s.len * dn[1]; const p = { s, t0: t, t1: t + dur, ease: s.up ? easeUp : ease }; t += dur + (s.close ? closeHold : hold); return p;
  });
  const at = (tt) => {
    if (tt <= t0) return 0; let r = pieces[0];
    for (const p of pieces) { if (p.t0 <= tt) r = p; else break; }
    const f = clamp((tt - r.t0) / (r.t1 - r.t0), 0, 1); return r.s.c0 + r.s.len * r.ease(f);
  };
  return { pieces, at, end: t - closeHold, t0 };
}

// ---- layout: the device-pixel canvas and the logo's resting place. The cell is a whole number of device pixels, the logo 4 cells, and its corner a whole pixel.
export function layout(W, H) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);      // as the rift does
  const Wd = Math.round(W * dpr), Hd = Math.round(H * dpr);
  const m = Math.min(W, H), f = W < H ? 0.58 : 0.5;
  const cellCss = 4 * Math.max(8, Math.round((m * f) / 16));  // a multiple of 4 css px: whole at 100, 125, 150 and 200 %
  const C = Math.round(cellCss * dpr), Ld = 4 * C;
  const X0 = Math.round((Wd - Ld) / 2), Y0 = Math.round((Hd - Ld) / 2);
  return { W, H, dpr, Wd, Hd, C, Ld, k: C / 400, X0, Y0, cx: X0 + Ld / 2, cy: Y0 + Ld / 2, cellCss, narrow: W < 560, portrait: W < H, u: (n) => Math.round(n * dpr), lw: Math.max(1, Math.round(dpr)) };
}

// the finished frame: plain Black and the logo, White, at rest. The loader's last frame and the rift's first frame are both this.
export function drawFinal(g, L) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.fillStyle = col('black'); g.fillRect(0, 0, L.Wd, L.Hd);
  g.setTransform(L.k, 0, 0, L.k, L.X0, L.Y0); g.fillStyle = col('white'); g.fill(LOGO);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

// ---- camera on the canvas: zoom z, roll r (radians), a focus (ux, uy: logo units from the logo's centre) held at the screen's centre with weight `lock`.
// With z = 1, r = 0, lock = 0 the matrix is exactly the resting one, so the logo is back on whole pixels.
export class Cam {
  constructor() { this.z = 1; this.r = 0; this.ux = 0; this.uy = 0; this.lock = 1; }
  matrix(L, par = 1) {                      // par: parallax of a layer (1 is the logo's plane; less is further away)
    const { k, cx, cy } = L, z = par === 1 ? this.z : Math.pow(this.z, par), cs = Math.cos(this.r * par), sn = Math.sin(this.r * par);
    const fx = this.ux * par * k, fy = this.uy * par * k;
    const a = z * cs * k, b = z * sn * k, c = -z * sn * k, d = z * cs * k;
    const panx = this.lock * (L.Wd / 2 - cx - z * (cs * fx - sn * fy)), pany = this.lock * (L.Hd / 2 - cy - z * (sn * fx + cs * fy));
    return [a, b, c, d, cx + panx - 800 * a - 800 * c, cy + pany - 800 * b - 800 * d];
  }
}
export const scr = (M, u, v) => [M[0] * u + M[2] * v + M[4], M[1] * u + M[3] * v + M[5]];
export const scale = (M) => Math.hypot(M[0], M[1]);
export function bounds(M, W, H) {            // the world rectangle that holds the whole (W x H) screen
  const det = M[0] * M[3] - M[1] * M[2]; const inv = (x, y) => [(M[3] * (x - M[4]) - M[2] * (y - M[5])) / det, (-M[1] * (x - M[4]) + M[0] * (y - M[5])) / det];
  const p = [inv(0, 0), inv(W, 0), inv(0, H), inv(W, H)];
  return { u0: Math.min(...p.map((q) => q[0])), u1: Math.max(...p.map((q) => q[0])), v0: Math.min(...p.map((q) => q[1])), v1: Math.max(...p.map((q) => q[1])) };
}
export const setM = (g, M) => g.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]);

// ---- text on whole device pixels, in Departure Mono (the terminal face); `track` is extra space between letters in device px
let advCache = {};
export function adv(g, size) { const key = size; if (!advCache[key]) { g.font = `400 ${size}px ${FONT}`; advCache[key] = g.measureText('M').width; } return advCache[key]; }
export function text(g, s, x, y, size, color, align = 'left', track = 0) {
  g.font = `400 ${size}px ${FONT}`; g.textBaseline = 'alphabetic'; g.fillStyle = color; g.textAlign = 'left';
  const a = adv(g, size) + track, w = s.length * a - track; x = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  if (!track) { g.fillText(s, Math.round(x), Math.round(y)); return w; }
  for (let i = 0; i < s.length; i++) if (s[i] !== ' ') g.fillText(s[i], Math.round(x + i * a), Math.round(y));
  return w;
}
export const textW = (g, s, size, track = 0) => s.length * (adv(g, size) + track) - track;
const SCR = '#%@*+=-:/<>01';
export const scramble = (s, p, seed = 0) => { let o = ''; const n = Math.floor(s.length * clamp(p, 0, 1)); for (let i = 0; i < s.length; i++) o += i < n || s[i] === ' ' ? s[i] : SCR[Math.floor(hash(i * 13 + seed + Math.floor(p * 24) * 7) * SCR.length)]; return o; };

// ---- Bayer: patterns of n of 64 cells, in one colour, for ordered-dither masks and fills; a screen-space cell of `cell` device px
export function makePatterns(cell, colorName) {
  const pats = [], g = document.createElement('canvas').getContext('2d');
  for (let n = 0; n <= 64; n++) {
    const c = document.createElement('canvas'); c.width = c.height = 8 * cell; const x = c.getContext('2d');
    x.fillStyle = col(colorName);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (Math.floor(BAYER8[j][i] * 64) < n) x.fillRect(i * cell, j * cell, cell, cell);
    pats.push(g.createPattern(c, 'repeat'));
  }
  return pats;
}
export const ditherCell = (L) => Math.max(2, Math.round(4 * L.dpr));

// a low-resolution field of dither cells: put a value in each cell, then flush it: a cell is lit where its value beats the Bayer threshold, in the tier colour of its value
export class DitherField {
  constructor() { this.cv = document.createElement('canvas'); this.g = this.cv.getContext('2d'); this.w = this.h = 0; this.cell = 4; }
  size(L, cell) {
    this.cell = cell; this.w = Math.ceil(L.Wd / cell); this.h = Math.ceil(L.Hd / cell); this.cv.width = this.w; this.cv.height = this.h;
    this.img = this.g.createImageData(this.w, this.h); this.px = new Uint32Array(this.img.data.buffer); this.val = new Float32Array(this.w * this.h);
  }
  clear() { this.val.fill(0); }
  flush(g, tiers, clip) {                            // tiers: [[minValue, uint32 colour], ...] ascending; clip: [x0, y0, x1, y1] in device px, or none
    const { w, h, val, px } = this; let any = false;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = val[j * w + i]; let o = 0;
      if (v > 0.001 && v > BAYER8[j & 7][i & 7]) { o = tiers[0][1]; for (let n = 1; n < tiers.length; n++) if (v >= tiers[n][0]) o = tiers[n][1]; any = true; }
      px[j * w + i] = o;
    }
    if (!any) return;
    this.g.putImageData(this.img, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(this.cv, 0, 0, w * this.cell, h * this.cell);
  }
}

// ---- the dither ground's finished state: the density it reaches, and how far out from the screen's centre it reaches (1 is the corner). The loader builds it up to these (v9.js) and sinks it from them;
// the page's background (bg.js) is this same field at rest.
export const GROUND = { fd: 0.85, fr: 1.25 };

// ---- value noise on a torus of 64, for the dither fields
const NG = 64, LAT = Float32Array.from({ length: NG * NG }, (_, i) => hash(i * 7 + 3));
export const noise = (x, y) => {
  const xf = Math.floor(x), yf = Math.floor(y), fx = x - xf, fy = y - yf, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const i0 = xf & 63, i1 = (xf + 1) & 63, j0 = (yf & 63) << 6, j1 = ((yf + 1) & 63) << 6, a = LAT[j0 + i0], b = LAT[j0 + i1], c = LAT[j1 + i0], d = LAT[j1 + i1];
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
};

// The Dynamic Island's entrance: a droplet bookending the loader (the loader, src/ll/v9.js). A white pixel-stepped droplet hangs from the top edge, swells, lets go, falls and stretches
// with its speed, hits the spot where the island will be (a flat squash, a damped rebound, splash droplets, two dithered rings in Red echoing the loader's) and squares up into the island's seed
// cell; at that moment the island (island.js) takes over, white at first, and swells into the mini island on a spring. The droplet is drawn on one small canvas of whole-cell rows, so every edge
// is on the cell grid; its profile is the loader's `blob` (tear 1 is a droplet, tear 0 a round blob, u 1 the square).
import { gsap } from './engine.js';
import { BAYER8, clamp, lerp, tokenRGB, css } from './util.js';

const D = 13, SEED = 18;                                            // droplet width, and the side of the seed cell the island starts from (island.js)
export const DROP_T = { fall: 0.3, hit: 0.58, flat: 0.07, swell: 0.7, end: 1.75 };
const RINGS = [{ d: 0, dur: 0.95, R: 100, e: 'power2.out' }, { d: 0.13, dur: 0.8, R: 64, e: 'expo.out' }];
const ssm = (x) => x * x * (3 - 2 * x);
const SPL = Array.from({ length: 8 }, (_, k) => { const h = (n) => { const s = Math.sin((k * 7 + n) * 12.9898) * 43758.5453; return s - Math.floor(s); }; return { vx: (h(1) - 0.5) * 2 * 2.6, vy: 2.2 + 2 * h(2), x0: (h(3) - 0.5) * 0.7, s: 1 + Math.floor(h(4) * 2) }; });

export function createDrop(cv) {
  const CW = 300, CH = 120;
  const g = cv.getContext('2d');
  let dpr = 1, cell = 2, cols = 0, rows = 0, white = '#fff', red = '#f00', dim = '#800', tl = null;
  const eas = { p2o: gsap.parseEase('power2.out'), p3i: gsap.parseEase('power3.in'), expo: gsap.parseEase('expo.out') };
  function size() {
    dpr = window.devicePixelRatio || 1; const cellDev = Math.max(2, Math.round(2 * dpr)); cell = cellDev / dpr;
    cols = Math.ceil(CW / cell); if (cols % 2) cols++; rows = Math.ceil(CH / cell);
    cv.width = cols * cellDev; cv.height = rows * cellDev; cv.style.width = `${cols * cell}px`; cv.style.height = `${rows * cell}px`; cv.style.marginLeft = `${-(cols * cell) / 2}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    white = css(tokenRGB('--white')); red = css(tokenRGB('--red')); dim = css(tokenRGB('--red-dim'));
  }
  const spring = (tp) => 1 + 0.8 * Math.exp(-tp / 0.18) * Math.cos(2 * Math.PI * 2.8 * tp);
  function shape(t, yg, cyEnd) {
    if (t < 0 || t >= DROP_T.swell) return null;
    let o;
    if (t < DROP_T.fall) {                                           // hanging from the top edge: the bulb swells, the tip stays at the edge, it jiggles
      const f = t / DROP_T.fall, e = eas.p2o(f), wob = Math.sin(2 * Math.PI * 9 * t) * Math.sin(Math.PI * f), h = D * (0.35 + 0.95 * e) * (1 + 0.07 * wob), w = D * (0.4 + 0.5 * e) * (1 - 0.05 * wob);
      o = { cy: 0.44 * h, w, h, tear: 1 };
    } else if (t < DROP_T.hit) {                                     // the fall: power3.in, stretching with its speed
      const f = (t - DROP_T.fall) / (DROP_T.hit - DROP_T.fall), e = eas.p3i(f), v = 3 * f * f, h = 1.3 * D * (1 + 0.2 * v), w = D * (0.9 - 0.06 * v);
      o = { cy: lerp(0.572 * D, yg - (1.3 * D * 1.6) / 2, e), w, h, tear: 1, fall: v };
    } else {
      const tau = t - DROP_T.hit;
      if (tau < DROP_T.flat) { const a = eas.expo(tau / DROP_T.flat), w = lerp(0.72 * D, 1.8 * D, a), h = lerp(2.08 * D, D / 1.8, a); o = { cy: yg - h / 2, w, h, tear: 1 - a }; }
      else { const sx = spring(tau - DROP_T.flat), w = D * sx, h = D / sx; o = { cy: yg - h / 2, w, h, tear: 0 }; }
    }
    const u = ssm(clamp((t - (DROP_T.swell - 0.09)) / 0.09, 0, 1));    // the last frames square the blob up into the island's seed cell
    o.u = u; if (u > 0) { o.w = lerp(o.w, SEED, u); o.h = lerp(o.h, SEED, u); o.cy = lerp(o.cy, cyEnd, u); }
    return o;
  }
  function blob(cx, cy, w, h, tear, u) {
    const n = Math.max(2, Math.round(h / cell)), y0 = Math.round((cy - (n * cell) / 2) / cell) * cell; g.fillStyle = white;
    for (let r = 0; r < n; r++) {
      const v = (r + 0.5) / n, ell = Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)), tr = v < 0.62 ? Math.pow(v / 0.62, 1.7) : Math.sqrt(Math.max(0, 1 - ((v - 0.62) / 0.38) ** 2));
      let half = (lerp(lerp(ell, tr, tear), 1, u) * w) / 2;
      if (half < 0.05 * cell) continue;
      if (u > 0.94 && n >= 8) { const rr = Math.min(r, n - 1 - r); if (rr < 3) half = w / 2 - (3 - rr) * cell; else half = w / 2; }       // the stepped corners of the island (three cells)
      half = Math.max(cell, Math.round(half / cell) * cell);
      g.fillRect((cols / 2) * cell - half, y0 + r * cell, half * 2, cell);
    }
  }
  function ring(cx, cy, R, thick, dens, ratio, colour) {
    if (dens <= 0.01) return;
    const R1 = R + thick / 2, R0 = Math.max(0, R - thick / 2), j0 = Math.floor((cy - R1 * ratio) / cell), j1 = Math.ceil((cy + R1 * ratio) / cell), p = new Path2D();
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5) * cell, dy = (y - cy) / ratio; if (Math.abs(dy) >= R1) continue;
      const x1 = Math.sqrt(R1 * R1 - dy * dy), x0 = Math.abs(dy) < R0 ? Math.sqrt(R0 * R0 - dy * dy) : 0, row = BAYER8[((j % 8) + 8) % 8];
      for (const sg of [-1, 1]) {
        const a = sg > 0 ? cx + x0 : cx - x1, b = sg > 0 ? cx + x1 : cx - x0, i0 = Math.floor(a / cell), i1 = Math.ceil(b / cell); let run = -1;
        for (let i = i0; i <= i1; i++) {
          const xc = (i + 0.5) * cell, on = i < i1 && xc >= a && xc <= b && dens > row[((i % 8) + 8) % 8];
          if (on) { if (run < 0) run = i; } else if (run >= 0) { p.rect(run * cell, j * cell, (i - run) * cell, cell); run = -1; }
        }
      }
    }
    g.fillStyle = colour; g.fill(p);
  }
  function draw(t, yg, cyEnd) {
    g.clearRect(0, 0, CW + cell * 2, CH + cell * 2);
    const cx = (cols / 2) * cell, tau = t - DROP_T.hit;
    if (tau > 0) {
      for (const r of RINGS) {
        const f = (tau - r.d) / r.dur; if (f <= 0 || f >= 1) continue;
        const R = lerp(4, r.R, eas.p2o(f)), e = Math.pow(1 - f, 1.2);
        ring(cx, yg, R, 5 * cell, 0.42 * e, 0.34, dim); ring(cx, yg, R, 2 * cell, 0.8 * e, 0.34, red);
      }
      g.fillStyle = white;
      for (const p of SPL) {                                         // splash droplets thrown up by the impact, in arcs under gravity
        const tt = tau - 0.03, life = (2 * p.vy) / 9; if (tt <= 0 || tt >= life) continue;
        const x = cx + (p.x0 + p.vx * tt) * D, y = yg - Math.max(0, p.vy * tt - 0.5 * 9 * tt * tt) * D * 0.8, sz = cell * p.s;
        g.fillRect(Math.round(x / cell) * cell - sz / 2, Math.round(y / cell) * cell - sz / 2, sz, sz);
      }
    }
    const d = shape(t, yg, cyEnd); if (d) blob(cx, d.cy, d.w, d.h, d.tear, d.u);
  }
  return {
    // groundY: the line the droplet lands on, cyEnd: the centre of the island's seed cell (both from the top of the window, css px). onSwell runs when the island takes over.
    play({ groundY, centerY, onSwell, onEnd }) {
      size(); cv.hidden = false; const o = { t: 0 }; let swelled = false;
      tl = gsap.timeline({ onComplete: () => { cv.hidden = true; g.clearRect(0, 0, CW + 8, CH + 8); tl = null; onEnd && onEnd(); } });
      tl.to(o, { t: DROP_T.end, duration: DROP_T.end, ease: 'none', onUpdate: () => { if (!swelled && o.t >= DROP_T.swell) { swelled = true; onSwell && onSwell(); } draw(o.t, groundY, centerY); } });
      return tl;
    },
    kill() { if (tl) { tl.kill(); tl = null; } cv.hidden = true; },
  };
}

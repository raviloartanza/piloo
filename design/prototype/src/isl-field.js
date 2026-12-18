// The Dynamic Island's soft living background: 1-Bit Dithering in canvas 2D (TOOLKIT.md). A slow drifting value-noise field is compared with an 8x8 Bayer matrix, one canvas pixel per cell,
// written with putImageData at about 22 frames a second and scaled up with image-rendering: pixelated. Two colours only: the page's Black and a dim warm tone taken from the Red and Orange tokens
// at low strength, so every lit cell is the same colour and the text above it always has the same, known contrast (checked in the prototype's tests against the brightest cell).
// It is state-aware: the tone crossfades by section (hero neutral, Projects warmer Red, Contacts warmer Orange); a live activity sends one soft ripple through it; it drifts faster while the island morphs and
// settles after; on a fine pointer it leans a little toward the pointer. It stops when the tab is hidden, and with FX off it is one still frame.
import { BAYER8, clamp, tokenRGB } from './util.js';

const FPS = 22, STRENGTH = { hero: 0.085, projects: 0.115, contacts: 0.115 };
const SX = 0.07, SY = 0.16, DRIFT = [0.1, 0.04], BOOST = 3.2, RIPPLE = { dur: 1.0, reach: 300, width: 15, amp: 0.55 };
// value noise on a periodic 128 x 128 lattice, hashed once: the per-cell work is four table reads, not four hashes
const LN = 128, LAT = new Float32Array(LN * LN);
for (let y = 0; y < LN; y++) for (let x = 0; x < LN; x++) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); LAT[y * LN + x] = ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const x0 = xi & 127, x1 = (xi + 1) & 127, y0 = (yi & 127) * LN, y1 = ((yi + 1) & 127) * LN;
  const a = LAT[y0 + x0], b = LAT[y0 + x1], c = LAT[y1 + x0], d = LAT[y1 + x1];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function createField(cv) {
  const g = cv.getContext('2d', { alpha: false });
  let cols = 0, rows = 0, cellDev = 2, cellCss = 2, dpr = 1, img = null, u32 = null;
  let base = [0, 0, 0], red = [1, 0, 0], orange = [1, 1, 0];
  let t = 0, acc = 0, boost = 0, boostT = 0, still = false, drawn = false;
  const cur = { o: 0.5, s: STRENGTH.hero }, goal = { o: 0.5, s: STRENGTH.hero };
  const ripples = [], lean = { x: 0, y: 0, tx: 0, ty: 0 }, ptr = { on: 0, x: 0, y: 0 };
  const api = {
    cell: 2, cols: 0, rows: 0, tone: [0, 0, 0], draws: 0,
    colours() { base = tokenRGB('--black'); red = tokenRGB('--red'); orange = tokenRGB('--orange'); },
    // size the canvas to cover cssW x cssH of island: whole device pixels per cell
    resize(cssW, cssH) {
      dpr = window.devicePixelRatio || 1; cellDev = Math.max(2, Math.round(2 * dpr)); cellCss = cellDev / dpr;
      cols = Math.ceil(cssW / cellCss); rows = Math.ceil(cssH / cellCss);
      if (cols % 2) cols++; if (rows % 2) rows++;
      cv.width = cols; cv.height = rows; cv.style.width = `${cols * cellCss}px`; cv.style.height = `${rows * cellCss}px`;
      cv.style.marginLeft = `${-(cols * cellCss) / 2}px`; cv.style.marginTop = `${-(rows * cellCss) / 2}px`;
      img = g.createImageData(cols, rows); u32 = new Uint32Array(img.data.buffer);
      api.cell = cellCss; api.cols = cols; api.rows = rows; drawn = false;
      if (still) api.paintStill();
    },
    // the tone for the current section: 0 hero, 1 Projects, 2 Contacts
    section(i, now) {
      goal.o = i === 1 ? 0 : i === 2 ? 1 : 0.5; goal.s = i === 1 ? STRENGTH.projects : i === 2 ? STRENGTH.contacts : STRENGTH.hero;
      if (now) { cur.o = goal.o; cur.s = goal.s; }
      if (still) api.paintStill();
    },
    ripple() { if (still) return; ripples.push({ t: 0 }); if (ripples.length > 2) ripples.shift(); },
    setStill(on) { still = on; if (on) { ripples.length = 0; api.paintStill(); } },
    paintStill() { cur.o = goal.o; cur.s = goal.s; draw(0, 0, 0, 0); },
    // dt in seconds, morph 0/1, pointer in island css px from the island's centre (or null)
    tick(dt, { morph = 0, pointer: p = null, visible = true, w = 0, h = 0 } = {}) {
      if (still || document.hidden || !visible || !img) return;
      acc += dt; if (acc < 1 / FPS) return;
      const step = acc; acc = 0;
      boostT = morph; boost += (boostT - boost) * (1 - Math.exp(-step * (boostT ? 9 : 2.2)));
      t += step * (1 + BOOST * boost);
      const k = 1 - Math.exp(-step * 2.6); cur.o += (goal.o - cur.o) * k; cur.s += (goal.s - cur.s) * k;
      for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += step; if (ripples[i].t > RIPPLE.dur) ripples.splice(i, 1); }
      if (p) { ptr.on += (1 - ptr.on) * (1 - Math.exp(-step * 6)); ptr.x = p.x; ptr.y = p.y; } else ptr.on += (0 - ptr.on) * (1 - Math.exp(-step * 4));
      lean.tx = p ? clamp(p.x / 200, -1, 1) : 0; lean.ty = p ? clamp(p.y / 40, -1, 1) : 0;
      lean.x += (lean.tx * 7 - lean.x) * (1 - Math.exp(-step * 3)); lean.y += (lean.ty * 2.5 - lean.y) * (1 - Math.exp(-step * 3));
      draw(step, t, w, h);
    },
    // the colour of every lit cell, for the contrast check
    litColour() { return api.tone.slice(); },
  };
  function draw(step, time, w, h) {
    if (!img) return;
    const mix = (a, b, k) => a + (b - a) * k, o = cur.o, s = cur.s;
    const tone = [0, 1, 2].map((c) => Math.round(255 * (base[c] + (mix(red[c], orange[c], o) - base[c]) * s)));
    api.tone = tone;
    const toneC = ((255 << 24) | (tone[2] << 16) | (tone[1] << 8) | tone[0]) >>> 0;
    const baseC = ((255 << 24) | (Math.round(base[2] * 255) << 16) | (Math.round(base[1] * 255) << 8) | Math.round(base[0] * 255)) >>> 0;
    // only the cells the island shows (and a margin for the next frames of a growing island) are computed; the rest keep their last values, and a fresh canvas starts as the base colour
    if (!drawn) u32.fill(baseC);
    const cx = cols / 2, cy = rows / 2, dx0 = time * DRIFT[0], dy0 = time * DRIFT[1];
    const hw = w ? Math.min(cx, Math.ceil((w / 2 + 56) / cellCss)) : cx, hh = w ? Math.min(cy, Math.ceil((h / 2 + 20) / cellCss)) : cy;
    const i0 = Math.floor(cx - hw), i1 = Math.ceil(cx + hw), j0 = Math.floor(cy - hh), j1 = Math.ceil(cy + hh);
    const rp = ripples.map((r) => { const f = r.t / RIPPLE.dur; return { r: RIPPLE.reach * (1 - (1 - f) ** 2.2), a: RIPPLE.amp * (1 - f) ** 1.4 }; });
    const pa = ptr.on, px = cx + ptr.x / cellCss, py = cy + ptr.y / cellCss;
    for (let j = j0; j < j1; j++) {
      const brow = BAYER8[j & 7], y = (j + lean.y) * SY + dy0, yy = y * 2.3 + 5.2;
      for (let i = i0; i < i1; i++) {
        const x = (i + lean.x) * SX + dx0;
        const n = 0.65 * vnoise(x, y) + 0.35 * vnoise(x * 2.3 + 11.7 - time * 0.05, yy);
        let v = smooth(0.38, 0.86, n) * 0.6;
        for (let q = 0; q < rp.length; q++) { const ex = (i - cx) * cellCss, ey = (j - cy) * cellCss * 2.2, d = Math.sqrt(ex * ex + ey * ey), w = (d - rp[q].r) / RIPPLE.width; if (w < 3 && w > -3) v += rp[q].a * Math.exp(-w * w); }
        if (pa > 0.01) { const ex = (i - px) * cellCss, ey = (j - py) * cellCss * 1.6, e2 = (ex * ex + ey * ey) / 900; if (e2 < 6) v += 0.17 * pa * Math.exp(-e2); }
        u32[j * cols + i] = v > brow[i & 7] ? toneC : baseC;
      }
    }
    g.putImageData(img, 0, 0); drawn = true; api.draws++;
  }
  return api;
}

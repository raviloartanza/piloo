// Empty slots: the big slot number drawn as living ASCII. A mask of the digits (Pixelify Sans) is sampled into a
// grid of glyph cells; inside the digits a flowing noise picks the glyph density, outside it a faint dust drifts.
// Entrance (enter.js): each art has `rev`, 0 to 1; a cell is drawn once `rev` has passed its own order (left to right, a little scattered), so the digits type on.
import { $, ticker, motionOn, rgb, token, css, rng, mqRM, inView } from './util.js';

const RAMP = ' .:-=+*#%@';
const CW = 9, CH = 16;
export const PERF = { n: 0, ms: 0 };                                // prototype checks only (?debug): how many draws, and the time they took
export const RATE = { front: 16, other: 12 };                       // redraws per second: the card at the front, and every other card on show (a slow flow of digits: 12 reads the same and costs a quarter less)

export function initSlotArt(canvases) {
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; };
  let pal = {}; const readPal = () => { pal = { ink: css(rgb(token('--ink'))), dim: css(rgb(token('--ink-mute'))), red: css(rgb(token('--red'))), orange: css(rgb(token('--orange'))) }; };
  readPal();

  // glyph sprite sheet per colour keeps the per-frame cost to drawImage calls
  const sheets = {};
  const sheet = (colour) => {
    if (sheets[colour]) return sheets[colour];
    const dpr = Math.min(window.devicePixelRatio || 1, 2); const c = document.createElement('canvas'); c.width = Math.round(CW * dpr) * RAMP.length; c.height = Math.round(CH * dpr);
    const g = c.getContext('2d'); g.fillStyle = colour; g.font = `500 ${Math.round(13 * dpr)}px "JetBrains Mono", ui-monospace, monospace`; g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    [...RAMP].forEach((ch, i) => { if (ch !== ' ') g.fillText(ch, Math.round(CW * dpr) * i + Math.round(CW * dpr) / 2, Math.round(12 * dpr)); });
    sheets[colour] = { c, w: Math.round(CW * dpr), h: Math.round(CH * dpr) }; return sheets[colour];
  };

  const arts = canvases.map((cv, k) => {
    const art = { cv, g: cv.getContext('2d'), label: cv.dataset.n, cols: 0, rows: 0, mask: null, visible: false, dirty: true, dpr: 1, rev: 1, front: false, acc: (k / canvases.length) / RATE.other };       // the clocks start apart, so the draws of all the cards never land in one frame
    return art;
  });

  function build(a) {
    const r = { width: a.cv.clientWidth, height: a.cv.clientHeight }; if (r.width < 10) return false;       // the layout size: a slot that stands turned in depth has a projected box of another size
    const dpr = Math.min(window.devicePixelRatio || 1, 2); a.dpr = dpr;
    a.cv.width = Math.round(r.width * dpr); a.cv.height = Math.round(r.height * dpr);
    a.cols = Math.floor(r.width / CW); a.rows = Math.floor(r.height / CH);
    a.ox = Math.round((r.width - a.cols * CW) / 2); a.oy = Math.round((r.height - a.rows * CH) / 2);
    // digit mask drawn at real size, then averaged per glyph cell
    const m = document.createElement('canvas'); m.width = a.cols * CW; m.height = a.rows * CH; const mg = m.getContext('2d');
    mg.fillStyle = 'rgb(255 255 255)'; mg.textAlign = 'center'; mg.textBaseline = 'middle';
    const fs = Math.min(m.height * 0.98, m.width * 0.5); mg.font = `700 ${fs}px "Pixelify Sans", monospace`; mg.fillText(a.label, m.width / 2, m.height * 0.53);
    const d = mg.getImageData(0, 0, m.width, m.height).data; a.mask = new Float32Array(a.cols * a.rows);
    for (let cy = 0; cy < a.rows; cy++) for (let cx = 0; cx < a.cols; cx++) {
      let s = 0; for (let y = 0; y < CH; y += 4) for (let x = 0; x < CW; x += 3) s += d[((cy * CH + y) * m.width + cx * CW + x) * 4 + 3];
      a.mask[cy * a.cols + cx] = s / 255 / (4 * 3);
    }
    a.dirty = true; return true;
  }

  function draw(a, t) {
    const { g, cols, rows, mask, dpr } = a; g.clearRect(0, 0, a.cv.width, a.cv.height);
    const inkS = sheet(pal.ink), dimS = sheet(pal.dim), redS = sheet(pal.red), orS = sheet(pal.orange);
    const rev = a.rev;
    for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) {
      if (rev < 1 && cx / cols * 0.82 + hash(cx + 5, cy + 9) * 0.18 > rev) continue;
      const m = mask[cy * cols + cx];
      const flow = vn(cx * 0.16 + t * 0.35, cy * 0.24 - t * 0.5) * 0.65 + vn(cx * 0.4 - t * 0.6, cy * 0.5 + t * 0.4) * 0.35;
      let idx, S = dimS;
      if (m > 0.12) {
        const v = Math.min(1, m * (0.55 + flow * 0.75) + 0.1);
        idx = Math.min(9, Math.max(1, Math.floor(v * 9.99)));
        S = m > 0.8 ? (idx > 7 ? redS : idx > 5 ? orS : inkS) : (flow > 0.62 ? orS : redS);
        if (m < 0.45 && flow < 0.4) S = dimS;
      } else {
        const dust = flow + hash(cx, cy) * 0.35 - 0.2;
        if (dust < 0.72) continue; idx = dust > 0.95 ? 3 : dust > 0.82 ? 2 : 1; S = dimS;
      }
      g.globalAlpha = m > 0.12 ? 1 : 0.55;
      g.drawImage(S.c, S.w * idx, 0, S.w, S.h, Math.round((a.ox + cx * CW) * dpr), Math.round((a.oy + cy * CH) * dpr), S.w, S.h);
    }
    g.globalAlpha = 1;
  }

  arts.forEach((a, i) => {
    inView(a.cv.closest('.slot'), (vis) => { a.visible = vis; if (vis && !a.mask) build(a); });
  });
  addEventListener('resize', () => arts.forEach((a) => { a.mask = null; if (a.visible) build(a); }));
  document.fonts.ready.then(() => arts.forEach((a) => { a.mask = null; if (a.visible) build(a); }));
  // round 12: the masks of the first cards are made while the page is idle after the opening, so the frame that brings them into view carries none of that work
  // in depth, up to five slots are on show at once and a ring turns past all ten, so every mask is made while the page is idle, one per idle slice, and none is made in the middle of a drag
  let wi = 0;
  const warm = () => { if (wi >= arts.length) return; const a = arts[wi++]; if (!a.mask) build(a); (window.requestIdleCallback ? requestIdleCallback(warm, { timeout: 800 }) : setTimeout(warm, 80)); };
  document.fonts.ready.then(() => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(warm, { timeout: 2500 }) : warm()), 3000));
  // every card that is on show animates, whichever it is (the front one, the ones at the side, the ones between them) and while the row is dragged; a card off screen, held by the ring (a.hold),
  // or with Motion off, is not drawn. Each card has its own clock, so their frames fall in different ticks and the cost is spread.
  ticker.add((dt, now) => {
    const mo = motionOn();
    arts.forEach((a) => {
      a.acc += dt; if (mo && a.acc < 1 / (a.front ? RATE.front : RATE.other)) return;
      if (!a.visible || a.hold) { a.acc = 0; return; } if (!a.mask && !build(a)) return;
      a.acc = 0;
      if (mo || a.dirty || a.rev < 1) { const t0 = performance.now(); draw(a, mo ? now : 3.2); a.dirty = false; PERF.n++; PERF.ms += performance.now() - t0; }
    });
  });
  return arts;
}

// ASCII dividers between the sections: a skyline of glyphs whose crest rolls slowly; dense glyphs in red on top,
// lighter ones fading down. Drawn only while on screen.
import { $$, ticker, motionOn, rgb, token, css, inView } from './util.js';

const RAMP = '@%#*+=-:.';
const CW = 9, CH = 14, ROWS = 5;

export function initDividers() {
  let pal = {}; const readPal = () => { pal = { red: css(rgb(token('--red'))), orange: css(rgb(token('--orange'))), dim: css(rgb(token('--ink-mute'))), ink: css(rgb(token('--ink-dim'))) }; };
  readPal();
  const items = $$('.ascii-div canvas').map((cv, k) => { const it = { cv, g: cv.getContext('2d'), visible: false, dirty: true, seed: k * 17.3, dpr: 1, rev: 1, t: 2.2 }; it.paint = () => draw(it, it.t); return it; });
  const size = (it) => { const r = it.cv.getBoundingClientRect(); it.dpr = Math.min(window.devicePixelRatio || 1, 2); it.cv.width = Math.round(r.width * it.dpr); it.cv.height = Math.round(r.height * it.dpr); it.w = r.width; it.h = r.height; it.dirty = true; };
  function draw(it, t) {
    it.t = t; const { g, dpr } = it; g.clearRect(0, 0, it.cv.width, it.cv.height); g.scale(dpr, dpr); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    g.font = `400 13px "JetBrains Mono", ui-monospace, monospace`;
    const cols = Math.ceil(it.w / CW) + 1; const base = it.h - 8; const s = it.seed;
    const front = it.rev * (cols + 10), lim = Math.min(cols, Math.ceil(front));       // the entrance prints the skyline in from the left (enter.js), its front edge ten columns soft; 1 is the whole skyline
    for (let c = 0; c < lim; c++) {
      const soft = it.rev < 1 ? Math.min(1, Math.max(0, (front - c) / 10)) : 1;
      const x = c * CW + CW / 2;
      const wave = 2.5 + 1.25 * Math.sin(c * 0.065 + t * 0.7 + s) + 0.95 * Math.sin(c * 0.17 - t * 0.5 + s * 2) + 0.55 * Math.sin(c * 0.43 + t * 1.1 + s * 3);
      const hgt = Math.max(1, Math.min(ROWS, Math.round(wave)));
      for (let k = 0; k < hgt; k++) {
        const fromTop = hgt - 1 - k; const j = (c * 7 + k * 13 + Math.floor(t * 0.8)) % 3;
        let ch, col, a;
        if (fromTop === 0) { ch = '@#%'[j]; col = pal.red; a = 0.95; }
        else if (fromTop === 1) { ch = '%#*'[j]; col = pal.orange; a = 0.7; }
        else if (fromTop === 2) { ch = '*+='[j]; col = pal.dim; a = 0.55; }
        else { ch = '-:.'[j]; col = pal.dim; a = 0.32; }
        g.fillStyle = col; g.globalAlpha = a * soft; g.fillText(ch, x, base - k * CH);
      }
      const dust = Math.sin(c * 91.7 + Math.floor(t * 0.6) * 3.1 + s);
      if (dust > 0.82) { g.fillStyle = pal.dim; g.globalAlpha = 0.4 * soft; g.fillText(dust > 0.93 ? ':' : '.', x, base - (hgt + 1) * CH); }
    }
    g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0);
  }
  items.forEach((it) => { size(it); inView(it.cv, (v) => { it.visible = v; if (v) it.dirty = true; }); });
  addEventListener('resize', () => items.forEach(size));
  document.fonts.ready.then(() => items.forEach((it) => { it.dirty = true; }));
  let acc = 0;
  ticker.add((dt, now) => {
    acc += dt; const mo = motionOn(); if (mo && acc < 1 / 14) return; acc = 0;
    items.forEach((it) => { if (!it.visible) return; if (mo || it.dirty) { draw(it, mo ? now : 2.2); it.dirty = false; } });
  });
  return items;
}

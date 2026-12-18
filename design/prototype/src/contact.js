// The Contacts deck, built from the site's own materials: a soft 1-bit dithered warm field (two close dark tones, rising toward
// the bottom, drifting, brightening a little under the pointer) so the call to action stands out clearly from it.
// Drawn only while the panel is on screen and rests as one still frame when motion is off.
import { $, ticker, pointer, mqFine, motionOn, rgb, token, BAYER8, inView, clamp } from './util.js';

const CELL = 4;      // css px per dither cell
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; };

export function initContact() {
  const deck = $('#deck'), cd = $('#deck-dither'), wrap = $('#deck-wrap');
  const gd = cd.getContext('2d');
  let W = 0, H = 0, cols = 0, rows = 0, img = null, visible = false, dirty = true, drawn = false;
  const colA = rgb(token('--dither-a')).map((v) => Math.round(v * 255)), colB = rgb(token('--dither-b')).map((v) => Math.round(v * 255));
  const glow = { x: -999, y: -999, a: 0 };

  function size() {
    const r = deck.getBoundingClientRect(); W = r.width; H = r.height;
    cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL); cd.width = cols; cd.height = rows; img = new ImageData(cols, rows);
    dirty = true;
  }

  function drawDither(now) {
    const d = img.data; const px = glow.x / CELL, py = glow.y / CELL;
    for (let y = 0; y < rows; y++) {
      const fy = y / rows;
      const rise = Math.pow(clamp((fy - 0.36) / 0.64, 0, 1), 1.1) * 0.8;
      for (let x = 0; x < cols; x++) {
        const n = vnoise(x * 0.045 + now * 0.07, y * 0.06 - now * 0.05) * 0.65 + vnoise(x * 0.12 - now * 0.11, y * 0.14 + now * 0.08) * 0.35;
        let v = rise * (0.35 + 1.0 * n);
        const dx = x - px, dy = y - py; const dd = dx * dx + dy * dy;
        if (glow.a > 0.01) v += glow.a * 0.3 * Math.exp(-dd / 420);
        const on1 = v > BAYER8[y & 7][x & 7];
        const i = (y * cols + x) * 4;
        if (!on1) { d[i + 3] = 0; continue; }
        const c = v > 0.5 ? colB : colA;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    gd.putImageData(img, 0, 0); drawn = true;
  }

  size();
  inView(deck, (v) => { visible = v; if (v) dirty = true; }, { rootMargin: '80px' });
  addEventListener('resize', size);
  document.fonts.ready.then(size);
  let acc = 0;
  ticker.add((dt, now) => {
    if (!visible) return;
    if (drawn && wrap && wrap.classList.contains('en-run')) return;       // round 12: while the panel's entrance plays the field rests as it is (it fades in); that frame budget is the entrance's
    const mo = motionOn();
    const r = deck.getBoundingClientRect();
    const near = mqFine.matches && pointer.inside && pointer.type === 'mouse' && pointer.x > r.left - 60 && pointer.x < r.right + 60 && pointer.y > r.top - 60 && pointer.y < r.bottom + 60;
    if (mo) {
      const tx = near ? pointer.x - r.left : glow.x, ty = near ? pointer.y - r.top : glow.y;
      const k = 1 - Math.exp(-10 * dt); glow.x += (tx - glow.x) * k; glow.y += (ty - glow.y) * k; glow.a += ((near ? 1 : 0) - glow.a) * Math.min(1, dt * 4);
      acc += dt; if (acc >= 1 / 22) { acc = 0; drawDither(now); }
    } else if (dirty) { glow.a = 0; drawDither(3.4); dirty = false; }
  });
}

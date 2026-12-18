// Pixel grid fill (round 14; the PO's working name, not in TOOLKIT.md yet): the hover and focus highlight of every button (round 15: EXPLORE in the hero and START A PROJECT in Contacts, the red
// ones, and START A PROJECT in the hero, the outlined one).
// The button is divided into a grid of small square cells (about 7 px); coloured cells (the palette's orange; round 16: the outlined button's are WHITE, the shared white #EBE7DF) pop in on a staggered diagonal from the bottom-left corner to the top-right,
// each growing from 0.6 to full size while it fades in (about 0.15 s), the whole fill taking about 0.33 s. Once every cell is in, they tile the button with no gap, and the dark label
// (already dark on the red) reads on orange. On leave the cells clear in the same diagonal order, bottom-left first, just as fast.
// One canvas 2D per button, behind the label, drawn on whole device pixels. Cells on one diagonal move together, so there is one tween per diagonal, each from wherever it is now to where
// it is going (a fresh tween with its own delay on every change, like the Stripe Wipe): the fill can be turned round in the middle, in both directions, with no jump. A shared ticker
// paints the canvas once per frame while anything has moved. The canvas sits inside the button, so a button keeps its Magnetic Button drift (the canvas drifts with it).
// The red buttons have a dark label already, which sits above the canvas. The outlined button has a light label, so its canvas sits ABOVE the label and draws a dark copy of it with the
// `source-atop` operation: the copy shows only where a cell is (a cell that is still growing shows it as faintly as the cell itself), so the label turns dark exactly as the cells cover it (dark on white, as dark on orange). The copy is
// placed from the real label's own box (a Range), in the label's own font and letter-spacing, so at rest and when full the two are the same pixels to within a subpixel.
// Motion off or reduced motion: no tween, the grid is full or empty at once. Touch: no hover, so no fill; keyboard focus (:focus-visible) fills like hover.
import { $$, motionOn, root, rgb, rgba, token } from './util.js';
import { gsap } from './engine.js';

const CELL = 7, TOTAL = 0.33, DUR = 0.15;          // the cell's side in css px, seconds from the first cell's start to the last cell's end, seconds one cell takes
const EASE = 'power2.out';

export function initPixFill() {
  const items = $$('.btn').map(make);
  gsap.ticker.add(() => { for (const st of items) if (st.dirty) { st.dirty = false; st.draw(); } });
  // a Motion switch turned off in the middle of a fill settles it at once
  root.addEventListener('piloo:motion', () => { if (!motionOn()) items.forEach((st) => { if (st.built) { st.diag.forEach((o) => { gsap.killTweensOf(o); o.v = st.on ? 1 : 0; }); st.dirty = true; } }); });
  return items;

  function make(el) {
    const st = { el, hover: false, focus: false, on: false, built: false, dirty: false, cv: null, g: null, diag: [], cols: 0, rows: 0, W: 0, H: 0, d: 1, ro: null, draw: null, go: null, label: null };
    const outlined = el.classList.contains('btn-line');
    const fill = () => rgba(rgb(token(outlined ? '--soft-white' : '--orange')), 1);          // round 16: orange on the red buttons, the shared white on the outlined one

    function build() {
      if (!st.cv) { const c = document.createElement('canvas'); c.className = 'px'; c.setAttribute('aria-hidden', 'true'); el.prepend(c); st.cv = c; st.g = c.getContext('2d'); }
      const W = el.offsetWidth, H = el.offsetHeight, d = window.devicePixelRatio || 1;             // the border box: layout size, not moved or scaled by the drift or the hover
      st.W = W; st.H = H; st.d = d;
      st.cv.width = Math.round(W * d); st.cv.height = Math.round(H * d);
      st.cols = Math.max(1, Math.round(W / CELL)); st.rows = Math.max(1, Math.round(H / CELL));
      const D = st.cols + st.rows - 1, prev = st.diag;
      st.diag = Array.from({ length: D }, (_, i) => ({ v: prev.length ? (st.on ? 1 : 0) : 0, i }));
      st.stag = D > 1 ? Math.max(0, TOTAL - DUR) / (D - 1) : 0;
      st.fillStyle = fill();
      st.label = outlined ? measureLabel() : null;
      st.built = true; st.dirty = true;
      if (!st.ro) { st.ro = new ResizeObserver(() => { if (st.built && (el.offsetWidth !== st.W || el.offsetHeight !== st.H)) { st.diag.forEach((o) => gsap.killTweensOf(o)); build(); } }); st.ro.observe(el); }
    }

    // where the label's text is, in the canvas's own pixels (the border box): from the label's box, its font and its letter-spacing (the hover shift and the drift cancel out: both boxes move together)
    function measureLabel() {
      const inner = $$('.btn-in', el)[0]; if (!inner) return null;
      const cs = getComputedStyle(inner), rg = document.createRange(); rg.selectNodeContents(inner);
      const rr = rg.getBoundingClientRect(), ir = inner.getBoundingClientRect(); if (!rr.width) return null;
      const g = st.g; g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing;
      const m = g.measureText('M'), text = cs.textTransform === 'uppercase' ? inner.textContent.toUpperCase() : inner.textContent;
      return { text, font: g.font, ls: cs.letterSpacing, x: inner.offsetLeft + el.clientLeft + (rr.left - ir.left), y: inner.offsetTop + el.clientTop + (rr.top - ir.top) + m.fontBoundingBoxAscent, color: rgba(rgb(token('--on-red')), 1) };
    }

    // the cells: column c from the left, row r from the top; the diagonal of a cell counts up from the bottom-left cell (0) to the top-right one
    st.draw = () => {
      const { g, cols, rows, W, H, d, diag } = st;
      g.clearRect(0, 0, st.cv.width, st.cv.height);
      g.fillStyle = st.fillStyle;
      const xs = Array.from({ length: cols + 1 }, (_, c) => Math.round(c * W / cols * d)), ys = Array.from({ length: rows + 1 }, (_, r) => Math.round(r * H / rows * d));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const v = diag[c + (rows - 1 - r)].v;
        if (v < 0.004) continue;
        const x0 = xs[c], x1 = xs[c + 1], y0 = ys[r], y1 = ys[r + 1];
        if (v >= 0.999) { g.globalAlpha = 1; g.fillRect(x0, y0, x1 - x0, y1 - y0); continue; }
        const s = 0.6 + 0.4 * v, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) * s / 2, hh = (y1 - y0) * s / 2;
        const l = Math.round(cx - hw), rr = Math.round(cx + hw), t = Math.round(cy - hh), b = Math.round(cy + hh);
        g.globalAlpha = v; g.fillRect(l, t, Math.max(1, rr - l), Math.max(1, b - t));
      }
      g.globalAlpha = 1;
      if (st.label) {                                                    // the outlined button: the dark copy of the label, only where a cell is
        const L = st.label; g.save(); g.globalCompositeOperation = 'source-atop'; g.setTransform(d, 0, 0, d, 0, 0);
        g.font = L.font; if ('letterSpacing' in g) g.letterSpacing = L.ls; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = L.color; g.fillText(L.text, L.x, L.y); g.restore();
      }
    };

    // send every diagonal toward full (on) or empty (off): each starts after the one before it, from wherever it is now
    function go(on) {
      if (st.on === on) return; st.on = on;
      if (!st.built) { if (!on) return; build(); }
      const to = on ? 1 : 0, still = !motionOn();
      st.diag.forEach((o, i) => {
        gsap.killTweensOf(o);
        if (still) { o.v = to; return; }
        const dist = Math.abs(o.v - to);
        if (dist < 0.001) { o.v = to; return; }
        gsap.to(o, { v: to, duration: DUR * (0.5 + 0.5 * dist), delay: i * st.stag, ease: EASE, onUpdate: () => { st.dirty = true; } });
      });
      st.dirty = true;
    }
    st.go = go;

    // the entrance of the page element is still building it (a button's frame, its fill): the fill waits for it
    const ready = () => { if (!root.classList.contains('arm') || !motionOn()) return true; const host = el.closest('#top, #deck-wrap'); return !host || host.classList.contains('en-on'); };
    const sync = () => { if (ready() || (!st.hover && !st.focus)) go(st.hover || st.focus); };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; st.hover = true; sync(); });
    el.addEventListener('pointerleave', () => { st.hover = false; sync(); });
    el.addEventListener('pointercancel', () => { st.hover = false; sync(); });
    el.addEventListener('focusin', () => { try { st.focus = el.matches(':focus-visible'); } catch (e) { st.focus = false; } sync(); });
    el.addEventListener('focusout', () => { st.focus = false; sync(); });
    el.classList.add('px-ready');
    return st;
  }
}

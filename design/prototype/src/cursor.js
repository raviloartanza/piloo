// Thinking Orb Cursor, as a globe: tiny square particles on a slowly turning sphere (about 9 s a turn), the far side smaller
// and dimmer. Over clickables the particles tighten into a ring with a short label; a click bursts them outward and they
// regather; over text the globe shrinks to a few particles. Fine pointers only; the native cursor returns under reduced motion.
// The orb is a manual popover, so it is in the top layer; a modal dialog (the Card Flip) is in the top layer as well and covers whatever is below it
// whatever its z-index, so each time a dialog opens the orb is shown again, which puts it back on top of the dialog and its backdrop.
import { $, root, pointer, ticker, mqFine, mqRM, motionOn, rng, rgb, token, css } from './util.js';

const N = 64, SZ = 96, C = SZ / 2, R = 17, TILT = 0.4, TURN = (Math.PI * 2) / 9;
const CLICKABLE = 'a[href], button, [role="button"], [data-cursor], summary';
const TEXT = 'p, h1, h2, h3, h4, li, dd, dt, time, .pn-desc, .f-desc, .deck-lead';

export function initCursor() {
  const orb = $('#orb'), cv = $('canvas', orb), label = $('.orb-label', orb);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = cv.height = Math.round(SZ * dpr);
  const g = cv.getContext('2d');
  const rand = rng(11);
  // points spread evenly over the sphere (Fibonacci), each with its own colour pick
  const ps = Array.from({ length: N }, (_, i) => {
    const y = 1 - (i + 0.5) * 2 / N, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    return { ux: Math.cos(a) * r, uy: y, uz: Math.sin(a) * r, x: C, y: C, vx: 0, vy: 0, z: 0, c: i % 11 === 0 ? 3 : i % 7 === 0 ? 2 : 0, alpha: 1, sz: 2, ph: rand() * 6.28 };
  });
  const cols = [rgb(token('--ink')), rgb(token('--ink-dim')), rgb(token('--red')), rgb(token('--orange'))].map(css);

  let mode = 'globe', rot = 0, spin = 0, t = 0, enabled = false, shown = false;
  const px = { x: -200, y: -200 };
  const sinT = Math.sin(TILT), cosT = Math.cos(TILT);

  // the top layer: the orb above any open modal dialog (and its backdrop)
  const popover = typeof orb.showPopover === 'function';
  const lift = () => { try { if (orb.matches(':popover-open')) orb.hidePopover(); orb.showPopover(); } catch (e) { /* not in the document yet */ } };
  if (popover) {
    root.classList.add('orb-top'); lift();
    const mo = new MutationObserver(() => lift());
    document.querySelectorAll('dialog').forEach((d) => mo.observe(d, { attributes: true, attributeFilter: ['open'] }));
  }

  function enable() { const ok = mqFine.matches && !mqRM.matches; if (ok === enabled) return; enabled = ok; root.classList.toggle('has-orb', ok); }
  enable(); mqFine.addEventListener('change', enable); mqRM.addEventListener('change', enable);

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') { shown = false; return; }
    px.x = e.clientX; px.y = e.clientY; shown = true;
    orb.style.transform = `translate3d(${Math.round(px.x - C)}px, ${Math.round(px.y - C)}px, 0)`;
    orb.classList.toggle('flip', px.x > innerWidth - 150);
  }, { passive: true });
  root.addEventListener('pointerleave', () => { shown = false; });
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || !motionOn()) return;
    ps.forEach((p) => { const dx = p.x - C, dy = p.y - C; const l = Math.hypot(dx, dy) || 1; const a = l < 2 ? Math.random() * 6.283 : Math.atan2(dy, dx); const k = 170 + Math.random() * 190; p.vx += Math.cos(a) * k; p.vy += Math.sin(a) * k; });
  }, { passive: true });

  function setMode(m, text) {
    mode = m; orb.classList.toggle('has-label', m === 'ring' && !!text);
    if (m === 'ring') label.textContent = text || '';
  }
  // the orb's state for what lies under the pointer: a ring and a label over a clickable (or over the dim backdrop of an open dialog, which a click closes), a few particles over text
  function modeFor(tg) {
    if (!(tg instanceof Element)) return;
    let hit = tg.closest(CLICKABLE);
    if (hit && hit.classList.contains('stage') && tg.closest('.panel')) hit = tg.closest('.panel a[href], .panel button');   // the open panel is not draggable
    if (hit && !hit.hasAttribute('disabled') && hit.getAttribute('aria-disabled') !== 'true') { setMode('ring', hit.dataset.cursor || (hit.tagName === 'A' ? 'Go' : 'Press')); return; }
    if (tg.matches('dialog[open]')) { setMode('ring', 'Close'); return; }
    if (tg.closest(TEXT)) { setMode('text'); return; }
    setMode('globe');
  }
  document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') modeFor(e.target); });
  // a dialog that opens or closes under a pointer that is standing still changes what is under it, and the browser tells nobody until the pointer moves
  const recheck = () => requestAnimationFrame(() => { if (shown) modeFor(document.elementFromPoint(px.x, px.y)); });
  document.querySelectorAll('dialog').forEach((d) => new MutationObserver(recheck).observe(d, { attributes: true, attributeFilter: ['open'] }));

  ticker.add((dt) => {
    if (!enabled) return;
    const visible = shown && pointer.inside;
    orb.style.opacity = visible ? '1' : '0';
    if (!visible) return;
    const mo = motionOn();
    spin += ((mo ? 1 : 0) - spin) * Math.min(1, dt * 3);
    rot += TURN * dt * spin; t += dt * spin;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const k = 210, damp = 12.5;
    for (let i = 0; i < N; i++) {
      const p = ps[i]; let tx, ty, alpha = 1, size = 2, z = 0;
      // the sphere: turn about the vertical axis, then lean the axis
      const x1 = p.ux * cr + p.uz * sr, z1 = -p.ux * sr + p.uz * cr, y1 = p.uy;
      const gx = x1 * cosT - y1 * sinT, gy = x1 * sinT + y1 * cosT; z = z1;
      if (mode === 'ring') {
        const a = (i / N) * Math.PI * 2 + t * 0.5; tx = C + Math.cos(a) * 22; ty = C + Math.sin(a) * 22; z = 1; size = 2;
      } else if (mode === 'text') {
        if (i < 9) { const a = (i / 9) * 6.283 + t * 1.4; tx = C + Math.cos(a) * 5.5; ty = C + Math.sin(a) * 5.5; size = 2; z = 1; } else { tx = C; ty = C; alpha = 0; }
      } else {
        tx = C + gx * R; ty = C + gy * R;
        size = z > 0.05 ? 3 : 2; alpha = 0.3 + 0.7 * (0.5 + 0.5 * z);
      }
      p.vx += (tx - p.x) * k * dt; p.vy += (ty - p.y) * k * dt;
      const d = Math.exp(-damp * dt); p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt;
      p.alpha += (alpha - p.alpha) * Math.min(1, dt * 14); p.sz = size; p.z = z;
    }
    g.clearRect(0, 0, cv.width, cv.height);
    // far side first, then the near side on top
    const order = ps.slice().sort((a, b) => a.z - b.z);
    for (const p of order) {
      if (p.alpha < 0.03) continue;
      g.globalAlpha = Math.min(1, p.alpha); g.fillStyle = p.z < -0.05 && p.c === 0 ? cols[1] : cols[p.c];
      const s = Math.max(2, Math.round(p.sz * dpr));
      g.fillRect(Math.round(p.x * dpr - s / 2), Math.round(p.y * dpr - s / 2), s, s);
    }
    // the heart sits exactly on the pointer
    g.globalAlpha = 1; g.fillStyle = cols[0]; const h = Math.max(2, Math.round(2 * dpr)); g.fillRect(Math.round(C * dpr - h / 2), Math.round(C * dpr - h / 2), h, h);
  });
}

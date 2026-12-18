// Text Scramble: on hover, the characters of a short label cycle through random glyphs and resolve one by one (about 0.5 s, timed in milliseconds).
// It is on the header's links and toggles and on the footer's links; the section headings and the hero name have no scramble.
// The real text stays in the DOM, visually hidden, for screen readers; the animated copy is aria-hidden. Labels are monospace, so the box keeps its size.
import { $$, RM } from './util.js';

const GLYPHS = '01<>/_-=+*#%@[]{}$&:;';
const rnd = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

export function prep(el) {
  if (el.__scr) return el.__scr;
  const text = (el.dataset.text || el.textContent).replace(/\s+/g, ' ').trim();
  el.textContent = '';
  const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text;
  const out = document.createElement('span'); out.className = 'scr-out'; out.setAttribute('aria-hidden', 'true'); out.textContent = text;
  el.append(sr, out);
  el.__scr = { text, out, sr, raf: 0, running: false };
  return el.__scr;
}

export function setScrText(el, text) {
  const s = prep(el); s.text = text; s.sr.textContent = text;
  if (!s.running) s.out.textContent = text;
}

export function scramble(el, { duration = 620, to, force = false } = {}) {
  const s = prep(el);
  if (to != null) { s.text = to; s.sr.textContent = to; }
  const text = s.text;
  if (RM()) { s.out.textContent = text; return Promise.resolve(); }
  if (s.running && !force) return Promise.resolve();
  if (s.raf) cancelAnimationFrame(s.raf);
  const n = text.length; const start = [], end = [];
  for (let i = 0; i < n; i++) { start[i] = Math.random() * duration * 0.4; end[i] = start[i] + duration * (0.35 + Math.random() * 0.25); }
  const last = new Array(n).fill(null);
  const t0 = performance.now(); s.running = true;
  return new Promise((resolve) => {
    const step = (now) => {
      const t = now - t0; let res = ''; let done = true;
      for (let i = 0; i < n; i++) {
        const c = text[i]; let o;
        if (c === ' ' || t >= end[i]) o = c;
        else { done = false; o = t < start[i] ? (last[i] && Math.random() < 0.7 ? last[i] : c === ' ' ? ' ' : c) : (Math.random() < 0.4 || !last[i] || last[i] === c ? rnd() : last[i]); last[i] = o; }
        res += o;
      }
      s.out.textContent = res;
      if (done) { s.out.textContent = s.text; s.running = false; s.raf = 0; resolve(); return; }
      s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  });
}

export function initScramble() {
  $$('.sx').forEach((e) => { if (!e.dataset.scr) e.dataset.scr = 'hover'; });
  $$('[data-scr]').forEach((el) => {
    if (el.__scrWired) return; el.__scrWired = true;
    prep(el);
    const host = el.closest('a, button, [data-scr-host]') || el;
    const go = () => scramble(el, { duration: 480 });
    host.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') go(); });
    host.addEventListener('focus', () => { if (host.matches(':focus-visible')) go(); });
  });
}

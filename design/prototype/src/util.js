// Shared helpers: DOM shortcuts, one frame ticker, pointer state, colour reading, motion state.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export const root = document.documentElement;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const mqRM = matchMedia('(prefers-reduced-motion: reduce)');
export const mqFine = matchMedia('(hover: hover) and (pointer: fine)');
export const RM = () => mqRM.matches;
// ambient motion is on unless the user turned it off (or the system asks for reduced motion)
export const motionOn = () => root.dataset.motion === 'on' && !mqRM.matches;

export function emit(name, detail) { root.dispatchEvent(new CustomEvent(name, { detail })); }
export function on(name, fn) { root.addEventListener(name, fn); }

// one requestAnimationFrame loop for every module. Time is the sum of the frame steps (virtual time, `now()` in seconds), so the cat's
// behaviours and the comets run on it and can be stepped ahead by the prototype's checks (ff).
const fns = new Set();
let last = performance.now(), vt = 0;
export const dbg = { skip: false, freeze: false, gait: null };       // prototype checks only: skip drawing, freeze the real clock, hold the gait
function tick(dt) { vt += dt; fns.forEach((f) => f(dt, vt)); }
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (!dbg.freeze) tick(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
export const ticker = { add: (f) => fns.add(f), remove: (f) => fns.delete(f) };
export const now = () => vt;
// prototype-only: run the whole page forward by `sec` seconds in steps of h without drawing (used by the checks, never by the page)
export function ff(sec, h = 1 / 30, draw = true) { const n = Math.max(1, Math.round(sec / h)); dbg.skip = true; for (let i = 1; i < n; i++) tick(h); dbg.skip = !draw; tick(h); dbg.skip = false; }       // the last step is drawn, unless asked not to

// pointer state, shared
export const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, inside: false, type: 'mouse', moved: 0 };
const track = (e) => {
  pointer.type = e.pointerType; pointer.inside = true; pointer.moved = performance.now();
  pointer.x = e.clientX; pointer.y = e.clientY;
  pointer.nx = (e.clientX / innerWidth) * 2 - 1; pointer.ny = (e.clientY / innerHeight) * 2 - 1;
};
addEventListener('pointermove', track, { passive: true });
addEventListener('pointerdown', track, { passive: true });          // a touch reports itself here first: the cat looks at the last touch
root.addEventListener('pointerleave', () => { pointer.inside = false; });
addEventListener('blur', () => { pointer.inside = false; });

// read a CSS custom property colour as [r, g, b] in 0..1 sRGB (works for oklch())
const cv = document.createElement('canvas'); cv.width = cv.height = 1;
const cx = cv.getContext('2d', { willReadFrequently: true });
export function rgb(cssColor) {
  cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = cssColor; cx.fillRect(0, 0, 1, 1);
  const d = cx.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255];
}
export function token(name) { return getComputedStyle(root).getPropertyValue(name).trim(); }
export function tokenRGB(name) { return rgb(token(name)); }
export function css(c) { return `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)})`; }
export function rgba(c, a) { return `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)} / ${a})`; }

export function inView(el, cb, opts = {}) {
  const io = new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting, e)), opts);
  io.observe(el); return io;
}

// small seeded generator
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// 8x8 Bayer matrix, values 0..1
export const BAYER8 = (() => {
  const m = [[0]];
  let n = 1, a = [[0]];
  while (n < 8) { const b = Array.from({ length: n * 2 }, () => Array(n * 2)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = a[y][x] * 4; b[y][x] = v; b[y][x + n] = v + 2; b[y + n][x] = v + 3; b[y + n][x + n] = v + 1; } a = b; n *= 2; }
  return a.map((r) => r.map((v) => (v + 0.5) / 64));
})();

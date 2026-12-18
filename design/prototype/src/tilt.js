// Tilt Card: the card leans toward the pointer (at most 8 degrees; the project card uses 6) with a soft glare that follows it;
// spring-smoothed. Fine pointers only, and only while motion is on.
// manual: the card starts switched off and the application switches it on (the project card tilts only once it has come to rest at the front) and releases it
// (the card eases flat in about 110 ms).
import { ticker, mqFine, motionOn } from './util.js';

const items = new Set();
let wired = false;
const ok = () => mqFine.matches && motionOn();

function loop(dt) {
  const kn = 1 - Math.exp(-13 * dt);
  items.forEach((s) => {
    const k = s.fast ? 1 - Math.exp(-42 * dt) : kn;
    s.rx += (s.tx - s.rx) * k; s.ry += (s.ty - s.ry) * k;
    const moving = Math.abs(s.rx - s.tx) > 0.02 || Math.abs(s.ry - s.ty) > 0.02;
    if (moving || s.live) {
      s.el.style.setProperty('--rx', `${s.rx.toFixed(2)}deg`); s.el.style.setProperty('--ry', `${s.ry.toFixed(2)}deg`);
      if (!moving && !s.hover) { s.live = false; s.el.classList.remove('tilting'); s.el.style.removeProperty('--rx'); s.el.style.removeProperty('--ry'); }
      else s.live = true;
    }
  });
}

// still: a selector for controls inside the card; while the pointer is on one the tilt holds where it is, so the control does not slide away under the pointer
export function attachTilt(el, { max = 8, still = '', manual = false } = {}) {
  if (!wired) { wired = true; ticker.add(loop); }
  const s = { el, rx: 0, ry: 0, tx: 0, ty: 0, hover: false, live: false, off: manual, fast: false };
  items.add(s);
  el.addEventListener('pointermove', (e) => {
    if (s.off || e.pointerType !== 'mouse' || !ok()) return;
    if (still && e.target.closest && e.target.closest(still)) { s.hover = true; return; }
    const r = el.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    s.hover = true; s.tx = (0.5 - py) * 2 * max; s.ty = (px - 0.5) * 2 * max; s.live = true;
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`); el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`); el.classList.add('tilting');
  });
  el.addEventListener('pointerleave', () => { s.hover = false; s.tx = 0; s.ty = 0; });
  const reset = () => { s.hover = false; s.tx = s.ty = s.rx = s.ry = 0; s.live = false; s.fast = false; el.classList.remove('tilting'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); };
  return {
    reset,
    enable() { s.off = false; },
    // switch off and ease flat; resolves once the card is flat (or after 200 ms at the latest)
    release() {
      s.off = true; s.hover = false; s.tx = s.ty = 0; s.fast = true;
      return new Promise((done) => {
        const t0 = performance.now();
        (function wait() { if ((Math.abs(s.rx) < 0.05 && Math.abs(s.ry) < 0.05) || performance.now() - t0 > 200) { reset(); done(); } else requestAnimationFrame(wait); })();
      });
    },
    get tilt() { return [s.rx, s.ry]; },
  };
}

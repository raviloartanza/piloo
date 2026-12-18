// Magnetic Button: a button drifts a short way toward the pointer while it is near, its label a little further.
import { $$, ticker, pointer, mqFine, motionOn } from './util.js';

export function initMagnetic() {
  const els = $$('.magnetic').map((el) => ({ el, x: 0, y: 0, tx: 0, ty: 0 }));
  ticker.add((dt) => {
    const on = mqFine.matches && motionOn() && pointer.inside && pointer.type === 'mouse';
    for (const m of els) {
      if (on) {
        const r = m.el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = pointer.x - cx, dy = pointer.y - cy; const near = Math.abs(dx) < r.width / 2 + 56 && Math.abs(dy) < r.height / 2 + 56;
        m.tx = near ? Math.max(-12, Math.min(12, dx * 0.26)) : 0; m.ty = near ? Math.max(-9, Math.min(9, dy * 0.3)) : 0;
      } else { m.tx = 0; m.ty = 0; }
      const k = 1 - Math.exp(-14 * dt); m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k;
      if (Math.abs(m.x - m.tx) > 0.02 || Math.abs(m.y - m.ty) > 0.02 || m.x !== 0) { m.el.style.setProperty('--mx', `${m.x.toFixed(2)}px`); m.el.style.setProperty('--my', `${m.y.toFixed(2)}px`); }
    }
  });
}

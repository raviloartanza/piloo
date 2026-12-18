// Stripe Wipe (round 13; the PO's working name, not in TOOLKIT.md yet): the hover and focus highlight of the three Contacts rows (round 15: every button, the outlined one in the hero included,
// has the pixel grid fill instead, pixfill.js). The white fill is built from 12 thin vertical strips side by side. Each strip rises from the bottom to full height in about 0.18 s on a smooth ease, the
// strips starting one after another from the left, so the whole wipe takes about 0.3 s; on leave they sink back the same way, left to right, just as fast. Every strip is its own tween
// from wherever it is to where it is going, so a wipe can be reversed in the middle, in both directions, with no jump.
// The text turns dark exactly as the strips pass it: each strip holds a dark copy of the element's content (aria-hidden, inert) that is revealed with it. A strip is a fixed window
// (overflow hidden) holding a "wiper" that slides up from below; the dark copy inside is slid the opposite way by the same amount, so it never moves against the page and is never scaled,
// squashed or blurred. Everything that moves is a translate. Strip edges meet with a two-device-pixel overlap, so no hairline shows between them once the wipe is full, wherever the element sits on the screen.
// The strips are built the first time an element is hovered or focused. A button keeps its Magnetic Button drift: the strips are inside it and its label copy uses the same drift variables.
// Motion off or reduced motion: no tween, the strips are full or empty at once. Touch: no hover, so no wipe; keyboard focus (:focus-visible) wipes like hover.
import { $$, motionOn, root } from './util.js';
import { gsap } from './engine.js';

const N = 12, DUR = 0.18, STAG = 0.011;                 // strips, seconds for one strip, seconds between neighbours: the last strip starts at 0.12 s and ends at 0.30 s
const EASE = 'power2.out';

export function initWipe() {
  const all = [...$$('.crows a')];       // round 15: every button has the pixel grid fill instead (pixfill.js)
  const dpr = () => window.devicePixelRatio || 1;

  function make(el) {
    const isRow = el.matches('.crows a');
    const st = { el, hover: false, focus: false, on: false, built: false, wp: null, strips: [], ro: null };
    const render = (s) => { s.w.style.transform = `translateY(${s.o.v}%)`; s.c.style.transform = `translateY(${-s.o.v}%)`; };

    function build() {
      const wp = document.createElement('span'); wp.className = 'wp'; wp.setAttribute('aria-hidden', 'true'); wp.inert = true;
      el.append(wp);
      const R = wp.getBoundingClientRect().width, d = dpr();
      const copy = isRow ? () => { const c = el.cloneNode(true); c.removeAttribute('href'); c.removeAttribute('data-cursor'); c.removeAttribute('target'); c.removeAttribute('rel'); c.removeAttribute('class'); c.querySelectorAll('.wp').forEach((x) => x.remove()); return c; }
        : () => { const c = $$('.btn-in', el)[0].cloneNode(true); return c; };
      st.strips = [];
      for (let i = 0; i < N; i++) {
        const x0 = Math.round(i * R / N * d) / d, x1 = Math.round((i + 1) * R / N * d) / d;
        const s = document.createElement('span'); s.className = 'wp-s'; s.style.left = `${x0}px`; s.style.width = `${x1 - x0 + (i < N - 1 ? 2 / d : 0)}px`;       // each strip runs two device pixels under its right neighbour (one is not enough for a transformed host, measured): the host sits on fractional pixels (layout, drift, scroll), and two touching anti-aliased edges would leave a hairline
        const w = document.createElement('span'); w.className = 'wp-w';
        const f = document.createElement('span'); f.className = 'wp-f';
        const c = document.createElement('span'); c.className = 'wp-c'; c.style.left = `${-x0}px`; c.style.width = `${R}px`; c.append(copy());
        w.append(f, c); s.append(w); wp.append(s);
        const o = { v: 100 }; const strip = { o, w, c, s }; render(strip); st.strips.push(strip);
      }
      st.wp = wp; st.built = true;
      if (!st.ro) { st.ro = new ResizeObserver(() => { if (st.built && Math.abs(el.getBoundingClientRect().width - (st.R || 0)) > 0.5) rebuild(); }); st.ro.observe(el); }
      st.R = R;
    }
    function rebuild() { st.strips.forEach((s) => gsap.killTweensOf(s.o)); if (st.wp) st.wp.remove(); st.built = false; st.strips = []; st.wp = null; if (st.on) { build(); st.strips.forEach((s) => { s.o.v = 0; render(s); }); st.wp.style.visibility = 'visible'; } }

    // send every strip toward full (on) or empty (off): each starts after the one on its left, from wherever it is now
    function go(on) {
      if (st.on === on) return; st.on = on;
      if (!st.built) { if (!on) { el.classList.remove('wp-on'); return; } build(); void el.offsetWidth; }     // the copies exist in their resting state before the row and the copies move together
      el.classList.toggle('wp-on', on);
      if (isRow) st.strips.forEach((s) => s.c.firstElementChild.classList.toggle('wp-on', on));
      const to = on ? 0 : 100, still = !motionOn();
      st.wp.style.visibility = 'visible';
      st.strips.forEach((s, i) => {
        gsap.killTweensOf(s.o);
        if (still) { s.o.v = to; render(s); return; }
        const dist = Math.abs(s.o.v - to) / 100;
        if (dist < 0.001) return;
        gsap.to(s.o, { v: to, duration: DUR * (0.45 + 0.55 * dist), delay: i * STAG, ease: EASE, onUpdate: render, onUpdateParams: [s], onComplete: () => { if (!st.on && st.strips.every((q) => q.o.v >= 99.9)) st.wp.style.visibility = 'hidden'; } });
      });
      if (still && !on) st.wp.style.visibility = 'hidden';
    }
    st.go = go;

    // the entrance of the page element is still building it (a button's frame, a row's slide): the wipe waits for it
    const ready = () => { if (!root.classList.contains('arm') || !motionOn()) return true; const host = el.closest('#top, #deck-wrap'); return !host || host.classList.contains('en-on'); };
    const sync = () => { if (ready() || (!st.hover && !st.focus)) go(st.hover || st.focus); };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; st.hover = true; sync(); });
    el.addEventListener('pointerleave', () => { st.hover = false; sync(); });
    el.addEventListener('pointercancel', () => { st.hover = false; sync(); });
    el.addEventListener('focusin', () => { try { st.focus = el.matches(':focus-visible'); } catch (e) { st.focus = false; } sync(); });
    el.addEventListener('focusout', () => { st.focus = false; sync(); });
    el.classList.add('wp-ready');
    return st;
  }

  const items = all.map(make);
  // a Motion switch turned off in the middle of a wipe settles it at once
  root.addEventListener('piloo:motion', () => { if (!motionOn()) items.forEach((st) => { if (st.built) st.strips.forEach((s) => { gsap.killTweensOf(s.o); s.o.v = st.on ? 0 : 100; s.w.style.transform = `translateY(${s.o.v}%)`; s.c.style.transform = `translateY(${-s.o.v}%)`; }); }); });
  return items;
}

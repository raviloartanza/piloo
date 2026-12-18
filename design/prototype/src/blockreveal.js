// Block Reveal: the entrance of the Projects and Contacts headings, played when the top of the section head reaches 88% of the viewport, and again each time it comes back (once the head
// has been wholly out of view it returns to its hidden start state: `resetState`).
// In about 0.8 s a solid block in the page's red grows across the heading from its left edge (power2.inOut), covers it, and retracts off to the right the same way; the heading is
// shown behind it as it goes. The block is a scaleX (transform only), no clip. The section number counts up in the red badge beside it at the same time. Built on GSAP (one timeline per
// head); heads play by themselves and may overlap with anything else (engine.js, onView).
// The heading is plain text in the HTML at its final size and place; with Motion off or reduced motion nothing hides and nothing plays. No hover effect.
import { $, $$ } from './util.js';
import { gsap, played, onView, settle, shown, track, hold as stepHold } from './engine.js';

const GROW = 0.36, GO = 0.46;                    // seconds: the block grows over the heading, then retracts
const hold = new URLSearchParams(location.search).has('rv') ? Math.min(1, Math.max(0, +new URLSearchParams(location.search).get('rv') || 0)) : null;       // prototype checks only: ?rv=0.5 holds each reveal half way                      // seconds: the block grows over the heading, then retracts
const pad = (n) => String(n).padStart(2, '0');
const heads = () => $$('.rv[data-rv]');
const parts = (h) => ({ num: $('.sec-num', h), n: $('.rv-num', h), title: $('.sec-title', h), bar: $('.rv-bar', h) });

// the final state, at once: used with Motion off, under reduced motion, and when a moment is skipped or cut short
const release = (h) => { h.__running = false; if (h.__tl) { h.__tl.kill(); h.__tl = null; } if (h.__res) { const r = h.__res; h.__res = null; r(); } };
export function finalState(h) {
  const p = parts(h); release(h);
  gsap.killTweensOf([p.num, p.title, p.n]);
  [p.num, p.title].forEach((e) => gsap.set(e, { clearProps: 'all' }));
  gsap.killTweensOf(p.bar); gsap.set(p.bar, { clearProps: 'transform,transformOrigin' });
  if (p.n) p.n.textContent = p.n.dataset.n;
  h.classList.add('rv-on'); h.classList.remove('rv-run');
  played.add('rv-' + h.dataset.rv);
}

// the start state, at once: the heading's parts hidden again (CSS), a running reveal killed so it cannot finish later
export function resetState(h) {
  const p = parts(h); release(h);
  gsap.killTweensOf([p.num, p.title, p.n, p.bar]);
  [p.num, p.title].forEach((e) => gsap.set(e, { clearProps: 'all' }));
  gsap.set(p.bar, { clearProps: 'transform,transformOrigin' });
  if (p.n) p.n.textContent = p.n.dataset.n;
  h.classList.remove('rv-on', 'rv-run');
  played.delete('rv-' + h.dataset.rv);
}

function intro(h, ctx) {
  const p = parts(h), total = +p.n.dataset.n;
  return new Promise((resolve) => ctx.add(() => {
    h.__res = resolve;
    // the head hides its parts (CSS) until now; take them over by inline style so the timeline owns every one
    gsap.set([p.num, p.title], { opacity: 0 });
    p.n.textContent = pad(0);
    h.classList.add('rv-on', 'rv-run');
    gsap.set(p.bar, { scaleX: 0, transformOrigin: '0% 50%' });
    const cnt = { v: 0 };
    const tl = gsap.timeline({ onComplete: () => { finalState(h); resolve(); } });
    // 1. the block grows from the left edge over the whole heading
    tl.to(p.bar, { scaleX: 1, duration: GROW, ease: 'power2.inOut' }, 0);
    // 2. covered: the heading is put behind it, and the block retracts off to the right
    tl.set(p.title, { opacity: 1 }, GROW)
      .set(p.bar, { transformOrigin: '100% 50%' }, GROW)
      .to(p.bar, { scaleX: 0, duration: GO, ease: 'power2.inOut' }, GROW);
    // 3. the number counts up in its badge, alongside
    tl.set(p.num, { opacity: 1 }, 0.06)
      .from(p.num, { y: 9, duration: 0.5, ease: 'power3.out' }, 0.06)
      .to(cnt, { v: total, duration: 0.5, ease: 'power2.out', snap: { v: 1 }, onUpdate: () => { p.n.textContent = pad(cnt.v); } }, 0.06);
    h.__tl = tl; stepHold('rv-' + h.dataset.rv, tl);
    if (hold != null) tl.pause().progress(hold);
  }));
}

export function setupReveal({ anim, ctx }) {
  const hs = heads();
  hs.forEach((h) => { const n = $('.rv-num', h); if (n && !n.dataset.n) n.dataset.n = n.textContent; });
  if (!anim) { hs.forEach(finalState); return () => {}; }
  const items = hs.map((h) => {
    const key = 'rv-' + h.dataset.rv;
    return { el: h, get state() { return h.__running ? 'run' : h.classList.contains('rv-on') ? 'final' : 'start'; }, final: () => finalState(h), reset: () => resetState(h),
      play: () => { h.__running = true; track(key, intro(h, ctx)).then(() => { h.__running = false; }); } };
  });
  settle(items);
  onView(ctx, items);
  return () => { hs.forEach((h) => { if (h.__running) { h.__running = false; finalState(h); } }); };
}
export const revealState = () => heads().map((h) => ({ k: h.dataset.rv, on: h.classList.contains('rv-on'), played: played.has('rv-' + h.dataset.rv), running: !!h.__running }));

// Header: the clock (the PO's own time, Asia/Jakarta, whatever the visitor's zone), the FX (Motion) switch and the active-item highlight of the nav. The header itself is the Dynamic Island (island.js).
// The clock's `roll(p)` (p from 0 to 1) shows four random digits that lock, left to right, on the real time; the live update leaves the digits alone while `clock.rolling` is set.
import { $, $$, root, mqRM, emit, motionOn } from './util.js';
import { gsap } from './engine.js';

const pad = (n) => String(n).padStart(2, '0');
// Jakarta is UTC+7 all year (no daylight saving): the PO's local time as [hours, minutes]
const JAK = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const wib = () => { const p = JAK.formatToParts(new Date()); const v = (t) => +p.find((x) => x.type === t).value; return [v('hour') % 24, v('minute')]; };

export const clock = {
  rolling: false, upd() {},
  roll(p) {
    const el = $('#clock'); if (!el) return;
    const [H, M] = wib(), real = [Math.floor(H / 10), H % 10, Math.floor(M / 10), M % 10];
    const tick = Math.floor(p * 10), at = [0.42, 0.6, 0.78, 0.96];
    const dig = real.map((v, k) => (p >= at[k] ? v : (Math.imul(tick + 3, 2654435761) >>> (k * 5 + 3)) % 10));
    $('.h', el).textContent = `${dig[0]}${dig[1]}`; $('.m', el).textContent = `${dig[2]}${dig[3]}`;
  },
};

export function initClock() {
  const el = $('#clock'); if (!el) return;
  el.innerHTML = '<span class="h"></span><span class="c">:</span><span class="m"></span><span class="z"> WIB</span>';
  const h = $('.h', el), m = $('.m', el);
  const upd = () => {
    const [H, M] = wib();
    if (!clock.rolling) { h.textContent = pad(H); m.textContent = pad(M); }
    el.dateTime = `${pad(H)}:${pad(M)}`;
  };
  upd(); clock.upd = upd; setInterval(upd, 1000);
}

// Round 13, round 15, round 16: the switch is role="switch" with aria-checked and aria-label "FX animations" (it contains the visible text FX, WCAG 2.5.3): the short label FX and a pixel switch
// (style.css), title "Animations on/off". Same behaviour and persistence as before (localStorage "piloo-motion"; a system reduced-motion request keeps it off and disables it).
export function initMotionToggle(onMotion) {
  const bm = $('#motion');
  const SYS = 'Animations are off, set by your system. Cannot be turned on here.';
  const TIP = 'Animations on/off';
  const paintMotion = () => {
    const sys = mqRM.matches; const onNow = root.dataset.motion === 'on' && !sys;
    bm.setAttribute('aria-checked', String(onNow)); bm.setAttribute('aria-disabled', String(sys));
    bm.title = sys ? SYS : TIP;
  };
  bm.addEventListener('click', () => {
    if (mqRM.matches) return;
    const next = root.dataset.motion === 'on' ? 'off' : 'on';
    root.dataset.motion = next; try { localStorage.setItem('piloo-motion', next); } catch (e) { /* private mode */ }
    paintMotion(); emit('piloo:motion', { on: next === 'on' }); onMotion && onMotion(next === 'on');
  });
  mqRM.addEventListener('change', () => { if (mqRM.matches) root.dataset.motion = 'off'; paintMotion(); emit('piloo:motion', { on: false }); onMotion && onMotion(false); });
  paintMotion();
}

// Round 15, round 16, round 17: the active item of the nav sits on ONE solid red block (`.nav-hl`, made here), moved with translateX and scaleX only. THE BLOCK covers an item fully, the number and the
// label, and is laid from the REAL RENDERED BOXES of the page as this browser lays them out (`getBoundingClientRect` of the number's span and of the label's span; the label's box has a trailing
// letter-spacing, which is taken off), never from guessed glyph metrics or values cached before the fonts loaded: a symmetric room (PAD_X) to the left and to the right of the text, and a block 23 px high
// centred on the capitals (BLOCK_H). The two sides' small side bearings are the font's own, read from the browser's text metrics (measureText), so the room round the ink is
// equal too (to within a pixel). Every edge is snapped to a DEVICE pixel (the page's own devicePixelRatio, so 1, 1.25, 1.5, 2 and the browser's zoom all land on whole pixels).
// IT IS MEASURED AGAIN whenever something it depends on changes: `document.fonts.ready` and every later font load, the size of the nav, of an item, of a number or of a label (ResizeObserver), the
// window's size (resize, which a zoom also fires) and the device pixel ratio (a change of display scaling or of zoom). Text Scramble on hover only replaces the characters of a label with others of
// the same width (a monospace face): a label that is scrambling keeps the width measured when it was last at rest, so the block cannot move or change size while it plays.
// WHAT WAS WRONG (round 16 geometry, found by reading it against the browser's real boxes; the narrow block on a Windows laptop could not be reproduced in Chromium on Linux at a device pixel ratio of 1, 1.25 and 1.5
// or at zoom 90% and 110%, so the fix removes every assumption instead): the block's width was built from guesses that hold only where the page's text is laid out exactly as assumed: the right edge was
// the label's left + (characters - 1) x (box width / characters) + the last glyph's ink from a canvas drawing eight times larger, i.e. a uniform pitch extrapolated from a Range and glyph outlines cached by
// font name (rasterised at another size, by another text path, possibly before the font had arrived); where a platform lays the text out differently (hinted whole-pixel advances, DirectWrite), the
// block ends short by whole letters while the text keeps its real width. It also took the characters from what a label shows (during a scramble: random glyphs) and was never measured again after a
// scramble, a font swap or a change of scaling. The block was also a 1 px box scaled by the width; it is now BASE (1000) css px wide, so the scale is a plain ratio at every display scaling (a precaution:
// a 1 px layout box is snapped to whole device pixels by some compositors).
// DIRECTION: every animation reads with the scroll. The first activation grows the block from the item's left edge to the right (expo out, 0.45 s). Between two items it slides: its leading edge
// first (expo out), its trailing edge following (power3 out, 0.09 s later), about 0.45 s in all. When no section is active (back at the top of the page) the block disappears to the LEFT, the reverse
// of the grow: its right edge sweeps left, to its left edge, until nothing remains (power3 in-out, 0.4 s). The text turns dark exactly where the block is (a dark copy of the nav in a layer clipped to the block's rectangle, see
// THE DARK COPY below); the nav's own text is always painted plain. Hover keeps Text Scramble. Motion off or reduced motion: the block is where it belongs at once, no tween.
// `set(link)` takes the active link or null; `room()` reports the room the settled block leaves round each item (prototype checks).
const PAD_X = 10, BLOCK_H = 23, BASE = 1000;
export function initNavBlock() {
  const nav = $('.nav'); if (!nav) return { set() {} };
  const head = nav.closest('.isl-stage') || nav, links = $$('a', nav), hl = document.createElement('i'); hl.className = 'nav-hl'; hl.setAttribute('aria-hidden', 'true'); hl.style.width = `${BASE}px`; head.prepend(hl);       // the block lives in the island's stage (island.js): a box that keeps its place while the island grows and shrinks round it
  const parts = links.flatMap((a) => $$('.n, .lab', a));                                    // a number and a label per item
  // THE DARK COPY. The text under the block must turn dark, and the nav's own text must never depend on a trick to be seen. So the nav is painted once, plain, in its own colours, and a second,
  // aria-hidden copy of it in the dark colour lies over it in a layer of its own (`.nav-ov`: a Red fill, and a clip-path that is exactly the block's rectangle). The layer can only ADD dark text on
  // the block; whatever it does or fails to do, the real text outside the block is there. (An earlier build turned the real text transparent and painted both colours through a gradient clipped to
  // the glyphs; a browser that did not paint that clip left the item outside the block empty: "02 CONTACTS" vanishing while the block sat on "01 PROJECTS".)
  const ov = document.createElement('div'); ov.className = 'nav-ov'; ov.setAttribute('aria-hidden', 'true'); ov.inert = true;
  const cl = nav.cloneNode(true); cl.removeAttribute('id'); $$('[id]', cl).forEach((e) => e.removeAttribute('id'));
  const cla = $$('a', cl); cla.forEach((a) => { a.removeAttribute('href'); a.removeAttribute('aria-current'); a.removeAttribute('data-cursor'); a.tabIndex = -1; });
  const clParts = cla.flatMap((a) => $$('.n, .lab', a));
  ov.append(cl); head.append(ov);
  // the copy follows what the real text shows (Text Scramble changes a label letter by letter) and which link has the keyboard focus (its ring is drawn again in the layer, above the block)
  const mirror = () => parts.forEach((e, i) => { if (clParts[i].innerHTML !== e.innerHTML) clParts[i].innerHTML = e.innerHTML; });
  mirror();
  if (typeof MutationObserver !== 'undefined') { const mo = new MutationObserver(mirror); parts.forEach((e) => mo.observe(e, { childList: true, characterData: true, subtree: true })); }
  const focusMirror = () => links.forEach((a, i) => cla[i].classList.toggle('fv', a.matches(':focus-visible')));
  nav.addEventListener('focusin', focusMirror); nav.addEventListener('focusout', () => requestAnimationFrame(focusMirror));
  const st = { l: 0, r: 0 }; let active = null, vt = 0, vh = 0;
  const dpr = () => window.devicePixelRatio || 1;
  const snap = (v) => Math.round(v * dpr()) / dpr();                                         // to a whole device pixel
  // a zero-size inline box on the baseline of each number: its top is the text's own baseline, as the browser laid it out (no font metrics guessed)
  links.forEach((a) => { const i = document.createElement('i'); i.className = 'nav-bl'; i.setAttribute('aria-hidden', 'true'); $('.n', a).append(i); a.__bl = i; });
  // the browser's own text metrics of a glyph in an element's font: the room between the glyph's origin and its ink on the left, and between its ink and its advance on the right, and the cap height
  const mc = document.createElement('canvas').getContext('2d');
  const metric = (el, c, k = 1) => {                  // k: measure at k times the size (the outline without the small size's rounding), then scale back
    const cs = getComputedStyle(el); mc.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * k}px ${cs.fontFamily}`; if ('letterSpacing' in mc) mc.letterSpacing = '0px';
    const m = mc.measureText(c); return { lsb: -m.actualBoundingBoxLeft / k, rsb: (m.width - m.actualBoundingBoxRight) / k, asc: m.actualBoundingBoxAscent / k };
  };
  const txtOf = (el) => (el.classList.contains('lab') ? ($('.scr-out', el) || el) : el);
  const shown = (el, t = el.textContent) => (getComputedStyle(el).textTransform === 'uppercase' ? t.toUpperCase() : t);
  const rest = new Map();            // a label's width as last measured while it was at rest (not scrambling)
  const scrambling = () => links.some((a) => { const l = $('.lab', a); return l.__scr && l.__scr.running; });
  // an item's real boxes, in viewport coordinates: the number's left edge and the label's right edge (without the letter-spacing that follows its last character), and the bearings on those two sides
  function boxes(a) {
    const nEl = $('.n', a), lEl = $('.lab', a), n = nEl.getBoundingClientRect(), l = lEl.getBoundingClientRect(), cs = getComputedStyle(lEl), ls = parseFloat(cs.letterSpacing) || 0;
    if (!(lEl.__scr && lEl.__scr.running) || !rest.has(lEl)) rest.set(lEl, l.width);
    const w = rest.get(lEl), nt = shown(nEl), lt = shown(lEl, lEl.__scr ? lEl.__scr.text : lEl.textContent);
    const f = metric(nEl, nt[0], 8), e = metric(lEl, lt[lt.length - 1], 8);
    const clampB = (v) => Math.max(0, Math.min(2.5, v || 0));
    return { left: n.left, right: l.left + w - ls, lsb: clampB(f.lsb), rsb: clampB(e.rsb), cap: metric(nEl, 'H', 8).asc };
  }
  // the block for one item, in the header's coordinates: [left, right]; and the one vertical placement (top, height) all items share. The block's edges are whole device pixels.
  function place(a) {
    const nr = nav.getBoundingClientRect(), hr = head.getBoundingClientRect(), b = boxes(a);
    const base = a.__bl.getBoundingClientRect().top - a.getBoundingClientRect().top;                // the baseline relative to the link's own top (so an entrance's translateY does not matter)
    // the block's width is the boxes' span + the room each side; its centre is half way between the boxes' centre and the ink's centre (so the room is equal to the box's edges and to the glyphs' edges
    // to within a pixel, whatever the side bearings); then whole device pixels for both edges, of the nearby widths the one whose centre falls nearest to where it belongs (equal room on both sides)
    const d = dpr(), cx = (b.left + b.right) / 2, W0 = (b.right - b.left + 2 * PAD_X) * d;
    let nW = 0, nL = 0, best = 1e9;
    for (let c = Math.round(W0) - 2; c <= Math.round(W0) + 2; c++) { const l = Math.round(cx * d - c / 2), sc = Math.abs(2 * cx * d - 2 * l - c) + 0.12 * Math.abs(c - W0); if (sc < best) { best = sc; nW = c; nL = l; } }
    const L = nL / d, R = (nL + nW) / d;
    // the block is 23 css px high (BLOCK_H), its centre on the capitals' centre (so the room above and below the capitals is the same), its edges on whole device pixels
    const baseY = snap(nr.top + a.offsetTop + base), hd = Math.round(BLOCK_H * d), td = Math.round((baseY - b.cap / 2) * d - hd / 2);
    vh = hd / d; vt = td / d - hr.top;
    return [L - hr.left, R - hr.left];
  }
  const render = () => {
    const w = st.r - st.l, on = w > 0.4, v = on ? 'visible' : 'hidden';
    if (hl.style.visibility !== v) { hl.style.visibility = v; ov.style.visibility = v; }
    hl.style.transform = `translateX(${st.l}px) scaleX(${Math.max(0, w) / BASE})`;
    // the dark copy shows through the block's rectangle, in the stage's own coordinates (the right and bottom edges are taken from the layer's own size, so a stage that has changed size is never stale)
    if (on) ov.style.clipPath = `inset(${vt}px calc(100% - ${st.r}px) calc(100% - ${vt + vh}px) ${st.l}px)`;
  };
  const to = (l, r, o) => {
    gsap.killTweensOf(st);
    if (!motionOn() || (st.l === l && st.r === r)) { st.l = l; st.r = r; hl.classList.remove('is-run'); render(); return; }
    hl.classList.add('is-run');
    const lead = (k, v, ease, d, delay) => gsap.to(st, { [k]: v, duration: d, delay, ease, onUpdate: render });
    const done = () => { hl.classList.remove('is-run'); render(); };
    if (o.grow) { st.l = l; st.r = l; render(); lead('r', r, 'expo.out', 0.45, 0).eventCallback('onComplete', done); }
    else if (r >= st.r || l >= st.l) {                            // moving right: the right edge leads
      lead('r', r, 'expo.out', 0.32, 0); lead('l', l, 'power3.out', 0.36, 0.09).eventCallback('onComplete', done);
    } else { lead('l', l, 'expo.out', 0.32, 0); lead('r', r, 'power3.out', 0.36, 0.09).eventCallback('onComplete', done); }
  };
  // the nav is centred with a translate of -50%, which leaves the text's baseline on a fraction of a pixel, which the browser rounds its own way: the nav is moved by the fraction, so the baseline is on a whole device pixel
  const snapNav = () => {
    nav.style.setProperty('--ny', '0px');
    const r = nav.getBoundingClientRect(), a = links[0], base = r.top + a.offsetTop + (a.__bl.getBoundingClientRect().top - a.getBoundingClientRect().top);
    nav.style.setProperty('--ny', `${(snap(base) - base).toFixed(3)}px`); cl.style.setProperty('--ny', nav.style.getPropertyValue('--ny'));
  };
  const lay = (a) => { snapNav(); const [l, r] = place(a); hl.style.top = `${vt}px`; hl.style.height = `${vh}px`; return [l, r]; };
  function set(a) {
    if (a === active) return;
    const prev = active; active = a || null;
    links.forEach((x) => { x.classList.toggle('on', x === active); if (x === active) x.setAttribute('aria-current', 'location'); else x.removeAttribute('aria-current'); });
    if (!active) {                                                // no section in view: the block disappears to the left, the right edge sweeping back to the left edge
      gsap.killTweensOf(st);
      if (!motionOn()) { st.r = st.l; render(); return; }
      hl.classList.add('is-run'); gsap.to(st, { r: st.l, duration: 0.4, ease: 'power3.inOut', onUpdate: render, onComplete: () => { hl.classList.remove('is-run'); render(); } }); return;
    }
    const [l, r] = lay(active);
    if (!prev || st.r - st.l < 0.4) to(l, r, { grow: true }); else to(l, r, {});
  }
  // measured again: the signature is what the geometry depends on (every number's and label's width, the device pixel ratio and the window), so a resize observation that changes nothing does nothing
  const sig = () => `${links.map((a) => ['.n', '.lab'].map((q) => $(q, a).getBoundingClientRect().width.toFixed(2)).join(',')).join('|')}@${dpr()}x${innerWidth}`;
  let lastSig = '';
  const sync = () => { gsap.killTweensOf(st); rest.clear(); lastSig = sig(); if (active) { const [l, r] = lay(active); st.l = l; st.r = r; } else { lay(links[0]); st.r = st.l; } render(); };
  const resync = () => { if (!scrambling()) sync(); };
  addEventListener('resize', resync);
  document.fonts.ready.then(resync);                           // a font that has just loaded changes every measure
  if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', resync);
  if (typeof ResizeObserver !== 'undefined') {
    let raf = 0; const ro = new ResizeObserver(() => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (!scrambling() && sig() !== lastSig) sync(); }); });
    [nav, head, ...links, ...parts].forEach((e) => ro.observe(e));
  }
  // a change of display scaling or of the browser's zoom changes the device pixel ratio: a media query on the current ratio reports it, and is armed again for the new one
  let mq = null;
  const onDpr = () => { watchDpr(); resync(); };
  const watchDpr = () => { if (mq) mq.removeEventListener('change', onDpr); mq = matchMedia(`(resolution: ${dpr()}dppx)`); mq.addEventListener('change', onDpr); };
  watchDpr();
  root.addEventListener('piloo:motion', () => { if (!motionOn()) sync(); });
  // prototype checks: for each item, the room in page pixels from the text's real boxes (box) and from the ink (ink) to the block laid for it
  const room = () => links.map((a) => {
    const [l, r] = lay(a), hr = head.getBoundingClientRect(), nr = nav.getBoundingClientRect(), b = boxes(a);
    return { item: a.textContent.trim(), boxLeft: +(b.left - (hr.left + l)).toFixed(2), boxRight: +((hr.left + r) - b.right).toFixed(2), left: +(b.left + b.lsb - (hr.left + l)).toFixed(2), right: +((hr.left + r) - (b.right - b.rsb)).toFixed(2), blockTop: hr.top + vt, blockH: vh, cap: b.cap, dpr: dpr() };
  });
  return { set, sync, room };
}

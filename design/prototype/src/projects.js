// Projects: Ring Carousel 3D. A native scroller with snap is still the source of the position: a mouse drags it with momentum, touch and
// trackpad swipe natively, the arrow keys and Tab move it too. The slots sit in a sticky scene and FORM (below) puts each at its place in 3D for its distance from the
// front slot, so the front one rests flat, full size and crisp, and the rest curve away dimmed (never blurred). A counter shows the position. Tilt Card on the front slot.
// Slot 1 is the filled card (Piloo itself), the other nine are empty states drawn in living ASCII numbers (slots.js). A filled card is the empty slot's frame with its header filled in (the app's name and its version) and the preview (the field, `.pv`, easy to swap) under it.
// It is one real link: a press on the front card opens the app's URL in a new tab; a press on a side card only brings it to the front; a drag or a swipe never opens it.
import { $, $$, clamp, ticker, motionOn, on, mqRM, emit } from './util.js';
import { initSlotArt, RATE, PERF as ART_PERF } from './slots.js';
import { attachTilt } from './tilt.js';
import { initPreview } from './preview.js';
import { S } from './strings.js';

const SLOTS = 10;
const pad = (n) => String(n).padStart(2, '0');

// brightness by distance k from the front, in slots: the flat carousel's 0.46 at the first neighbour, then a little more; a dark veil over the card, never a blur
const dimOf = (k) => (k <= 1 ? 0.46 * k : 0.46 + 0.28 * (1 - Math.exp(-(k - 1) * 1.1)));
const DEG = 180 / Math.PI, r1 = (v) => Math.round(v * 10) / 10;

// ---- the form: Ring Carousel 3D, the whole ring seen from the front with a level camera. The ten slots stand on one circle of radius R card widths around a vertical axis,
// the nearest point of the ring is the front slot, flat at z = 0. The near half faces the viewer and the far half is seen small between the near cards (every slot is drawn).
// The far half is turned half a turn about its own axis (rotateY(180deg)) so that it reads the right way round, not mirrored. d is the signed distance from the front in slots and the ring
// loops (the scroller keeps three turns and re-centres at rest). 360 / 10 = 36 degrees per slot; one slot of scroll = the distance the front slot's centre would travel on the circle.
const PRM = { R: 2.0, ZB: 0.35, FLIP: 1, D0: 0.4, D1: 0.34 };
const dimRing = (k) => (k <= 1 ? PRM.D0 * k : PRM.D0 + (PRM.D1 - PRM.D0) * (1 - Math.exp(-(k - 1) * 1.1)));
const FORM = {
  PRM, loop: true, enterN: 10, enterCap: 5,
  step: (cw) => Math.round((PRM.R * cw * 2 * Math.PI) / SLOTS),
  place(d, cw) {
    const k = Math.abs(d), a = (d * 360) / SLOTS, R = Math.round(PRM.R * cw), back = Math.abs(a) > 90;
    const t1 = Math.min(k, 1), pop = Math.round(PRM.ZB * cw * t1 * t1 * (3 - 2 * t1));         // the ring sits ZB card widths behind the screen plane, and the front slot comes forward out of it onto the plane
    const t = d === 0 ? 'none' : `translateZ(${-R - pop}px) rotateY(${a.toFixed(3)}deg) translateZ(${R}px)${back && PRM.FLIP ? ' rotateY(180deg)' : ''}`;
    return { t, dim: dimRing(k), z: 100 + Math.round(Math.cos((a * Math.PI) / 180) * 60), far: false, back };
  },
};


const DEBUG = new URLSearchParams(location.search).has('debug');
const APP = { name: 'Piloo', version: 'v1.0.0', url: 'https://piloo.site', host: 'piloo.site' };          // the one filled card: the project it shows (the card's header shows its name and host; the version is only for the island's live activity)

function buildCards(track) {
  const frag = document.createDocumentFragment();
  for (let i = 1; i <= SLOTS; i++) {
    const li = document.createElement('li'); li.className = 'slot'; li.dataset.i = String(i - 1);
    li.setAttribute('role', 'group'); li.setAttribute('aria-roledescription', 'slide');
    if (i === 1) {
      // the filled card: one link. Its header strip is the empty slot's own (the slot number, the title, the rule, the mark at the right): "01 PILOO" stands where "01 EMPTY SLOT" stands,
      // and the project's host, as the link's label, where the dashes stand. The preview fills the body under it.
      li.innerHTML = `
      <a class="card live" id="card-1" href="${APP.url}" target="_blank" rel="noopener noreferrer" draggable="false" data-cursor="Go" aria-label="${APP.name}, opens ${APP.host} in a new tab">
        <span class="bar"><span class="no">${pad(i)}</span><span class="ttl"><span class="p-name">${APP.name}</span></span><span class="fill"></span><span class="tag p-host">${APP.host}</span></span>
        <span class="slotfield pv" data-preview></span>
        <span class="glare"></span>
      </a>`;
    } else {
      li.innerHTML = `
      <div class="card empty" data-n="${pad(i)}">
        <div class="bar"><span class="no">${pad(i)}</span><span>Empty slot</span><span class="fill"></span><span class="tag">--</span></div>
        <div class="slotfield"><canvas aria-hidden="true" data-n="${pad(i)}"></canvas></div>
        <span class="glare"></span>
      </div>`;
    }
    frag.append(li);
  }
  track.append(frag);
}

export function initProjects() {
  const stage = $('#stage'), reel = $('#reel'), track = $('#track');
  buildCards(track);
  const slots = $$('.slot', track); const n = slots.length;
  const cur = $('#car-cur'), bar = $('#lv-bar');
  bar.innerHTML = Array.from({ length: n }, () => '<i></i>').join('');
  const ticks = $$('i', bar);
  const arts = initSlotArt($$('canvas[data-n]', track));
  const artOf = []; arts.forEach((a) => { artOf[+a.cv.closest('.slot').dataset.i] = a; });

  // ---- the scroller stays the source of truth (scrollLeft / step is the position, as in the flat carousel), but the slots no longer live in its flow:
  // a sticky scene holds them in one place and update() puts each one where FORM says. `reel` is as wide as the scroll distance, with one snap marker per rest position.
  const total = FORM.loop ? 3 * n : n, base = FORM.loop ? n : 0;       // a looping form keeps three turns of markers and re-centres at rest
  const marks = Array.from({ length: total }, () => { const m = document.createElement('span'); m.className = 'snap'; m.setAttribute('aria-hidden', 'true'); reel.append(m); return m; });

  // Tilt Card on the front slot only: every card starts switched off (manual) and update() switches on the one that rests at the front.
  const tilts = [];
  $$('.card', track).forEach((c) => { tilts[+c.closest('.slot').dataset.i] = attachTilt(c, { max: 6, manual: true }); });

  // ---- geometry
  let step = 1, cw = 1, gap = 0, flat = false;
  const mod = (a, m) => ((a % m) + m) % m;
  const wrapD = (d) => d - n * Math.round(d / n);                      // a signed distance on a ring of n slots, in [-n/2, n/2]
  const measure = () => {
    flat = !motionOn();
    const keep = step > 1 ? stage.scrollLeft / step : base;           // the position in slots survives a change of step
    cw = slots[0].offsetWidth; gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.style.setProperty('--x0', `${Math.round((stage.clientWidth - cw) / 2)}px`);              // the front slot's left edge on a whole pixel
    const s = flat ? Math.round(cw + gap) : FORM.step(cw);            // flat (Motion off or reduced motion): the plain row, one card plus the gap per slot
    const w = stage.clientWidth + (total - 1) * s;
    if (s !== step || reel.style.width !== `${w}px`) {
      step = s; reel.style.width = `${w}px`;
      marks.forEach((m, k) => { m.style.left = `${k * step}px`; });
      stage.scrollLeft = keep * step;
    }
  };
  const posNow = () => stage.scrollLeft / step;
  const idxNow = () => (FORM.loop ? mod(Math.round(posNow()), n) : clamp(Math.round(posNow()), 0, n - 1));
  // `goal` is where a keyboard glide is heading, so a held or repeated arrow key keeps stepping from the goal and not from wherever the glide has got to
  let goal = null;
  const goAbs = (t, smooth = true) => { measure(); goal = clamp(t, 0, total - 1); stage.scrollTo({ left: goal * step, behavior: smooth && motionOn() ? 'smooth' : 'auto' }); };
  const goTo = (i, smooth = true) => { measure(); const r = goal !== null ? goal : Math.round(posNow()); goAbs(FORM.loop ? r + wrapD(i - mod(r, n)) : i, smooth); };
  const go = (delta) => { measure(); goAbs((goal !== null ? goal : Math.round(posNow())) + delta); };

  const flatPlace = (d) => ({ t: d === 0 ? 'none' : `translateX(${Math.round(d * step)}px)`, dim: 0.46 * Math.min(Math.abs(d), 1), z: 100 - Math.round(Math.abs(d) * 10), far: Math.abs(d) > 2 });
  let lastPos = NaN, lastFlat = null, tiltAt = -1, frontIdx = -1, pv = null;
  const live = $('#card-1');

  const PERF = { n: 0, ms: 0, max: 0 };                                // prototype checks only (?debug): the time update() takes
  function update(force) {
    if (!DEBUG) { updateNow(force); return; }
    const t0 = performance.now(); updateNow(force); const dt = performance.now() - t0; PERF.n++; PERF.ms += dt; PERF.max = Math.max(PERF.max, dt);
  }
  function updateNow(force) {
    const pos = posNow();
    if (!force && pos === lastPos && flat === lastFlat) return;
    lastPos = pos; lastFlat = flat;
    const p = FORM.loop ? pos - base : pos;
    slots.forEach((s, i) => {
      let d = i - p; if (FORM.loop) d = wrapD(d);
      if (Math.abs(d) < 0.002) d = 0;                                   // at rest the front slot has no transform at all: crisp text on whole pixels
      const g = flat ? flatPlace(d) : FORM.place(d, cw);
      s._d = d;
      if (s._t !== g.t) { s.style.transform = g.t; s._t = g.t; }
      s.style.setProperty('--dim', g.dim.toFixed(3));
      s.style.zIndex = g.z;
      if (s._far !== g.far) { s._far = g.far; s.classList.toggle('far', g.far); }
      if (s._back !== !!g.back) { s._back = !!g.back; s.classList.toggle('back', s._back); }
      // the Orb's label: the front card that is the link opens the app (Go); any other card only comes to the front when pressed (Press); the front empty slot has nothing to press
      const lab = Math.abs(d) < 0.5 ? (s.firstElementChild === live ? 'Go' : '') : 'Press';
      if (s._lab !== lab) { s._lab = lab; const c = s.firstElementChild; if (lab) c.dataset.cursor = lab; else delete c.dataset.cursor; }          // the far half of a ring that shows both halves: it takes no pointer
      // every card that is drawn animates (the living digits, the preview) while the section is on screen, the front one, the ones at the side and the ones seen between them, a drag included;
      // only a card the ring hides (far) stands still. Each art and the preview also stop on their own when their card is off screen, the tab is hidden, or Motion is off.
      if (artOf[i]) artOf[i].front = d === 0;
      if (s._hold !== g.far) { s._hold = g.far; if (artOf[i]) artOf[i].hold = g.far; if (s.firstElementChild === live && pv) pv.hold(g.far); }
    });
    const idx = idxNow();
    cur.textContent = pad(idx + 1);
    // the island's live activity: the front project changed and it is the filled one (island.js listens)
    if (idx !== frontIdx) { const first = frontIdx < 0; frontIdx = idx; if (!first && live && idx === 0) emit('piloo:front', { name: APP.name, version: APP.version }); }
    ticks.forEach((tk, i) => { tk.classList.toggle('on', i < idx); tk.classList.toggle('cur', i === idx); });
    const rest = Math.abs(pos - Math.round(pos)) < 0.03 ? idx : -1;                       // the slot the row has come to rest on, -1 while it moves
    const want = !flat ? rest : -1;
    if (want !== tiltAt) { if (tiltAt >= 0 && tilts[tiltAt]) tilts[tiltAt].release(); if (want >= 0 && tilts[want]) tilts[want].enable(); tiltAt = want; }
  }
  slots.forEach((s, i) => s.setAttribute('aria-label', `${i + 1} ${S.car.slide} ${n}`));

  // a looping form re-centres once it rests: a jump of one whole turn that looks like nothing
  let rcT = 0, touching = false, drag = null, glide = null, justDragged = false;
  const recenter = () => {
    if (!FORM.loop || drag || glide || touching) return;
    if (Math.abs(posNow() - Math.round(posNow())) > 0.02) { rcT = setTimeout(recenter, 140); return; }       // only on a rest position: never in the middle of a glide
    const r = Math.round(posNow()); const sh = r < n ? n : r >= 2 * n ? -n : 0;
    if (sh) { stage.scrollLeft += sh * step; update(true); }
  };
  let raf = 0;
  stage.addEventListener('scroll', () => {
    if (goal !== null && Math.abs(posNow() - goal) < 0.01) goal = null;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
    if (FORM.loop) { clearTimeout(rcT); rcT = setTimeout(recenter, 140); }
  }, { passive: true });
  stage.addEventListener('touchstart', () => { touching = true; goal = null; }, { passive: true });
  stage.addEventListener('wheel', () => { goal = null; }, { passive: true });
  stage.addEventListener('touchend', () => { touching = false; }, { passive: true });
  stage.addEventListener('touchcancel', () => { touching = false; }, { passive: true });

  // the arrow keys step slot by slot (the row has no prev/next buttons); Home and End jump to the first and the last
  stage.addEventListener('keydown', (e) => {
    if (e.target !== stage) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); } else if (e.key === 'End') { e.preventDefault(); goTo(n - 1); }
  });
  if (live) live.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); stage.focus({ preventScroll: true }); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); stage.focus({ preventScroll: true }); }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); stage.focus({ preventScroll: true }); } else if (e.key === 'End') { e.preventDefault(); goTo(n - 1); stage.focus({ preventScroll: true }); }
  });
  // a press on a card that is not at the front only brings it to the front (a side card's link is not followed); the front card's link opens as any link does.
  // Whether the card was at the front is read when the press begins: pressing a link focuses it, and focus already brings its slot to the front before the click arrives
  let pressSide = false;
  track.addEventListener('pointerdown', (e) => { const s = e.target.closest('.slot'); pressSide = !!s && +s.dataset.i !== idxNow(); }, true);
  track.addEventListener('click', (e) => {
    const s = e.target.closest('.slot'); const side = pressSide; pressSide = false;
    if (!s || !side || e.detail === 0) return;                      // detail 0: a click the keyboard made (Enter on a focused link): the focused card is at the front already
    e.preventDefault(); goTo(+s.dataset.i);
  });
  track.addEventListener('focusin', (e) => { const s = e.target.closest('.slot'); if (s) goTo(+s.dataset.i, false); });

  // ---- mouse drag with momentum: a critically damped spring carries the release to the nearest slot (touch and trackpad scroll natively)
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    glide = null; goal = null; measure();
    drag = { id: e.pointerId, x0: e.clientX, left0: stage.scrollLeft, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 };
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved) { if (Math.abs(dx) < 6) return; drag.moved = true; stage.setPointerCapture(e.pointerId); stage.classList.add('dragging'); }
    stage.scrollLeft = drag.left0 - dx; update();
    const now = performance.now(), dt = Math.max(1, now - drag.lastT);
    drag.v = drag.v * 0.7 + ((e.clientX - drag.lastX) / dt * 1000) * 0.3; drag.lastX = e.clientX; drag.lastT = now;
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null;
    if (!d.moved) return;
    justDragged = true; setTimeout(() => { justDragged = false; }, 0);
    try { stage.releasePointerCapture(e.pointerId); } catch (er) { /* not captured */ }
    const v = -d.v; const proj = stage.scrollLeft + v * 0.22; const target = clamp(Math.round(proj / step), 0, total - 1) * step;
    glide = { x: stage.scrollLeft, v, target };
    if (!motionOn()) { stage.scrollLeft = target; glide = null; stage.classList.remove('dragging'); update(); if (FORM.loop) { clearTimeout(rcT); rcT = setTimeout(recenter, 140); } }   // reduced motion: it jumps
  };
  stage.addEventListener('pointerup', release); stage.addEventListener('pointercancel', release);
  stage.addEventListener('click', (e) => { if (justDragged) { e.stopPropagation(); e.preventDefault(); } }, true);
  ticker.add((dt) => {
    if (!glide) return;
    const k = 190, c = 2 * Math.sqrt(k);
    // two sub-steps keep the integration stable at low frame rates
    for (let i = 0; i < 2; i++) { const h = dt / 2; glide.v += (-k * (glide.x - glide.target) - c * glide.v) * h; glide.x += glide.v * h; }
    stage.scrollLeft = glide.x; update();
    if (Math.abs(glide.x - glide.target) < 0.4 && Math.abs(glide.v) < 6) { stage.scrollLeft = glide.target; glide = null; stage.classList.remove('dragging'); update(); if (FORM.loop) { clearTimeout(rcT); rcT = setTimeout(recenter, 140); } }
  });

  const relayout = () => { measure(); update(true); };
  // the reference's states by URL: slot `slot` (0 based) at the front, or the row held `frac` of the way from it to the next slot, as if a drag were frozen there
  const pose = (slot, frac = 0) => {
    measure(); const r = Math.round(posNow()); const abs = FORM.loop ? r + wrapD(slot - mod(r, n)) : slot;
    if (frac) { stage.style.scrollSnapType = 'none'; stage.classList.add('dragging'); }
    stage.scrollLeft = (abs + frac) * step; update(true);
  };
  addEventListener('resize', relayout);
  on('piloo:motion', relayout); mqRM.addEventListener('change', relayout);
  document.fonts.ready.then(relayout);
  measure(); stage.scrollLeft = base * step; update(true);
  $$('.card.empty', track).forEach((c) => c.setAttribute('aria-label', `${S.car.slot} ${c.dataset.n}, ${S.car.empty}`));
  if (DEBUG) window.__p3d = { FORM, relayout, update, measure, PERF, ART_PERF, RATE, arts, slots };          // prototype checks only
  if (live) { pv = initPreview($('.pv', live)); if (slots[0]._far) pv.hold(true); }
  return {
    relayout, goTo, pose, arts, enterN: FORM.enterN || 5, enterCap: FORM.enterCap || 99, get step() { return step; }, get pos() { return posNow(); },
    // the slots that are on show, the front one first: the entrance plays on these
    order() { return slots.map((s, i) => i).filter((i) => !slots[i]._far).sort((a, b) => Math.abs(slots[a]._d) - Math.abs(slots[b]._d)); },
  };
}

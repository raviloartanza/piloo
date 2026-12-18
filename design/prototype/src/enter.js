// Entrances: the one system that brings every element of the page in as it comes into view, and again each time it comes back (they REPLAY). Built on GSAP, and it plays through
// the same Motion switch (gsap.matchMedia) as the headings' Block Reveal.
//   - the hero (one unit, started 0.2 s after the rift has fully opened, together with the island's droplet; the whole of it settles in about 1.1 s): the name's letters rise one by one
//     out of a mask and the red shadow slides in behind them; the tagline is dealt by lines, the speech bubble pops in above the name and starts typing, each button builds (frame,
//     fill, label, shadow); the cat hops in and has landed within the first second (the cat's hop is once per visit, the rest replays); the first divider prints. The header is the Dynamic
//     Island (island.js), which has its own entrance and is not part of this file.
//   - a section's body (Projects: the slot frames draw, the cards slide in, the digits type on, the counter counts; Contacts: the panel's frame draws, then the statement, lead, button
//     and the three rows), the ASCII dividers, which print left to right, and the footer.
// Every motion eases smoothly (power3 or expo out for an arrival), moves only transform and opacity wherever a browser can do that (the few exceptions are a CSS variable that
// paints a small area: a button's shadow, the name's red shadow, the footer's fill), and is a sub-pixel transform: the pixel voice stays in the shapes, the fonts
// and the colours. A frame draws clockwise as four thin strips (a scaleX or scaleY each); a rule is a scaled ::before or ::after.
// Nothing is a clip-path sweep and nothing is a steps() ease. will-change is set when a unit starts and cleared when it ends.
// Replay (engine.js, onView): a unit plays when the top of its host reaches 88% of the viewport (or its bottom reaches 12%, scrolling up) and only from its hidden start state; once it
// is wholly out of view it returns to that state (`reset`), so it plays again when it comes back. A jump past a host, or a fast scroll, shows its final state at once with no animation.
// A unit is a host (the element that carries its hidden start state in CSS), the things it animates, `final` (show everything as it is meant to rest) and `reset` (the start state). `final`
// runs when the entrance ends, when a jump skips it, when Motion is switched off (in the middle of it too), when a keyboard focus lands inside, and if a script error would otherwise
// leave something hidden. Both kill the unit's running timeline, so an entrance cut short never finishes later and shows a unit that has been put away.
import { $, $$, root } from './util.js';
import { gsap, SplitText, played, onView, settle, shown, track, finals, ScrollTrigger, hold } from './engine.js';

const PROPS = 'transform,translate,opacity,visibility,willChange,clipPath,top,--r,--a,--g,--f,--s,--sh,--hb,--fb,--bgf,--cf';
const pad = (n) => String(n).padStart(2, '0');
const flat = (...a) => a.flat(3).filter(Boolean);
const OUT = 'power3.out';

// a unit's final state and its start state, and the promise it resolves. `back` undoes what `extra` (the final's own work) and the build left behind, for a return to the start state.
function unit(name, hosts, targets, extra, back) {
  const u = { name, tl: null, splits: [], resolve: null, state: 'start' };
  // will-change goes on everything that moves except the hero name and its letters (#hero-name, .ci): text promoted to a layer is rasterised at another sub-pixel offset than the same text on the page, so
  // taking the layer away when the entrance ends moved the glyph edges by a fraction of a pixel (measured, round 17); unpromoted, the name looks at the end exactly as it does for good
  const flatName = (e) => e.id === 'hero-name' || (e.classList && e.classList.contains('ci'));
  const stop = () => {
    if (u.tl) { u.tl.kill(); u.tl = null; }
    u.splits.splice(0).forEach((s) => s.revert());
    const t = flat(targets());
    gsap.killTweensOf(t); gsap.set(t, { clearProps: PROPS });
    if (u.resolve) { const r = u.resolve; u.resolve = null; r(); }
  };
  u.begin = () => { u.state = 'run'; flat(hosts()).forEach((h) => { h.classList.remove('en-on'); h.classList.add('en-run'); }); gsap.set(flat(targets()).filter((e) => !flatName(e)), { willChange: 'transform, opacity' }); };
  u.final = () => {
    stop(); extra && extra();
    flat(hosts()).forEach((h) => { h.classList.add('en-on'); h.classList.remove('en-run'); });
    played.add('en-' + name); u.state = 'final';
  };
  u.reset = () => {
    stop(); back && back();
    flat(hosts()).forEach((h) => { h.classList.remove('en-on', 'en-run'); });
    u.state = 'start';
  };
  finals.add(u.final);
  return u;
}
// build a unit's timeline inside the matchMedia context. `gate` (the hero only): a promise the timeline waits for. It is built, paused, as soon as it is asked for, and set going the
// moment the gate opens, so the work of building it (splitting the text, laying out the letters) is done inside the beat and the first frame of the entrance is not late.
const play = (u, ctx, build, gate) => u.state !== 'start' ? Promise.resolve() : track(u.name, new Promise((resolve) => ctx.add(() => {
  u.resolve = resolve;
  const tl = gsap.timeline({ paused: !!gate, onComplete: () => u.final() });
  u.tl = tl; build(tl); u.begin();
  const held = hold(u.name, tl);
  if (gate && !held) gate.then(() => { if (u.tl === tl) tl.play(0); });
})));

// a frame draws clockwise as four thin strips laid over its border (real elements, so each is a tiny layer): the top from the left, the right from the top, the bottom from the right,
// the left from the bottom, each a scaleX or scaleY a little after the one before. Once it is whole the strips fade (the caller brings the real border in). Returns when it is whole.
function drawFrame(tl, host, at, dur = 0.5) {
  const side = [['t', 'scaleX'], ['r', 'scaleY'], ['b', 'scaleX'], ['l', 'scaleY']].map(([k, prop], i) => {
    const e = document.createElement('i'); e.className = 'fs fs-' + k; e.setAttribute('aria-hidden', 'true'); host.append(e);
    tl.fromTo(e, { [prop]: 0 }, { [prop]: 1, duration: dur, ease: OUT }, at + i * 0.11);
    return e;
  });
  const whole = at + 3 * 0.11 + dur;
  tl.to(side, { opacity: 0, duration: 0.35, ease: 'power1.out' }, whole);
  return whole;
}
// a rule that draws across (a pseudo-element scaled by --r)
const rule = (tl, el, at, dur = 0.7) => tl.fromTo(el, { '--r': 0 }, { '--r': 1, duration: dur, ease: OUT }, at);
// a button builds: the frame opens from a thin line (--g, a scaleY), the fill wipes in from the left (--f, a scaleX), the label slides in, the press shadow drops in (--s); k speeds it up
function btnIn(tl, b, at, k = 1) {
  const lab = $('.btn-in', b);
  tl.set(b, { '--a': 1 }, at)
    .fromTo(b, { '--g': 0 }, { '--g': 1, duration: 0.5 * k, ease: OUT }, at)
    .fromTo(b, { '--f': 0 }, { '--f': 1, duration: 0.5 * k, ease: OUT }, at + 0.1 * k)
    .fromTo(lab, { x: -10, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5 * k, ease: OUT }, at + 0.2 * k)
    .fromTo(b, { '--s': 0 }, { '--s': 1, duration: 0.4 * k, ease: 'power2.out' }, at + 0.34 * k);
}
// text dealt by lines out of a mask (Split Reveal by lines)
function linesIn(tl, u, el, at, each = 0.07, dur = 0.7) {
  const sp = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', maskClass: 'split-mask' });
  u.splits.push(sp);
  gsap.set(el, { opacity: 1 });
  tl.fromTo(sp.lines, { yPercent: 115 }, { yPercent: 0, duration: dur, ease: OUT, stagger: each }, at);
}
// an ASCII divider prints left to right: the skyline is drawn column by column inside its own canvas (dividers.js, rev), its front edge a few columns soft, because a clip on a
// canvas is expensive for a GPU to composite
function printDiv(tl, it, at, dur = 0.9) {
  const o = { k: 0 };
  it.rev = 0; it.paint(); gsap.set(it.cv, { opacity: 1 });
  tl.to(o, { k: 1, duration: dur, ease: 'power2.out', onUpdate: () => { it.rev = o.k; it.paint(); } }, at);
}

export function setupEnter({ anim, ctx, bg, proj, divs: dvs, gate, roles }) {
  // ================= the hero =================
  const hero = $('#top'), name = $('#hero-name'), tagline = $('.tagline'), rbub = $('#rbub'), pop = $('.rb-pop', rbub), btns = $$('.cta .btn');
  const heroDiv = $('#top .ascii-div'), heroCv = $('canvas', heroDiv);
  const dvOf = (host) => dvs.find((d) => d.cv.parentElement === host), dvDone = (it) => { it.rev = 1; it.dirty = true; if (it.w) it.paint(); }, dvZero = (it) => { it.rev = 0; it.dirty = true; if (it.w) it.paint(); };
  const heroIt = dvOf(heroDiv);
  const nameText = name.textContent;
  // the cat's hop-in is once per visit: the first time the hero plays. A replay leaves the cat where it is, and it is not part of the hero's reset.
  let catHops = !played.has('en-cat');
  // The cat's own state is a plain object (`bg.cat.fx`) that the hop tweens. A Motion change reverts every timeline of the matchMedia context (engine.js), and a revert puts that object back to
  // the hop's start (not drawn, 72 px up), even when the hop ended long ago. So the hero's final state and its reset put the cat whole again whenever it is not, not only on the first play.
  const catWhole = () => { const f = bg.cat.fx; if (Math.abs(f.show - 1) > 1e-3 || Math.abs(f.dy) > 1e-3 || Math.abs(f.sx - 1) > 1e-3 || Math.abs(f.sy - 1) > 1e-3 || !f.landed) bg.cat.now(); };
  const catDone = () => { if (catHops) { catHops = false; played.add('en-cat'); } catWhole(); };
  const hu = unit('hero', () => [hero, heroDiv],
    () => [name, tagline, pop, btns, $$('.btn-in', hero), heroCv, $$('.ci', name)],
    () => {
      dvDone(heroIt); roles.begin();
      // Round 17: the name's letters STAY the split letters (each in its own box) when the entrance ends; only their mask is dropped. Putting the plain text back (round 16) let the browser kern the
      // letter pairs again (the two o of "Piloo" slid 5 px to the left, the word got narrower) because a run of text is shaped as a whole and separate boxes are not: nothing may move once the content has appeared
      name.classList.add('is-set');
      catDone();
    },
    () => { dvZero(heroIt); name.classList.remove('is-set'); catDone(); });
  const runHero = (g) => play(hu, ctx, (tl) => {
    // The name, the tagline, the roles, the buttons, the cat and the divider overlap, so the whole of it is readable and clickable about 1.1 s after it starts.
    // ---- the name: its letters rise one by one out of a mask, then the red shadow slides in behind them
    name.dataset.split = '1'; name.setAttribute('aria-label', nameText);
    name.innerHTML = [...nameText].map((c) => `<span class="cw" aria-hidden="true"><span class="ci">${c}</span></span>`).join('');
    const letters = $$('.ci', name);
    roles.layout();                                       // the bubble's tail finds the gap between the two o in the letters as they are laid out now (and will rest)
    gsap.set(name, { opacity: 1 });
    const L0 = 0.04, EA = 0.055;
    tl.fromTo(letters, { yPercent: 135 }, { yPercent: 0, duration: 0.7, ease: 'expo.out', stagger: EA }, L0)
      .fromTo(name, { '--sh': 0 }, { '--sh': 1, duration: 0.5, ease: 'power2.out' }, L0 + EA * (letters.length - 1) + 0.18);
    // ---- the tagline
    linesIn(tl, hu, tagline, 0.22, 0.07, 0.7);
    // ---- the speech bubble (round 13): it pops in once the letters of the name have landed, then the first position is typed (roles.js)
    roles.prepare(); gsap.set(rbub, { opacity: 1 });
    tl.fromTo(pop, { opacity: 0, scale: 0.7, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'back.out(1.6)' }, 0.64)
      .call(() => roles.begin(), null, 1.0);
    // ---- the buttons
    btns.forEach((b, k) => btnIn(tl, b, 0.44 + k * 0.1, 0.82));
    // ---- the cat hops in from just above its place, squashes on landing, rebounds and settles into sit; its behaviours begin once it has landed. It touches down at 0.6 s, has settled by
    // 0.85 s and may start its behaviours from 1.0 s
    const fx = bg.cat.fx, C = 0.4, hop = -Math.round(bg.cat.vox * 9);
    if (catHops) tl.call(() => { fx.show = 0; fx.dy = hop; fx.sx = fx.sy = 1; fx.landed = false; bg.snapPose('hopA'); }, null, 0)
      .to(fx, { show: 1, duration: 0.14, ease: 'power1.out' }, C)
      .to(fx, { dy: 0, duration: 0.2, ease: 'power2.in' }, C)
      .call(() => bg.setPose('down', 0.1), null, C + 0.15)
      .to(fx, { sx: 1.17, sy: 0.74, duration: 0.07, ease: 'power2.out' }, C + 0.2)
      .to(fx, { sx: 0.97, sy: 1.05, duration: 0.12, ease: 'power2.out' }, C + 0.27)
      .call(() => bg.setPose('sit', 0.42), null, C + 0.27)
      .to(fx, { sx: 1, sy: 1, duration: 0.16, ease: 'power2.inOut' }, C + 0.39)
      .call(() => { fx.landed = true; }, null, C + 0.6);
    // ---- the first divider prints
    printDiv(tl, heroIt, 0.45, 0.7);
  }, g);

  // ================= a section's body: Projects =================
  const projects = $('#projects'), car = $('#car'), track_ = $('#track');
  const counter = $('.counter'), cur = $('#car-cur'), tot = $('#car-tot'), ticks = $$('#lv-bar i');
  const slotCards = () => $$('.slot', track_).map((s, i) => ({ s, i, c: $('.card', s) }));
  const totText = tot.textContent, totN = +totText || 10;
  // the counter's two figures are held at their final width while they count, so nothing beside them moves
  const unlock = () => [cur, tot].forEach((e) => { e.style.display = ''; e.style.width = ''; });
  const pu = unit('projects', () => projects, () => [counter, ticks, slotCards().map((o) => [o.c, $('.bar', o.c), $('.slotfield', o.c)].filter(Boolean))], () => {
    proj.arts.forEach((a) => { a.rev = 1; });
    slotCards().forEach((o) => { o.c.classList.remove('fr-done'); $$('.fs', o.c).forEach((e) => e.remove()); });
    tot.textContent = totText; unlock(); counter.removeAttribute('aria-live'); counter.setAttribute('aria-live', 'polite'); proj.relayout();
  }, () => {
    proj.arts.forEach((a) => { a.rev = 0; });
    slotCards().forEach((o) => { o.c.classList.remove('fr-done'); $$('.fs', o.c).forEach((e) => e.remove()); });
    tot.textContent = totText; unlock(); counter.setAttribute('aria-live', 'polite');
  });
  const runProjects = () => play(pu, ctx, (tl) => {
    counter.setAttribute('aria-live', 'off');
    [cur, tot].forEach((e) => { const w = e.getBoundingClientRect().width; e.style.display = 'inline-block'; e.style.width = w + 'px'; });
    // the cards on show, the front one first (the others have nothing to show yet and simply rest)
    const all = slotCards();
    const seen = proj.order().slice(0, proj.enterN).map((i) => all[i]).filter((o) => { const r = o.s.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth; });
    seen.forEach((o, k) => {
      const at = Math.min(k, proj.enterCap) * 0.1, art = proj.arts[o.i], bar = $('.bar', o.c), field = $('.slotfield', o.c);
      if (art) art.rev = 0;
      const whole = drawFrame(tl, o.c, at, 0.5);
      tl.fromTo(o.c, { translate: '90px 0px' }, { translate: '0px 0px', duration: 0.9, ease: OUT }, at);
      if (bar) tl.fromTo(bar, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, at + 0.15);          // the filled card has no bar: its label sits on the preview
      tl.fromTo(field, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' }, at + 0.3)
        // the frame is whole: the real border (dashed on an empty slot) fades in as the four strips fade out
        .call(() => o.c.classList.add('fr-done'), null, whole);
      if (art) tl.to(art, { rev: 1, duration: 0.9, ease: 'power1.inOut' }, at + 0.35);
    });
    // the counter: the position and the total count up, the level bar's ticks come on one by one
    const t0 = 0.05, shown = +cur.textContent || 1, c = { v: 0 };          // round 15: the counter sits under the heading, so it begins with the cards, not after them
    tl.fromTo(counter, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, t0)
      .to(c, { v: 1, duration: 0.7, ease: 'power2.out', onUpdate: () => { cur.textContent = pad(Math.round(c.v * shown)); tot.textContent = pad(Math.round(c.v * totN)); } }, t0)
      .fromTo(ticks, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out', stagger: 0.04 }, t0 + 0.1);
  });

  // ================= Contacts' panel =================
  const deckWrap = $('#deck-wrap'), deck = $('#deck'), state = $('.deck-state'), lead = $('.deck-lead'), cta = $('.deck-main .btn'), rowsBox = $('.crows'), rows = $$('.crows li'), links = $$('.crows a');
  const stateHTML = state.innerHTML;
  const du = unit('contacts', () => deckWrap, () => [deckWrap, deck, $('#deck-dither'), state, lead, cta, $('.btn-in', cta), rowsBox, rows, links, $$('.mki', state)], () => {
    if (state.dataset.split) { state.innerHTML = stateHTML; delete state.dataset.split; }
    $$('.fs', deckWrap).forEach((e) => e.remove());
  }, () => {
    if (state.dataset.split) { state.innerHTML = stateHTML; delete state.dataset.split; }
    $$('.fs', deckWrap).forEach((e) => e.remove());
  });
  const runContacts = () => play(du, ctx, (tl) => {
    drawFrame(tl, deckWrap, 0, 0.6);
    tl.fromTo(deck, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0.1)
      .fromTo($('#deck-dither'), { opacity: 0 }, { opacity: 0.8, duration: 0.7, ease: 'power2.out' }, 0.3);
    // the statement: its two lines are dealt out of a mask
    state.dataset.split = '1';
    $$('span', state).forEach((sp) => { const mk = document.createElement('span'); mk.className = 'mk'; sp.before(mk); mk.append(sp); sp.classList.add('mki'); });
    gsap.set(state, { opacity: 1 }); gsap.set($$('.deck-state span.mki'), { opacity: 1 });
    tl.fromTo($$('.mki', state), { yPercent: 140 }, { yPercent: 0, duration: 0.7, ease: OUT, stagger: 0.09 }, 0.3);
    linesIn(tl, du, lead, 0.46, 0.07, 0.7);
    btnIn(tl, cta, 0.74);
    tl.fromTo(rowsBox, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.35)
      .fromTo(links, { x: 56, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: OUT, stagger: 0.1 }, 0.5);
    rows.slice(1).forEach((li, k) => rule(tl, li, 0.55 + k * 0.1, 0.6));
  });

  // ================= the footer =================
  const foot = $('.site-foot'), fnote = $('.foot-note'), ftext = $('.fn-t'), fbrand = $$('.foot-mark, .foot-name'), fcols = $$('.fc');
  const fu = unit('foot', () => foot, () => [foot, fnote, ftext, fbrand, fcols]);
  const runFoot = () => play(fu, ctx, (tl) => {
    rule(tl, foot, 0, 0.8);
    tl.fromTo(foot, { '--fb': 0 }, { '--fb': 1, duration: 0.6, ease: 'power2.out' }, 0);
    tl.fromTo(fbrand, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: OUT, stagger: 0.07 }, 0.15)
      .fromTo(fcols, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: OUT, stagger: 0.08 }, 0.25);
    rule(tl, fnote, 0.45, 0.6);
    tl.fromTo(ftext, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: OUT }, 0.55);
  });

  // ================= the dividers between sections =================
  const divs = $$('.ascii-div').filter((d) => d !== heroDiv);
  const dus = divs.map((d, k) => {
    const it = dvOf(d), cv = it.cv;
    const u = unit('div-' + (k + 2), () => d, () => cv, () => dvDone(it), () => dvZero(it));
    u.run = () => play(u, ctx, (tl) => printDiv(tl, it, 0, 0.9));
    u.host = d;
    return u;
  });

  const all = [hu, pu, du, fu, ...dus];
  if (new URLSearchParams(location.search).has('debug')) window.__en = { hu, pu, du, fu, dus };       // prototype checks only
  const focusers = [[hero, hu], [projects, pu], [deckWrap, du], [foot, fu]];
  if (!anim) { all.forEach((u) => u.final()); return () => {}; }

  // ---- when each plays: the hero when the opening is over (the first time) and every unit when the top of its host reaches 88% of the viewport (one batch, so units that arrive together
  // play together), and again each time it comes back (engine.js, onView). A unit that is a unit of the page already, when this runs again after the FX switch was off, keeps its final
  // state if it is in view and returns to its start state if it is out of it.
  const views = [[hu, runHero, hero], [pu, runProjects, car, [$('.car-foot'), car]], [du, runContacts, deckWrap], [fu, runFoot, foot], ...dus.map((u) => [u, u.run, u.host])]
    .map(([u, run, el, els]) => ({ el, els, get state() { return u.state; }, final: () => u.final(), reset: () => u.reset(), play: () => run() }));
  if (played.has('en-hero')) settle(views);
  else {
    // the opening: the hero's entrance is the page's first move (it waits for the gate), the rest wait for their view; what a reload has scrolled past shows its final state
    views.forEach((v) => { if (v.el !== hero && shown(v)) v.final(); });
    if (shown(views[0])) runHero(gate); else { hu.final(); hu.reset(); }
  }
  onView(ctx, views);

  // a keyboard focus inside a host that has not played shows it at once (a hidden element cannot be focused, and a focused one must not wait)
  const offs = focusers.map(([el, u]) => { const f = () => { if (u.state !== 'final') u.final(); }; el.addEventListener('focusin', f); return () => el.removeEventListener('focusin', f); });
  return () => { offs.forEach((o) => o()); all.forEach((u) => { if (u.tl) u.final(); }); };
}

// The Dynamic Island (round 18): the header as one floating box at the top centre, pixel-stepped, that changes shape.
//   laptop (1024 px and wider, fine pointer): the MINI island at rest (the logo at 16 px, the section in view with a digit roll, the clock in Jakarta time, a scroll-progress line on its bottom edge);
//     hover (after 100 ms of intent) or keyboard focus opens it into the FULL header (logo and wordmark, the navigation with the Sliding Highlight, the clock, the FX switch); it shuts 300 ms after the
//     pointer or the focus has left. A LIVE ACTIVITY (the front project changed, a project link opened, FX switched) reshapes it for 1.6 s, then it returns to mini.
//   tablet and phone (below 1024 px, or a coarse pointer): always full, sized to fit with 44 px targets; a live activity extends it downward by one slim line, then retracts.
// THE MORPH. The island's size is not a tween: three scalars live on springs (E: the entrance, F: mini to full, L: live) and the width, the height, the position of the contents and every opacity are
// functions of them, so a reversal in the middle of a morph continues from where it is, with its velocity (a click-and-leave of the pointer, a hover during a live activity). The width and the height have
// springs of their own (the height is a little bouncier); the contents come and go in windows of F and L, so they stagger by themselves, in reverse on the way back. Text is never scaled; the width and the height
// are whole even pixels. Motion off or reduced motion: no spring, an ease of about 0.12 s, and a live activity shows its text in the mini island's own size.
// THE ENTRANCE. After the loader's rift (main.js), a white droplet falls from the top edge (isl-drop.js), lands where the island will be and squares up into its seed cell; the island takes over there,
// white, and swells out of the seed into the mini island on the entrance spring while its fill turns Black.
import { $, $$, root, mqFine, motionOn, ticker, clamp, lerp, pointer } from './util.js';
import { gsap, finals } from './engine.js';
import { scramble, prep, setScrText } from './scramble.js';
import { createField } from './isl-field.js';
import { createDrop } from './isl-drop.js';

const SEED = 18, HM = 44, HF = 56, HL = 48, WF = 640, HT = 56, EXT = 28, TOP = 12, TOP_T = 8;
const LIVE_MS = 1600, HOVER_IN = 100, HOVER_OUT = 300;
const SP = { W: [270, 24], H: [330, 22], E: [200, 19] };        // spring stiffness and damping: the width's damping ratio is 0.73 (3% overshoot), the height's 0.6, the entrance's 0.67
const SECT = [{ n: '00', t: 'Home' }, { n: '01', t: 'Projects' }, { n: '02', t: 'Contacts' }];
let dprv = window.devicePixelRatio || 1;
const even = (v) => (2 * Math.round((v * dprv) / 2)) / dprv;                      // whole device pixels, an even number of them, so the island stays centred on a pixel
const sm = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const spring = (k, c) => ({ x: 0, v: 0, t: 0, k, c });
function stepSpring(s, dt) { const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (-s.k * (s.x - s.t) - s.c * s.v) * h; s.x += s.v * h; } }
function stepEase(s, dt) { s.x += (s.t - s.x) * (1 - Math.exp(-dt / 0.03)); s.v = 0; }
const atRest = (s) => Math.abs(s.x - s.t) < 5e-4 && Math.abs(s.v) < 5e-3;

export function initIsland({ navBlock } = {}) {
  const el = $('#site-head');
  const none = { section() {}, enter: () => Promise.resolve(), activity() {}, state: () => ({}) };
  if (!el) return none;
  const brand = $('.brand', el), wm = $('.wm', el), mini = $('#isl-mini'), stage = $('#isl-stage'), clockEl = $('#clock'), tools = $('.tools', el), live = $('#isl-live'), liveTxt = $('#lv-t'), liveIc = $('.lv-ic', el);
  const prog = $('.isl-prog i', el), sr = $('#isl-sr'), mnN = $('#mn-n'), mnT = $('#mn-t'), cvField = $('#isl-field'), cvDrop = $('#isl-drop');
  const mqTouch = matchMedia('(max-width: 1023.98px), (pointer: coarse)');
  const field = createField(cvField), drop = createDrop(cvDrop);
  const S = { E: spring(...SP.E), F: spring(...SP.W), L: spring(...SP.W), Eh: spring(...SP.E), Fh: spring(...SP.H), Lh: spring(...SP.H) };
  let touch = mqTouch.matches, dpr = window.devicePixelRatio || 1, Wm = 258, Wl = 300, Wt = 360, shift = 64;
  let hov = false, foc = false, liveOn = false, entered = false, entering = false, running = false, secIdx = 0, progV = 0, shownProg = -1;
  let hT = 0, hL = 0, fL = 0, lvT = 0, cached = '';
  const dgs = [0, 1].map(() => { const d = document.createElement('span'); d.className = 'dg'; d.innerHTML = '<span>0</span>'; mnN.append(d); return d; });
  prep(mnT);
  const navA = $$('.nav a', el);

  // ---- geometry: the widths that depend on text are measured, never guessed (fonts, scaling)
  function measure() {
    dpr = dprv = window.devicePixelRatio || 1; touch = mqTouch.matches;
    el.style.setProperty('--u', `${Math.round(2 * dpr) / dpr}px`); el.style.setProperty('--sh', `${Math.round(3 * dpr) / dpr}px`);        // the corner steps, the border and the shadow are whole device pixels at every display scaling
    const adv = dgs[0].getBoundingClientRect().width || 8;
    mnT.style.width = `${Math.ceil(8 * adv)}px`;
    if (!touch) {
      const cw = Math.ceil(clockEl.getBoundingClientRect().width), tw = Math.ceil(tools.getBoundingClientRect().width);
      Wm = even(Math.ceil(60 + 10 * adv + 8 + 18 + cw + 16)); shift = tw + 8;
    } else Wt = even(Math.floor(Math.min(root.clientWidth - 16, 640)));
    field.resize(touch ? Wt : WF, touch ? HT + EXT : HF);
    field.setStill(!motionOn()); field.colours();
    field.section(secIdx, true);
    if (touch) { S.F.x = S.F.t = 1; S.Fh.x = S.Fh.t = 1; }
    fit();
  }
  const fit = () => { setLive(liveTxt.textContent, !liveIc.classList.contains('off')); cached = ''; paint(); };

  // ---- the paint: every value is a function of the springs
  const put = (n, o, x, y) => {
    if (o != null) { const r = Math.round(o * 1000) / 1000; if (n._o !== r) { n.style.opacity = r === 1 ? '' : String(r); n._o = r; } }
    const t = x || y ? `translate(${x}px, ${y}px)` : ''; if (n._t !== t) { n.style.transform = t; n._t = t; }
  };
  const pxr = (v) => Math.round(v * dpr) / dpr;
  function paint() {
    const m = motionOn(), E = S.E.x, F = S.F.x, L = S.L.x;
    // the size follows the springs; with Motion off it is an instant swap to the target and only the contents (F, L, E) ease for about 0.12 s
    const Es = m ? S.E.x : S.E.t, Fs = m ? F : S.F.t, Ls = m ? L : S.L.t, Eh = m ? S.Eh.x : S.Eh.t, Fh = m ? S.Fh.x : S.Fh.t, Lh = m ? S.Lh.x : S.Lh.t;
    const wl = m ? Wl : Wm, hl = m ? HL : HM;
    const bw = touch ? Wt : Wm + Fs * (WF - Wm) + Ls * (wl - Wm), bh = touch ? HT + Lh * EXT : HM + Fh * (HF - HM) + Lh * (hl - HM);
    const W = Math.max(SEED, even(lerp(SEED, bw, Es))), H = Math.max(SEED, even(lerp(SEED, bh, Eh))), top = pxr((touch ? TOP_T : TOP) + (bh - H) / 2);
    const key = `${W}|${H}|${top}`;
    if (key !== cached) { cached = key; el.style.width = `${W}px`; el.style.height = `${H}px`; el.style.top = `${top}px`; el.style.setProperty('--hc', `${H - 2 * Math.round(2 * dpr) / dpr}px`); }
    const ce = sm(E, 0.72, 0.97), fw = touch ? 1 : F;
    put(brand, ce, 0, 0);
    put(wm, sm(fw, 0.12, 0.45), pxr(-6 * (1 - sm(fw, 0.12, 0.45))), 0);
    const so = sm(fw, 0.8, 1), to = sm(fw, 0.76, 1);
    if (!touch) {
      put(mini, ce * (1 - sm(F, 0, 0.3)) * (1 - sm(L, 0, 0.35)), 0, pxr(-4 * sm(F, 0, 0.3)));
      put(clockEl, ce * (1 - sm(L, 0, 0.4)), pxr(-sm(F, 0.1, 0.55) * shift), 0);
      put(stage, ce * so, 0, pxr(6 * (1 - so))); put(tools, ce * to, pxr(8 * (1 - to)), 0);
      put(live, ce * sm(L, 0.3, 0.8) * (1 - sm(F, 0, 0.3)), 0, pxr(4 * (1 - sm(L, 0.3, 0.8))));
    } else {
      put(clockEl, ce, 0, 0); put(stage, ce, 0, 0); put(tools, ce, 0, 0); put(live, ce * sm(L, 0.3, 0.8), 0, pxr(3 * (1 - sm(L, 0.3, 0.8))));
    }
    const pe = so > 0.5 ? '' : 'none', pt = to > 0.5 ? '' : 'none';
    if (stage._pe !== pe) { stage.style.pointerEvents = pe; stage._pe = pe; } if (tools._pe !== pt) { tools.style.pointerEvents = pt; tools._pe = pt; }
    const pw = Math.round((progV * (W - 16)) / 4) * 4; if (pw !== shownProg) { shownProg = pw; prog.style.width = `${pw}px`; }
    last.W = W; last.H = H; last.top = top;
  }
  const last = { W: 0, H: 0, top: 0 };

  // ---- the targets
  const full = () => touch || hov || foc;
  function retarget() {
    const f = full() ? 1 : 0, l = liveOn && (touch || !f) ? 1 : 0, e = entered ? 1 : 0;
    S.F.t = S.Fh.t = f; S.L.t = S.Lh.t = l; S.E.t = S.Eh.t = e;
    el.dataset.isl = f ? 'full' : l ? 'live' : 'mini';
    running = true;
  }
  let held = false, entryTl = null;                          // prototype checks only: hold the springs and step them by hand
  function advance(dt) {
    if (!running) return;
    const stepper = motionOn() ? stepSpring : stepEase; let rest = true;
    for (const k in S) { stepper(S[k], dt); if (!atRest(S[k])) rest = false; }
    if (rest) { for (const k in S) { S[k].x = S[k].t; S[k].v = 0; } running = false; }
    paint();
    if (rest && navBlock) navBlock.sync();                // the highlight is laid again once the island holds still
  }
  const perf = { adv: 0, nAdv: 0, fld: 0, nFld: 0, maxAdv: 0 };           // prototype checks only: the island's own script time per frame
  ticker.add((dt) => {
    const t0 = performance.now();
    if (!held) advance(dt);
    const t1 = performance.now(); if (running) { perf.adv += t1 - t0; perf.nAdv++; perf.maxAdv = Math.max(perf.maxAdv, t1 - t0); }
    let p = null;
    if (!touch && mqFine.matches && pointer.inside && pointer.type === 'mouse') {
      const x = pointer.x - root.clientWidth / 2, y = pointer.y - (last.top + last.H / 2);
      if (Math.abs(x) < last.W / 2 + 90 && Math.abs(y) < last.H / 2 + 70) p = { x, y };
    }
    const t2 = performance.now(); const d0 = field.draws; field.tick(dt, { morph: running ? 1 : 0, pointer: p, visible: entered || entering, w: last.W, h: last.H });
    if (field.draws !== d0) { perf.fld += performance.now() - t2; perf.nFld++; }
  });

  // ---- hover intent and focus
  const fine = () => mqFine.matches && !touch;
  el.addEventListener('pointerenter', (e) => {
    if (!fine() || e.pointerType === 'touch') return;
    clearTimeout(hL); hL = 0; if (hov || hT) return;
    hT = setTimeout(() => { hT = 0; hov = true; retarget(); }, HOVER_IN);
  });
  el.addEventListener('pointerleave', () => {
    clearTimeout(hT); hT = 0; if (!hov || hL) return;
    hL = setTimeout(() => { hL = 0; hov = false; retarget(); releasePending(); }, HOVER_OUT);
  });
  el.addEventListener('focusin', (e) => {
    if (!fine() || !e.target.matches(':focus-visible')) return;
    clearTimeout(fL); fL = 0; if (!foc) { foc = true; retarget(); }
  });
  el.addEventListener('focusout', (e) => {
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;
    clearTimeout(fL); fL = setTimeout(() => { fL = 0; foc = false; retarget(); releasePending(); }, HOVER_OUT);
  });

  // ---- live activities
  function setLive(text, icon) {
    liveTxt.textContent = text; liveIc.classList.toggle('off', !icon);
    const tw = Math.ceil(liveTxt.getBoundingClientRect().width); Wl = even(60 + tw + (icon ? 20 : 0) + 18);
  }
  const say = (t) => { sr.textContent = ''; requestAnimationFrame(() => { sr.textContent = t; }); };
  let pending = null;                                       // an activity that arrived while the island was open: it shows once the island has shut (the FX switch is only reachable while it is open)
  function activity(text, { icon = false, keep = false } = {}, queued = false) {
    say(text); if (!queued) field.ripple();
    if (!touch && (hov || foc)) { pending = { text, icon, at: performance.now() }; return; }
    pending = null; setLive(text, icon);
    liveOn = true; clearTimeout(lvT); if (!keep) lvT = setTimeout(() => { liveOn = false; retarget(); }, LIVE_MS); retarget();       // keep: the activity stays up (the reference's state by URL)
  }
  const releasePending = () => { if (pending && !hov && !foc && performance.now() - pending.at < 8000) { const q = pending; pending = null; setTimeout(() => { if (!hov && !foc) activity(q.text, { icon: q.icon }, true); }, 160); } };
  root.addEventListener('piloo:front', (e) => activity(`${e.detail.name} ${e.detail.version}`));
  // the project card's link: a click that really opens it (a side card's press and a drag after a swipe are cancelled before they get here)
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a.card.live'); if (a && !e.defaultPrevented) activity(`Opening ${a.hostname}`, { icon: true }); });
  root.addEventListener('piloo:motion', (e) => {
    field.setStill(!motionOn()); if (entering && !motionOn()) final();
    activity(e.detail && e.detail.on ? 'FX on' : 'FX off');
  });

  // ---- the section in view: the number's digits roll, the name scrambles, the field's tone follows
  function section(id) {
    const i = id === 'projects' ? 1 : id === 'contacts' ? 2 : 0;
    if (i === secIdx) return;
    const prev = secIdx, anim = entered && motionOn(); secIdx = i; field.section(i, !anim);
    const dir = i > prev ? 1 : -1;
    dgs.forEach((cell, k) => {
      const a = SECT[prev].n[k], b = SECT[i].n[k]; if (a === b) return;
      const olds = [...cell.children], nu = document.createElement('span'); nu.textContent = b; cell.append(nu);
      if (!anim) { olds.forEach((o) => o.remove()); return; }
      gsap.fromTo(nu, { y: dir * 16 }, { y: 0, duration: 0.3, ease: 'power3.out' });
      olds.forEach((o) => { gsap.killTweensOf(o); gsap.to(o, { y: -dir * 16, duration: 0.3, ease: 'power3.out', onComplete: () => o.remove() }); });
    });
    if (anim) scramble(mnT, { to: SECT[i].t, duration: 420, force: true }); else setScrText(mnT, SECT[i].t);
  }
  const setDigits = (n) => dgs.forEach((c, k) => { c.innerHTML = `<span>${n[k]}</span>`; });

  // ---- the scroll-progress line
  const progNow = () => { const h = document.documentElement.scrollHeight - innerHeight; return h > 0 ? clamp(scrollY / h, 0, 1) : 0; };
  addEventListener('scroll', () => { progV = progNow(); paint(); }, { passive: true });

  // ---- the entrance: a droplet, then the swell
  const restH = () => (touch ? HT : HM), cy = () => (touch ? TOP_T : TOP) + restH() / 2;
  let seedTween = null;
  function arrive() {
    entered = true; el.classList.add('isl-in', 'isl-ready'); retarget();
    seedTween = gsap.to(el, { '--seed': 0, duration: 0.34, delay: 0.03, ease: 'power2.out', onComplete: () => { el.style.removeProperty('--seed'); seedTween = null; } });
  }
  function final() {
    drop.kill(); if (seedTween) { seedTween.kill(); seedTween = null; } el.style.removeProperty('--seed');
    entering = false; entered = true; el.classList.add('isl-in', 'isl-ready');
    retarget(); for (const k in S) { S[k].x = S[k].t; S[k].v = 0; } running = false; paint();
    if (navBlock) navBlock.sync();                        // the island is at its final size at once, so the highlight is laid again
  }
  function enter() {
    if (entered || entering) return Promise.resolve();
    if (!motionOn()) { final(); return Promise.resolve(); }
    entering = true; el.style.setProperty('--seed', '1'); el.classList.add('isl-ready');
    return new Promise((res) => {
      entryTl = drop.play({ groundY: cy() + 5, centerY: cy(), onSwell: () => { entering = false; arrive(); }, onEnd: res });
    });
  }
  finals.add(final);

  // ---- start
  setDigits(SECT[0].n); setScrText(mnT, SECT[0].t);
  measure();
  if (!motionOn()) { final(); } else { for (const k in S) S[k].x = S[k].t = 0; paint(); el.classList.add('isl-ready'); }
  if (document.fonts) { document.fonts.ready.then(measure); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', measure); }
  addEventListener('resize', measure);
  mqTouch.addEventListener('change', () => { hov = foc = false; for (const k in S) { S[k].x = S[k].t; S[k].v = 0; } measure(); retarget(); });
  matchMedia(`(resolution: ${dpr}dppx)`).addEventListener('change', measure);
  progV = progNow(); document.addEventListener('visibilitychange', () => { if (!document.hidden) { progV = progNow(); paint(); } });

  return {
    section, enter, activity, final,
    // prototype checks only
    state: () => ({ mode: el.dataset.isl, ...last, running, touch, hov, foc, liveOn, entered, Wm, Wl, Wt, F: S.F.x, L: S.L.x, E: S.E.x, tone: field.tone, cell: field.cell }),
    hover(on) { hov = on; retarget(); },
    hold(on) { held = on; }, step(dt) { advance(dt); }, tl: () => entryTl, S, perf,
    field,
  };
}

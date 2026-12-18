import { $, $$, root, ff, dbg, motionOn, sleep } from './util.js';
import { initClock, initMotionToggle, initNavBlock } from './header.js';
import { initScramble } from './scramble.js';
import { createBackground } from './bg.js';
import { buildCat, BONE } from './cat.js';
import { initCatBrain } from './catbrain.js';
import { tempPose, POSES } from './rig.js';
import { runLoader, paintLast } from './ll/entry.js';
import { playRift } from './rift.js';
import { initCursor } from './cursor.js';
import { initProjects } from './projects.js';
import { initContact } from './contact.js';
import { initDividers } from './dividers.js';
import { initMagnetic } from './magnetic.js';
import { initWipe } from './wipe.js';
import { initPixFill } from './pixfill.js';
import { initRoles } from './roles.js';
import { gsap, ScrollTrigger, onMotionSetup, startMotion, played, lanes, bail } from './engine.js';
import { setupReveal, revealState } from './blockreveal.js';
import { setupEnter } from './enter.js';
import { initFps } from './fps.js';
import { initIsland } from './island.js';
import { wants, beforeOpen, afterOpen } from './states.js';

// The entrances' hidden start states (style.css, round 11) apply only while this class is on <html>. It is set here, before anything else runs, so a page whose script never loads
// shows everything, and a script error takes it off again and shows every unit in its final state.
root.classList.add('arm', 'cv-on');           // cv-on: the script runs, so the stylesheet's own 24 s fallback for the cover stands down
// a script error shows the page at once: the cover goes, the entrances show their final state
const failOpen = () => { bail(); inertPage(false); root.classList.remove('cv-lock', 'cv-wait'); const c = document.getElementById('cover'); if (c) c.remove(); };
addEventListener('error', failOpen);
addEventListener('unhandledrejection', failOpen);
const q = new URLSearchParams(location.search);
// the page behind the cover cannot be reached (focus, keys, screen readers) until the rift has opened it
const behind = () => [$('.skip'), $('.site-head'), $('#main'), $('.site-foot')].filter(Boolean);
function inertPage(on) { behind().forEach((e) => { e.inert = on; }); }
const mk = (k) => { if (new URLSearchParams(location.search).has('debug')) (window.__mk = window.__mk || {})[k] = Math.round(performance.now()); };       // prototype checks only: timestamps of the opening
const BEAT = q.has('beat') ? +q.get('beat') || 0 : 200;        // ms between the rift's last block and the first entrance: only the living background is on screen (round 12: 200, it was 500; prototype checks: ?beat=<ms> lengthens it)

const fonts = Promise.all([
  document.fonts.load('700 40px "Pixelify Sans"'), document.fonts.load('400 16px "Departure Mono"'),
  document.fonts.load('400 16px "JetBrains Mono"'), document.fonts.load('500 16px "JetBrains Mono"'), document.fonts.load('700 22px "Antonio Wordmark"'), document.fonts.ready,
]);

let bg = null, brain = null, projects = null, dividers = [], roles = null;
const noBg = { start() {}, live() {}, refresh() {}, touch() {}, setPose() { return 0; }, snapPose() {}, shootingStar() {}, stopWalk() {}, walkBy() {}, walkRoom() { return { left: 0, right: 0 }; }, ball: { release() {}, start() {}, room: 0 }, walking: false, out: { formed: 0, on: false, landed: false, rect: {}, bubble: {} }, morphing: false, cat: { fx: { show: 1, dy: 0, sx: 1, sy: 1, landed: true }, now() {}, vox: 8 } };

if (q.has('fps')) initFps();           // prototype checks only: a frame-rate meter, bottom left
initScramble(); initClock(); initMagnetic(); const wipes = initWipe(); const pixfills = initPixFill(); initCursor();
if (q.has('debug')) { window.__wipe = wipes; window.__pix = pixfills; }           // prototype checks only
initMotionToggle(() => { if (bg) bg.touch(); });
const navBlock = initNavBlock();
const island = initIsland({ navBlock });                  // the header is a Dynamic Island: mini at rest, the full header on hover or focus, live activities, a droplet entrance (island.js)
if (q.has('debug')) { window.__nav = navBlock; window.__isl = island; }           // prototype checks only

const catP = buildCat();
const boot = (async () => {
  await fonts;
  projects = initProjects(); initContact(); dividers = initDividers(); roles = initRoles();
  const cat = await catP;
  try { bg = createBackground($('#bg'), $('#cat-anchor'), cat); bg.start(); } catch (e) { console.error('background unavailable', e); bg = noBg; }
  root.classList.remove('cv-wait');                    // the scene fades in behind the veil (style.css)
  brain = initCatBrain(bg);
  addEventListener('scroll', () => bg.touch(), { passive: true });
  if (q.has('debug')) window.__piloo = { bg, brain, projects, ff, dbg, tempPose, POSES, BONE, gsap, ScrollTrigger, played, lanes, revealState };
})();

(async () => {
  // The opening: the loader (ll/entry.js: a droplet, a cursor that builds the logo, the logo held for 0.8 s, a plain fade-out, empty Black) and then the Pixelated Rift, which cracks the loader's last frame
  // open from the centre of the screen. Check-only parameters: ?skip goes straight to the page (the entrances still play), ?loader=<seconds> freezes the loader at that moment, ?rift=<ms> freezes the
  // rift at that moment of its crack (over the loader's last frame), so one frame of each can be looked at
  const num = (k) => (q.has(k) ? Math.max(0, +q.get(k) || 0) : null);
  const freeze = num('rift'), hold = num('loader'), skip = wants.skip;
  const tasks = [fonts, catP, boot];
  const cover = $('#cover');
  if (!motionOn() || skip) {
    // Motion off, reduced motion, or ?skip: no loader and no rift. The page shows at once (the cover is not drawn at all, style.css) and waits only for what it needs to be whole
    await Promise.allSettled(tasks);
    if (cover) cover.remove();
    bg.live(); if (!motionOn()) bg.cat.now();
    setTimeout(() => { if (document.body.dataset.ready !== '1') bail(); }, 40000);
  } else {
    // the page is out of reach and still until the rift has opened it; the live background starts behind the cover as soon as it exists
    inertPage(true); root.classList.add('cv-lock', 'cv-wait');
    let go; const continued = new Promise((r) => { go = r; });
    let riftP = null;
    const rift = () => { if (!riftP) riftP = playRift(() => { if (bg) { bg.live(); if (!motionOn()) bg.cat.now(); } }, { freeze, after: continued, paint: paintLast }); return riftP; };
    await runLoader(tasks, {
      hold, rift: freeze,
      onStart: () => { mk('start'); setTimeout(() => { if (document.body.dataset.ready !== '1') bail(); }, 40000); },
      onReady: () => rift(),                    // the rift builds itself while the empty Black is on screen, so none of that work lands on its first frames
    });
    mk('flare'); go();
    await rift();
    inertPage(false); root.classList.remove('cv-lock');
    // keyboard: the visitor's first Tab starts from the top of the page (the skip link), not from where the loader was
    document.body.tabIndex = -1; document.body.focus({ preventScroll: true }); document.body.removeAttribute('tabindex');
  }
  mk('rift'); const riftEnd = performance.now();
  projects.relayout(); beforeOpen(projects);
  // the choreography (GSAP), one motion switch for all of it: the entrances (enter.js: header, hero, section bodies, dividers, footer), the section headings' Block Reveal.
  // It is set up and the hero's timeline is built (paused) right away, behind the opening, so none of that work lands on the first frames of the entrance; `gate` is what the hero waits for.
  let open; const gate = new Promise((r) => { open = r; });
  onMotionSetup((a) => setupEnter({ ...a, bg, proj: projects, divs: dividers, gate, roles })); onMotionSetup(setupReveal);
  startMotion(); mk('started'); ScrollTrigger.refresh();
  document.body.dataset.ready = '1';
  // the beat: the rift has fully opened (the last block is gone) and, for 0.2 s, only the background is on screen, still running; then the header and the hero begin
  if (motionOn()) await sleep(Math.max(0, BEAT - (performance.now() - riftEnd)));          // the beat counts from the rift's last block, so the set-up above is inside it
  mk('beat'); open(); island.enter(); afterOpen(island, roles);           // the island arrives with the hero: a droplet from the top edge (nothing but a swap when Motion is off)
  if (brain && brain.applyForced) { const t = setInterval(() => { if (bg.out.landed) { clearInterval(t); setTimeout(() => brain.applyForced(), 400); } }, 200); }
})();

// the header marks the section in view
const links = $$('.isl-stage > .nav a');
const mark = (id) => { const a = links.find((l) => l.getAttribute('href') === `#${id}`) || null; navBlock.set(a); island.section(id); };
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) mark(e.target.id === 'top' ? '' : e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
['top', 'projects', 'contacts'].forEach((id) => io.observe(document.getElementById(id)));

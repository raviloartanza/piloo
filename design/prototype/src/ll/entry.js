// The loader: a motion-logo film on one canvas (v9.js: a droplet, a cursor that builds the logo in a design editor, the field sinks to plain Black, the logo held for 0.8 s on it, a plain fade-out of the whole logo, then empty Black). main.js calls two
// exports: runLoader(tasks, options), which plays the film and resolves when it is over and the page's tasks are done (which is when the rift opens by itself), and paintLast(g), which draws
// the loader's last frame (empty Black) into the rift's own bitmap. With Motion off or reduced motion main.js does not call either: there is no loader.
// One gsap timeline holds the film; `render` draws the frame for its time. `options.onReady` fires when the film has reached its last frame, so the rift builds itself while the empty Black is
// on screen. Check-only parameters (never in a production build): ?loader=<seconds> freezes the film at that moment, ?rift=<ms> (the page's own) jumps to the end and freezes the rift.
import { gsap } from '../engine.js';
import { $ } from '../util.js';
import { layout, drawFinal } from './core.js';
import create from './v9.js';

let cur = null;

export function runLoader(tasks, o = {}) {
  const cover = $('#cover'), cv = $('#ll-cv'), g = cv.getContext('2d', { alpha: false }), pb = $('#cv-pb');
  const measure = () => layout(cover.clientWidth || innerWidth, cover.clientHeight || innerHeight);
  const fit = () => { const L = measure(); cv.width = L.Wd; cv.height = L.Hd; cv.style.width = `${L.Wd / L.dpr}px`; cv.style.height = `${L.Hd / L.dpr}px`; return L; };
  let L = measure(), film = null, tl = null, rest = 0, shown = -1, fired = false, resolved = false, dead = false, resolveP;
  const held = o.hold != null || o.rift != null;
  const promise = new Promise((r) => { resolveP = r; });
  const env = { cv, cover, g, L: () => L };

  const render = () => {
    if (!film || !tl || dead) return;
    const t = tl.time();
    try {
      if (t >= rest) { film.final(g, L); if (!fired && !held) { fired = true; o.onReady && o.onReady(); } } else film.draw(g, L, t);
    } catch (err) { console.error(err); dead = true; failOpen(); }
    const pct = Math.round(tl.progress() * 20) * 5; if (pct !== shown) { shown = pct; pb.setAttribute('aria-valuenow', String(pct)); }
  };
  const failOpen = () => { drawFinal(g, L); if (!resolved) { resolved = true; resolveP(); } };
  const finish = () => { Promise.allSettled(tasks).then(() => { if (!resolved) { resolved = true; resolveP(); } }); };
  const size = () => { L = fit(); film && film.resize(L); render(); };

  // a resize, and a change of the screen's pixel ratio (browser zoom, moving the window to another screen)
  addEventListener('resize', size);
  const watchDpr = () => { const m = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`); const f = () => { size(); watchDpr(); }; m.addEventListener('change', f, { once: true }); };
  watchDpr();

  // the film's two fonts: the cursor's chips are set in Departure Mono; the wait is capped, so a slow font never holds the loader
  const fonts = Promise.race([Promise.all([document.fonts.load('400 12px "Departure Mono"').catch(() => {}), document.fonts.ready]), new Promise((r) => setTimeout(r, 1500))]);
  fonts.then(() => {
    L = fit();
    film = create(env);
    cur = { paintLast(gg) { film.final(gg, measure()); } };
    film.resize(L);
    tl = gsap.timeline({ paused: true, onUpdate: render, onComplete: finish });
    const r = film.build(tl); rest = r.rest;
    tl.to({}, { duration: 0.001 }, r.rest + (r.pause ?? 0.05));
    if (new URLSearchParams(location.search).has('debug')) window.__ll = { tl, render, rest, seek(t) { tl.pause(); tl.time(t, true); render(); } };       // check only
    if (o.rift != null) { tl.time(tl.duration(), true); render(); resolved = true; resolveP(); return; }
    if (o.hold != null) { tl.time(Math.min(o.hold, tl.duration()), true); render(); return; }
    o.onStart && o.onStart();
    render(); tl.play(0);
  });
  return promise;
}

// the loader's last frame, drawn into the rift's own bitmap: empty Black, opaque
export function paintLast(g) { if (cur) cur.paintLast(g); else drawFinal(g, layout(innerWidth, innerHeight)); }

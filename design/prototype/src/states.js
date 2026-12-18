// The reference's states by URL. This page is the reference the application is built to (design/prototype/), so every state can be opened by a link and held still (states.html lists them).
// Parameters (they combine):
//   ?loader=<s>      freeze the loader at that second of its film          ?rift=<ms>     freeze the rift at that moment of its crack, over the loader's last frame (main.js, loader and rift)
//   ?skip            no loader and no rift: the page opens at once and its entrances play         ?settle   as ?skip, and every entrance and the island's arrival already at their final state
//   ?fx=off          Motion off (the FX switch off; nothing is stored)
//   ?at=top|projects|contacts|footer     the page scrolled to that section, at once
//   ?slot=<1 to 10>  that slot at the front of the ring      ?drag=<0 to 1>   the ring frozen that far from the front slot towards the next one, as a drag held mid-way
//   ?island=mini|full|front|link|fx      the island at rest, opened as on hover, or showing a live activity (the ring's front change, the card link, the FX switch), held
//   ?focus=brand|nav-projects|nav-contacts|fx|explore|start|stage|card|statement|email|whatsapp|instagram    that control focused, its keyboard focus ring showing
// Reduced motion is the browser's own setting (DevTools, Rendering, "Emulate CSS prefers-reduced-motion", or Playwright's reducedMotion): there is no parameter for it.
import { $ } from './util.js';
import { settleAll } from './engine.js';

const q = new URLSearchParams(location.search);
export const wants = { settle: q.has('settle'), skip: q.has('skip') || q.has('settle') };

const FOCUS = {
  brand: '.brand', 'nav-projects': '.nav a[href="#projects"]', 'nav-contacts': '.nav a[href="#contacts"]', fx: '#motion', explore: '.cta .btn-red', start: '.cta .btn-line',
  stage: '#stage', card: '#card-1', statement: '.deck-main .btn', email: '.crows li:nth-child(1) a', whatsapp: '.crows li:nth-child(2) a', instagram: '.crows li:nth-child(3) a',
};

// before the page opens: where it is scrolled and which slot is in front
export function beforeOpen(projects) {
  if (q.has('slot') || q.has('drag')) projects.pose(Math.max(0, Math.min(9, (parseInt(q.get('slot'), 10) || 1) - 1)), Math.max(0, Math.min(1, +q.get('drag') || 0)));
  const at = q.get('at');
  if (at === 'projects' || at === 'contacts') { const el = document.getElementById(at); scrollTo({ top: Math.round(el.getBoundingClientRect().top + scrollY), behavior: 'instant' }); }
  else if (at === 'footer') scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
}

// after the page has opened (the hero's entrance started, the island arrived)
export function afterOpen(island, roles) {
  if (wants.settle) { settleAll(); roles.rest(); }
  const isl = q.get('island');
  if (isl === 'full') { island.hover(true); island.final(); }
  else if (isl === 'front') { island.activity('Piloo v1.0.0', { keep: true }); island.final(); }
  else if (isl === 'link') { island.activity('Opening piloo.site', { icon: true, keep: true }); island.final(); }
  else if (isl === 'fx') { island.activity('FX off', { keep: true }); island.final(); }
  const f = FOCUS[q.get('focus')];
  if (f) {
    const el = $(f);
    if (el) {
      try { el.focus({ focusVisible: true, preventScroll: true }); } catch (e) { el.focus({ preventScroll: true }); }
      if (!el.closest('#site-head, .hero')) el.scrollIntoView({ block: 'center', behavior: 'instant' });      // the control is on screen (the header and the hero are at the top already)
    }
  }
}

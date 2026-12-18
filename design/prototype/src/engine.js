// The one animation engine: GSAP (core, ScrollTrigger, SplitText), bundled with the page (no CDN). Every entrance is built on it (enter.js: the header and the hero,
// the section bodies, the dividers and the footer; blockreveal.js: the section headings); the effects that existed before it keep their own code.
// Round 12: there is no queue. Every unit of the page plays by itself when the top of its element reaches 88% of the viewport (`onView`, one ScrollTrigger.batch for the units that
// share that trigger), units overlap freely, and a unit that a jump or a fast scroll has passed shows its final state at once.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { root } from './util.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText };

export const inViewport = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
// the scroll position one frame ago: a trigger that fires after a jump of more than about half a screen (an anchor link, a fast flick) shows its final state at once
let seenY = scrollY; gsap.ticker.add(() => { seenY = scrollY; });
export const fastJump = (self) => Math.abs(scrollY - seenY) > innerHeight * 0.45 || Math.abs(self.getVelocity()) > 2200;
// prototype checks only: ?step holds every entrance timeline at its start and lists it in window.__held, so a test can step through them one at a time
const STEP = new URLSearchParams(location.search).has('step');
export const hold = (name, tl) => { if (STEP) { tl.pause(0); (window.__held = window.__held || []).push({ name, tl }); } return STEP; };
// every unit's "show your final state now": used when Motion is switched off, and if a script error would otherwise leave something hidden
export const finals = new Set();
// every unit at its final state at once, the page still armed (the reference's ?settle: a still of the finished page)
export const settleAll = () => finals.forEach((f) => { try { f(); } catch (e) { /* keep going */ } });
export function bail() { root.classList.remove('arm'); finals.forEach((f) => { try { f(); } catch (e) { /* keep going */ } }); }

// what has already played in this visit (a page reload is a new visit): a name per unit
export const played = new Set();

// what is playing now (prototype checks only)
const active = new Set();
export const track = (name, p) => { active.add(name); const end = () => active.delete(name); p.then(end, end); return p; };
export const lanes = () => ({ current: [...active].join(' '), waiting: [] });

// Units that share a trigger: [{ el, els?, state, play(i), final(), reset() }]. state is 'start' (hidden start state), 'run' or 'final'. Entrances REPLAY (TOOLKIT, Entrance
// Choreography): two ScrollTrigger batches over the same units.
//   play batch:  from the top of the unit at 88% of the viewport (clamped, so an element near the end of the page still reaches it) to its bottom at 12%: `onEnter` (scrolling down) and
//                `onEnterBack` (scrolling up, the bottom edge coming in from the top) play a unit that is in its start state, `i` is its place in the batch (for a stagger). A jump past it,
//                or a fast scroll (fastJump), sets its final state instead, and a unit that is wholly out of view is left as it is.
//   reset batch: from `top bottom` to `bottom top`: `onLeave` and `onLeaveBack` return a unit to its hidden start state once it is wholly out of view, so nothing vanishes in sight
//                (one batch cannot do both: its onLeave fires at the end of the play range, while part of the unit is still on screen).
// A unit plays only from its start state; its running timeline is killed by `final` and `reset`.
export const shown = (it) => (it.els || [it.el]).some(inViewport);
export function onView(ctx, items, start = 'clamp(top 88%)') {
  const by = new Map(items.map((it) => [it.el, it]));
  if (!items.length) return;
  const els = items.map((it) => it.el);
  ctx.add(() => {
    const enter = (els2, trigs) => {
      const jump = fastJump(trigs[0]);
      els2.forEach((el, i) => {
        const it = by.get(el); if (!it || it.state !== 'start') return;
        if (!shown(it)) return;
        if (jump) it.final(); else it.play(i);
      });
    };
    ScrollTrigger.batch(els, { start, end: 'clamp(bottom 12%)', interval: 0.04, batchMax: 8, onEnter: enter, onEnterBack: enter });
    const out = (els2) => els2.forEach((el) => { const it = by.get(el); if (it && it.state !== 'start' && !shown(it)) it.reset(); });
    ScrollTrigger.batch(els, { start: 'top bottom', end: 'bottom top', interval: 0.04, batchMax: 16, onLeave: out, onLeaveBack: out });
  });
}
// the setup of a unit set after a motion change (the FX switch back on): units in view keep their final state, units out of view return to their start state
export const settle = (items) => items.forEach((it) => { if (shown(it)) it.final(); else it.reset(); });

// ---- motion switch: one gsap.matchMedia() holds every choreography. The `ok` condition is "no reduced-motion request", and the page's own Motion switch is checked inside
// (`anim`); each setup builds its triggers and timelines when `anim` is true and shows its final state at once when it is false. A change of the switch refreshes the media
// query (matchMediaRefresh), which reverts every timeline and trigger, and the setups run again. A switch back on never replays what is in view: it keeps its final state, and what is out of view returns to its start state.
const setups = [];
export function onMotionSetup(fn) { setups.push(fn); }
export function startMotion() {
  const mm = gsap.matchMedia();
  mm.add({ reduce: '(prefers-reduced-motion: reduce)', ok: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
    const anim = !!ctx.conditions.ok && root.dataset.motion === 'on';
    const undo = setups.map((fn) => fn({ anim, ctx })).filter(Boolean);
    return () => undo.forEach((u) => u());
  });
  root.addEventListener('piloo:motion', () => gsap.matchMediaRefresh());
  return mm;
}

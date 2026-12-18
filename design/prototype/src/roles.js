// The hero's speech bubble (round 13). It replaces the roles line: "I'm a <position>", the position cycling through the three roles. The position is typed in letter by letter, held
// about 2.4 s, erased, and the next one typed; the bubble's width eases smoothly to fit the text as it changes (a damped follow, the box's width only) and the bubble stays between the
// screen's edges while its tail stays on the gap between the two o of "Piloo". It pops in after the letters of "Piloo" (enter.js builds the pop, then calls `begin`).
// With Motion off or reduced motion nothing types and nothing cycles: the bubble shows "I'm a UI/UX Designer". The bubble is aria-hidden; a visually hidden line in the page holds
// all three roles.
import { $, $$, ticker, motionOn, damp, clamp, on } from './util.js';

const ROLES = ['UI/UX Designer', 'Site Reliability Engineer', 'Post Sales Engineer'];
const HOLD = 2.4, GAP = 0.3;                          // seconds: a typed position stays; a short pause between erasing one and typing the next
const TYPE = [0.04, 0.085], ERASE = 0.028;            // seconds per letter typed (a range, so it reads as typing) and erased

export function initRoles() {
  const wrap = $('#rbub'), pop = $('.rb-pop', wrap), box = $('.rb-box', wrap), line = $('.rb-line', wrap), role = $('#rb-role'), tail = $('.tail', wrap), name = $('#hero-name'), nw = $('.name-wrap');
  if (!wrap || !name) return { prepare() {}, begin() {}, rest() {}, layout() {} };
  let tx = 0, minX = 0, maxX = 0, edge = 3, padX = 36;       // the tail's x in the name wrapper, the bubble's allowed x range there, the box's margin and horizontal padding
  let mode = 'static';                                     // wait (hidden, before the entrance), run (typing and cycling), static (no motion)
  let began = false, idx = 0, n = ROLES[0].length, ph = 'hold', clock = 0, w = 0, target = 0, dirty = true, lastX = null;
  const show = () => { role.textContent = ROLES[idx].slice(0, n); };

  // where the two o meet, from the heading as the browser lays it out (the plain text before the entrance, the letters' own boxes once it has split the name; they stay split)
  function layout() {
    const tn = name.firstChild, cws = $$('.cw', name);
    // the first o: a letter's own box once the entrance has split the name into letters (round 17: they stay split), else its place in the plain text
    let b = null;
    if (cws.length >= 5) b = cws[3].getBoundingClientRect();
    else if (tn && tn.nodeType === 3 && tn.length >= 5) { const r = document.createRange(); r.setStart(tn, 3); r.setEnd(tn, 4); b = r.getBoundingClientRect(); }
    if (b) {
      const nr = nw.getBoundingClientRect();
      tx = b.right - nr.left;
      // the screen's edges, in the wrapper's own coordinates
      const cs = getComputedStyle(box); padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight); edge = parseFloat(cs.marginLeft) || 3;
      const gutter = innerWidth < 1024 ? 14 : 24, vw = document.documentElement.clientWidth;
      minX = gutter - nr.left; maxX = vw - gutter - nr.left;
    }
    dirty = true;
  }

  function measure() { target = Math.round(line.offsetWidth + padX); }
  function place() {
    const full = Math.round(w) + edge * 2;
    const x = Math.round(clamp(tx - full / 2, minX, Math.max(minX, maxX - full)));
    box.style.width = `${Math.round(w)}px`;
    if (x !== lastX) { wrap.style.translate = `${x}px 0`; lastX = x; }
    const tl = Math.round(clamp(tx - x, edge + 12, full - edge - 12));
    tail.style.left = `${tl}px`; pop.style.setProperty('--tx', `${tl}px`);
  }

  function setStatic() { mode = 'static'; idx = 0; n = ROLES[0].length; ph = 'hold'; show(); measure(); w = target; dirty = true; }
  function setRun() { mode = 'run'; ph = n >= ROLES[idx].length ? 'hold' : 'in'; clock = ph === 'hold' ? HOLD : 0.2; show(); measure(); dirty = true; }
  const refresh = () => { if (!began) return; if (motionOn()) setRun(); else setStatic(); };

  ticker.add((dt) => {
    if (mode === 'run') {
      clock -= dt;
      for (let guard = 0; guard < 6 && clock <= 0; guard++) {
        const full = ROLES[idx].length;
        if (ph === 'in') { n++; show(); dirty = true; if (n >= full) { ph = 'hold'; clock += HOLD; } else clock += TYPE[0] + Math.random() * (TYPE[1] - TYPE[0]); }
        else if (ph === 'hold') { ph = 'out'; clock += ERASE; }
        else if (ph === 'out') { n--; show(); dirty = true; if (n <= 0) { n = 0; ph = 'gap'; clock += GAP; } else clock += ERASE; }
        else { idx = (idx + 1) % ROLES.length; ph = 'in'; clock += TYPE[0]; }
      }
    }
    if (dirty) { measure(); dirty = false; }
    if (mode === 'static') w = target; else w = Math.abs(target - w) < 0.4 ? target : damp(w, target, 20, dt);
    place();
  });
  on('piloo:motion', refresh);
  addEventListener('resize', layout);
  layout(); setStatic(); place();

  return {
    // before the entrance plays (Motion on): the bubble holds "I'm a " and nothing else, hidden until it pops in
    prepare() { began = false; mode = 'wait'; n = 0; idx = 0; ph = 'in'; show(); measure(); w = target; dirty = true; },
    // the pop has landed (or the entrance was skipped): type the first position (Motion on) or rest on it (Motion off)
    begin() { if (began) return; began = true; if (motionOn()) { n = 0; idx = 0; ph = 'in'; mode = 'run'; clock = 0.25; show(); measure(); dirty = true; } else setStatic(); },
    // the reference's ?settle: the bubble rests on the first position, not typing (the same as with Motion off)
    rest() { began = true; setStatic(); },
    layout,
  };
}

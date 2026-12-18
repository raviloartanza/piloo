// The cat's behaviours and its speech bubble. Every behaviour drives the eyes, ears, tail, posture and mouth together: it is a short script of
// key poses (rig.js), each blended seamlessly into the next, with repeating motions (wiggle, tremble, lick, shake) switched on as traits.
// Nothing here moves a voxel off its body part; the voxel cat is bone animation only. Blends are eased, staggered bone by bone with a little follow-through,
// and last as long as the move is big (0.3 to 0.9 s); a new behaviour always starts from the pose the body is in. What is short is the wait between behaviours.
// In every behaviour the head and eyes keep following the pointer as far as the pose allows (the look trait of each pose).
//
//   sit       default. Relaxed eyes, a blink every 3 to 6 s, ears up, the tail tip swaying, the head following the pointer.
//   slow      slow blink: the eyes close halfway and reopen with a slight head dip. Random; and when the pointer rests still on the cat.
//   look      look around: the head tilts side to side, the ears swivel separately, the tail curls into a question mark. Bubble "Mrrp?".
//   groom     lifts a forepaw, licks it with a small pink tongue, wipes it over an ear, eyes half closed.
//   yawn      the mouth wide showing pink, the eyes squeezed shut, the ears back, then a small head shake. Random only (never from a click),
//             and always the moment before sleep.
//   stretch   front paws forward, chest down, rear up, tail high, eyes closed. Random, and always after waking.
//   loaf      a bread loaf, for 5 to 8 s: belly on the floor, the body low and rounded, the head upright above the chest, the forelegs folded inward under the chest
//             (two small rounded bumps of folded forearm show at the front of the chest), the hind legs tucked away out of sight, the tail tucked close along the side,
//             the ears relaxed, the eyes open and blinking as usual, a slow breath.
//   play      a voxel ball (red, with white spots) is put down in front of the cat; it crouches (butt wiggle, pupils wide, ears forward, the tail
//             twitching), its head and eyes on the ball, cocks the near forepaw and swats: the paw reaches the ball and meets it, the ball leaves the paw,
//             rolls with friction (spinning to match its travel), hops a little and stops; the cat watches it, gets up, walks to it with the ordinary walk (all four
//             legs stepping, the body level), crouches again and swats again, 2 or 3 times in all (as far as the room left of the cat allows, the ball never leaving
//             the hero or reaching the text), then sits. Bubble "Mrrp!".
//   meow      the mouth opens, the ears go forward, the head goes up. Bubble "Meow".
//   startled  the ears flat back, the eyes wide and round, the tail puffed, a small hop back, then calm. Bubble "!".
//   purr      the head rubs toward the pointer, happy arcs for eyes, ears relaxed sideways, the tail upright with a quivering tip. Bubble "Prrr".
//             On a click it purrs for about 2.6 s; with the pointer resting on the cat for 1.5 s (touch: a long press) it purrs while the pointer stays.
//   walk      a short walk (110 to 240 px) left or right inside the hero, never into the text or out of the window: the body turns toward the way,
//             four legs in a walking gait, the head turned a little to the way (and a little to the pointer), the tail held up to balance; then
//             it stops, sits facing the way for a moment, then turns round and walks back (see home). Random.
//   home      not picked: after any behaviour that took the cat away from its place (a walk, a play, a click that stopped it on the way) the cat walks back to
//             exactly where it started, with the same walk, sits down there, and only then may it sleep or pick the next behaviour. A click, or a behaviour that
//             arrives while it is away, runs where it stands; it walks home when that ends.
//   sleep     after 5 s with no input: a short yawn (the open mouth), then curled up with the head tucked down, closed eyes in downward arcs,
//             mouth shut, ears relaxed, a slow breath. Bubble "Zzz…". Any input wakes it, and it stretches.
//   A click on the cat picks one behaviour at random from slow, look, groom, stretch, loaf, play, meow, startled, purr and walk (never yawn or sleep, never the
//   same one twice in a row); a click on the sleeping cat only wakes it. Each behaviour keeps its own bubble.
//   Bubbles (round 12): the six above have one line each. Every other behaviour has two (strings.js, S.says), one picked at random, never the same one twice in a row:
//   stare (the cat just sits and looks, a scheduler pick), slow blink (a pixel heart, or "*blink*"), groom, yawn (also the one before sleep), stretch, loaf, walk (not the
//   way home, not the walk that makes room for the play), and waking from sleep.
// A random scheduler picks an idle behaviour every 5 to 12 s while the cat sits and is on screen (the first 3 to 6 s after it has landed from its entrance), never the same one twice in a row.
// With motion off (or reduced motion asked by the system) the cat stays a still sitting cat and nothing changes.
// Debug (for the prototype only): ?cat=<name> forces a behaviour once the page is ready (and holds purr, sleep and loaf), ?idle=<seconds to sleep>, ?debug.
import { $, ticker, motionOn, on, pointer, clamp, now } from './util.js';
import { S } from './strings.js';

const IDLE_SLEEP = 5;
const rnd = (a, b) => a + Math.random() * (b - a);

// steps: [pose, blend seconds (null: as long as the move is big, 0.3 to 0.9 s, see rig.js), hold seconds (or a function giving them; 'walk': until the cat
// has stopped)]; pri: what may interrupt it; say: [text or its lines (one is picked at random, see `line`), seconds in, seconds shown (1.8 unless given)]. A short number is for a ballistic move (a startle's hop, a swat), never for a change of posture.
// A big change of posture passes through the in-between pose a real cat would pass through: it rises before it walks, its hindquarters settle before it lies down.
const BEH = {
  stare: { pri: 1, say: [S.says.sit, 0.15], steps: [['sit', null, 2.4]] },                         // sitting and looking, with its bubble: nothing else moves
  slow: { pri: 1, say: [S.says.slow, 0.15], steps: [['slow', null, 0.35], ['sit', null, 0]] },
  slowH: { pri: 1, say: [S.says.slow, 0.15, 1.1], steps: [['slow', null, 0.15], ['sit', null, 0]] },       // the same, when the pointer rests on the cat: short, so a purr can follow (its bubble is gone by then)
  look: { pri: 1, say: [S.bub.look, 0.4], steps: [['lookA', null, 1.0], ['lookB', null, 1.0], ['lookA', null, 0.7], ['sit', null, 0]] },
  groom: { pri: 1, say: [S.says.groom, 1.5], steps: [['groomA', null, 1.8], ['groomB', null, 0.3], ['groomC', null, 0.3], ['groomB', null, 0.3], ['groomC', null, 0.3], ['sit', null, 0]] },
  yawn: { pri: 1, say: [S.says.yawn, 0.45], steps: [['yawnA', null, 1.5], ['yawnB', null, 1.0], ['sit', null, 0]] },
  stretch: { pri: 1, say: [S.says.stretch, 0.45], steps: [['leanF', null, 0], ['stretchA', null, 1.8], ['sit', null, 0]] },
  loaf: { pri: 1, say: [S.says.loaf, 0.9, 2.2], steps: [['loafDown', null, 0.1], ['loaf', null, () => rnd(5, 8)], ['loafDown', null, 0.05], ['sit', null, 0]] },
  play: { pri: 3, say: [S.bub.play, 0.4], steps: [] },                          // a script of its own (beginPlay): the ball is physics, so the timing is the ball's
  meow: { pri: 3, say: [S.bub.meow, 0.1], steps: [['meowA', 0.3, 0.45], ['meowB', 0.2, 0.3], ['meowA', 0.2, 0.35], ['sit', null, 0]] },
  startled: { pri: 5, say: [S.bub.startle, 0], steps: [['startA', 0.16, 0.28], ['startB', 0.22, 1.1], ['sit', null, 0]] },
  sleepIn: { pri: 4, say: [S.says.yawn, 0.45], steps: [['yawnA', null, 1.4], ['down', null, 0.15], ['sleep', null, 0]] },
  wake: { pri: 3, say: [S.says.wake, 0.3], steps: [['down', null, 0.1], ['stretchA', null, 1.5], ['sit', null, 0]] },
};
// what the scheduler may pick, with weights
const PICKS = [['stare', 2], ['slow', 3], ['look', 3], ['groom', 2.5], ['walk', 3], ['yawn', 1.2], ['stretch', 1.5], ['loaf', 3.5], ['play', 1.5], ['meow', 0.8]];
// what a click may pick (all of them except yawn and sleep; all equally likely)
const CLICKS = ['slow', 'look', 'groom', 'stretch', 'loaf', 'play', 'meow', 'startled', 'purr', 'walk'];
const PURR_CLICK = 2.6;

export function initCatBrain(bg) {
  const hit = $('#cat-hit'), bub = $('#bubble'), bt = $('#bubble-t');
  const q = new URLSearchParams(location.search);
  const idleLimit = q.has('idle') ? Math.max(1, +q.get('idle')) : IDLE_SLEEP;
  const forced = q.get('cat');
  let mode = 'sit';           // sit | sleep | purr   (an act runs on top of sit)
  let act = null;             // { name, i, t, dur, said, pri, hold, b, until, plan }
  let idle = 0, pick = forced ? 1e9 : rnd(3, 6), last = '';
  let hovering = false, hoverT = 0, stillT = 0, hoverBlinked = false;
  let say = { text: '', until: 0, sticky: false }, zT = 0;
  let purrUntil = 0, calmT = 0, holdForced = false, wokeAt = -9, homeWait = 0;
  let px = pointer.x, py = pointer.y, pSpeed = 0, lpTimer = 0, suppressClick = false;
  const picks = [], sched = [];           // debug: what each click picked, what the scheduler picked

  // ---- bubble (pixel style); shown only where a behaviour says so
  // the heart has no glyph in the bubble font, so it is a pixel icon from the sprite (index.html, #i-heart); every other line is plain text
  const HEART = '<svg class="bh" viewBox="0 0 7 6" aria-hidden="true"><use href="#i-heart"/></svg>';
  function show(text, sec = 1.8, sticky = false) { say = { text, until: sec ? now() + sec : 0, sticky }; if (text === S.heart) bt.innerHTML = HEART; else bt.textContent = text; bub.classList.add('show'); }
  // a behaviour's line: a plain string is its one line; a list of lines gives one at random, never the one it gave last time (the list is the key, so the yawn and the yawn before sleep share it)
  const lastLine = new Map();
  function line(v) {
    if (!Array.isArray(v)) return v;
    const prev = lastLine.get(v), pool = v.length > 1 ? v.filter((x) => x !== prev) : v;
    const pick = pool[Math.floor(Math.random() * pool.length)]; lastLine.set(v, pick); return pick;
  }
  function hide(only) { if (only && say.text !== only) return; say = { text: '', until: 0, sticky: false }; bub.classList.remove('show'); }

  const canAnimate = () => motionOn();
  const paintAria = () => hit.setAttribute('aria-label', mode === 'sleep' ? S.cat.sleep : act && act.name === 'play' ? S.cat.play : S.cat.aria);

  // ---- poses
  const go = (pose, dur) => { if (canAnimate()) return bg.setPose(pose, dur); bg.snapPose('sit'); return 0; };      // returns the blend's length in seconds

  // ---- a walk: which way, how far (the room is what the layout leaves: right of the hero text, inside the window)
  function planWalk(dir, opts = {}) {
    const r = bg.walkRoom(); const o0 = opts; opts = [];
    if (r.left > 80 && (!dir || dir === 'L')) opts.push(['L', r.left]);
    if (r.right > 80 && (!dir || dir === 'R')) opts.push(['R', r.right]);
    if (!opts.length) return null;
    let k = Math.random() * opts.reduce((a, o) => a + o[1], 0), o = opts[0];
    for (const c of opts) { k -= c[1]; if (k <= 0) { o = c; break; } }
    return { dir: o[0], dist: o0.dist ? Math.min(o[1], o0.dist) : Math.min(o[1], rnd(110, 240)), speed: rnd(95, 125) };
  }
  const canWalk = () => { const r = bg.walkRoom(); return Math.max(r.left, r.right) > 80; };

  // ---- play: the swat and the ball (physics in ball.js, contact detected in bg.js against the paw's real place)
  // pre (crouch) > aim (the head on the ball, the butt wiggling) > wind (the paw cocked) > strike (the paw comes down on the ball; at contact it rolls) >
  // back (it watches the ball roll and stop) > rise (it gets up) > follow (the ordinary walk to where the ball lies, the ball still shown) > down (it crouches
  // again) > aim again, until all swats are done; then it sits.
  function beginPlay(opts = {}) {
    const room = bg.walkRoom();
    // not enough room on the left for the ball to roll and the cat to follow it: it first walks to the right, then plays
    if (!opts.nochain && bg.ball.room < 150 && room.right > 70 && begin('walk', { dir: 'R', dist: Math.min(room.right, 170 - bg.ball.room), then: 'play' })) return true;
    const budget = Math.max(0, Math.min(room.left - 10, bg.ball.room - 6));             // the ball's room, not the cat's: it lies in front of the cat
    const n = budget >= 150 ? 3 : 2, d = clamp(budget / n, 48, 92);                    // swats, and how far (px) the ball is sent by each one
    hide();
    act = { name: 'play', i: 0, t: 0, el: 0, dur: 1e9, said: false, pri: 3, hold: false, b: BEH.play, until: false, plan: null, play: { n, d, k: 0, phase: 'pre', pt: 0, aim: 0.95, miss: 0, h0: 0, pre: 0 } };
    if (mode === 'purr') mode = 'sit';
    bg.ball.start(); act.play.pre = go('crouchPre') + 0.1; paintAria(); return true;
  }
  function updatePlay(dt) {
    const P = act.play; P.pt += dt;
    const to = (ph) => { P.phase = ph; P.pt = 0; };
    if (P.phase === 'pre') { if (P.pt >= P.pre) { go('playA'); to('aim'); } }
    else if (P.phase === 'aim') { if (P.pt >= P.aim) { go('swatWind', 0.24); to('wind'); } }
    else if (P.phase === 'wind') { if (P.pt >= 0.34) { bg.ball.arm(P.d * rnd(0.92, 1.08)); P.h0 = bg.ball.hits; go('swatHit', 0.14); to('strike'); } }
    else if (P.phase === 'strike') {
      if (P.pt >= 0.34) { if (bg.ball.hits === P.h0) { P.miss++; bg.ball.disarm(); } go('playA'); to('back'); }
    } else if (P.phase === 'back') {
      if ((bg.ball.settled && P.pt > 0.5) || P.pt > 2.2) {
        P.k++;
        if (P.k >= P.n || P.miss) to('done');
        else { const dx = bg.ball.followDx(); if (Math.abs(dx) < 6) { P.aim = 0.35; to('aim'); } else { P.dir = dx < 0 ? 'L' : 'R'; P.up = go(P.dir === 'L' ? 'chaseUpL' : 'chaseUpR'); to('rise'); } }
      }
    } else if (P.phase === 'rise') {
      if (P.pt >= P.up) { bg.walkBy(bg.ball.followDx(), rnd(100, 118), false, true); go(P.dir === 'L' ? 'chaseL' : 'chaseR'); to('follow'); }
    } else if (P.phase === 'follow') {
      if (P.pt > 0.3 && !bg.walking) { if (Math.abs(bg.ball.followDx()) > 14) P.miss++; if (P.miss) to('done'); else { P.crouch = go('playA'); to('down'); } }
    } else if (P.phase === 'down') {
      if (P.pt >= P.crouch) { P.aim = 0.35; to('aim'); }
    } else if (P.phase === 'done') {
      if (P.pt === dt) { bg.ball.release(); go('sit'); }            // the look at the ball ends, it sits back (the ball shrinks away with the pose)
      if (P.pt >= 0.7) finish();
    }
  }

  // ---- acts: a script of key poses
  function begin(name, opts = {}) {
    if (name === 'play') return beginPlay(opts);
    let b = BEH[name], plan = null;
    if (name === 'walk') {
      plan = planWalk(opts.dir, opts); if (!plan) return false;
      const L = plan.dir === 'L'; b = { pri: 1, steps: [[L ? 'riseL' : 'riseR', null, 0], [L ? 'walkL' : 'walkR', null, 'walk'], [L ? 'standL' : 'standR', null, 0.2], [L ? 'sitL' : 'sitR', null, 0.5]] };
      if (!opts.then) b.say = [S.says.walk, 0.35, 1.6];                 // the walk that makes room for the play says nothing (the play has its own bubble), nor does the way home
      if (opts.then) b.steps.push(['sit', null, 0]);                 // a walk that makes room for the play: it turns back and sits, then the play starts; any other walk goes straight on, home
    }
    if (name === 'home') {
      const x = bg.walkX; if (Math.abs(x) < 2) return false;
      const L = x > 0; plan = { dir: L ? 'L' : 'R', dist: Math.abs(x), speed: rnd(95, 125), home: true };
      const up = ['standL', 'standR', 'walkL', 'walkR', 'chaseL', 'chaseR'].includes(bg.pose);        // already on its legs (a walk cut short): it only turns round
      b = { pri: 1, steps: [[up ? (L ? 'standL' : 'standR') : (L ? 'riseL' : 'riseR'), null, 0], [L ? 'walkL' : 'walkR', null, 'walk'], [L ? 'standL' : 'standR', null, 0.2], [L ? 'sitL' : 'sitR', null, 0.35], ['sit', null, 0]] };
    }
    if (!b) return false;
    if (name !== 'home') hide();
    act = { name, i: -1, t: 0, el: 0, dur: 0, said: !b.say, pri: b.pri, hold: !!opts.hold, b, until: false, plan, then: opts.then || null };
    if (mode === 'purr' || (mode === 'sleep' && name === 'wake')) mode = 'sit';
    next(); paintAria(); return true;
  }
  function next() {
    const b = act.b; act.i++;
    if (act.i >= b.steps.length) { finish(); return; }
    const [pose, blend, hold] = b.steps[act.i]; const h = typeof hold === 'function' ? hold() : hold;
    act.t = 0; act.until = hold === 'walk'; const bl = go(pose, blend); act.dur = act.until ? 12 : (blend == null ? bl : blend) + h;
    if (act.plan && act.i === 1) { if (act.plan.home) bg.walkBy(-bg.walkX, act.plan.speed, true, true); else bg.walkBy((act.plan.dir === 'L' ? -1 : 1) * act.plan.dist, act.plan.speed); }
    // a held act (a forced loaf) stays in its last key pose before it returns to sit
    if (act.hold && act.i === b.steps.length - 1) act.dur = 1e9;
  }
  function finish() {
    const done = act; act = null;
    if (done.name === 'sleepIn') { mode = 'sleep'; zT = 1.0; paintAria(); return; }
    mode = 'sit'; pick = rnd(5, 12); idle = done.name === 'wake' ? 0 : idle; paintAria();
    homeWait = done.name === 'home' ? (Math.abs(bg.walkX) > 2 ? 4 : 0) : done.name === 'walk' ? 0 : 0.5;          // the way home starts at once after the walk's own pause, after a beat otherwise; after a way home that fell short, not for 4 s
    if (done.then) begin(done.then, { nochain: true });                 // a walk that made room for the play that follows it
  }
  // may a request of this priority break in on what is running?
  const free = (pri) => !act ? mode !== 'sleep' : act.pri < pri;
  function request(name, opts) { const b = BEH[name]; if (!canAnimate() || (b && !free(b.pri))) return false; if (mode === 'purr') mode = 'sit'; return begin(name, opts); }
  // drop whatever is running (a click always gets its way)
  function interrupt() { act = null; bg.stopWalk(); bg.ball.release(); if (mode === 'purr') mode = 'sit'; hide(); }

  // ---- hold mode: purr (on a click for a few seconds, or while the pointer rests on the cat)
  function enterPurr(sec = 0) { mode = 'purr'; act = null; calmT = 0; purrUntil = sec ? now() + sec : 0; go('purr'); show(S.bub.purr, 2.4); paintAria(); }
  function leaveHold(dur) { mode = 'sit'; go('sit', dur); pick = rnd(5, 12); homeWait = 0.4; hide(S.bub.purr); paintAria(); }

  // ---- input
  function wake() {
    if (mode === 'sleep') { mode = 'sit'; wokeAt = now(); hide(S.bub.sleep); begin('wake'); return true; }
    if (act && act.name === 'sleepIn') { act = null; mode = 'sit'; go('sit'); hide(); paintAria(); }
    return false;
  }
  const activity = () => { idle = 0; wake(); };
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => addEventListener(ev, activity, { passive: true }));
  addEventListener('scroll', activity, { passive: true });

  // a click: one behaviour at random from the click pool, never the one before
  function poke() {
    idle = 0;
    if (now() - wokeAt < 0.9) return;                                   // the press that woke it only wakes it
    if (!canAnimate()) { show(S.bub.meow, 1.5); return; }
    const pool = CLICKS.filter((n) => n !== last && (n !== 'walk' || canWalk()));
    const name = pool[Math.floor(Math.random() * pool.length)];
    last = name; picks.push(name);
    interrupt();
    if (name === 'purr') enterPurr(PURR_CLICK); else if (begin(name) && act) act.click = true;          // a behaviour a click picked plays through, even with the pointer resting on the cat
  }
  hit.addEventListener('click', () => { if (suppressClick) { suppressClick = false; return; } poke(); });
  hit.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; hovering = true; hoverT = stillT = 0; hoverBlinked = false; });
  hit.addEventListener('pointerleave', () => { hovering = false; });
  // touch: a long press purrs, and the tap that ends it is not a click
  hit.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    clearTimeout(lpTimer); lpTimer = setTimeout(() => { suppressClick = true; idle = 0; if (!wake() && canAnimate() && free(2)) { if (mode === 'sit') enterPurr(3.4); } }, 550);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => hit.addEventListener(ev, () => clearTimeout(lpTimer)));
  hit.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' && Math.hypot(e.movementX || 0, e.movementY || 0) > 8) clearTimeout(lpTimer); });

  // motion off or reduced: back to the still sitting cat
  on('piloo:motion', () => { if (!canAnimate()) { act = null; mode = 'sit'; bg.stopWalk(); bg.ball.release(); bg.snapPose('sit'); paintAria(); hide(); } });

  // ---- per frame
  let usable = false;
  ticker.add((dt) => {
    const o = bg.out; const t = now();
    // the hit target, and every behaviour: only while the cat has landed from its entrance and is on screen (it is the hero's, so it scrolls with the hero; while the
    // hero is out of view its simulation is paused, and so is this: the scheduler's clock, the idle clock and any behaviour in hand wait for it)
    const whole = o.on && o.landed && o.formed > 0.97;
    if (whole !== usable) { usable = whole; hit.hidden = !whole; if (!whole) { hide(); hovering = false; } paintAria(); }
    if (whole) {
      hit.style.transform = `translate(${Math.round(o.rect.l)}px, ${Math.round(o.rect.t)}px)`; hit.style.width = `${Math.round(o.rect.w)}px`; hit.style.height = `${Math.round(o.rect.h)}px`;
    }
    // the bubble sits above the head
    if (bub.classList.contains('show')) {
      const w = bub.offsetWidth, h = bub.offsetHeight;
      const x = clamp(o.bubble.x - w / 2, 8, innerWidth - w - 8), y = Math.max(70, o.bubble.y - h - 16);
      bub.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      bub.querySelector('.tail').style.left = `${clamp(o.bubble.x - x, 18, w - 18)}px`;
    }
    if (say.until && t > say.until) hide();
    if (!canAnimate() || document.hidden || !whole) return;

    // how fast the pointer moves (it still tells a rest from a pass), and how far it is from the cat
    const v = dt > 0 ? Math.hypot(pointer.x - px, pointer.y - py) / dt : 0; px = pointer.x; py = pointer.y;
    pSpeed += (Math.min(v, 6000) - pSpeed) * (1 - Math.exp(-dt * 12));
    const mouse = pointer.type === 'mouse' && pointer.inside;

    // asleep: the slow Zzz bubble, nothing else
    if (mode === 'sleep' && !act) {
      zT -= dt;
      if (zT <= 0) { if (say.text === S.bub.sleep) { hide(); zT = 1.1; } else if (!bg.morphing) { show(S.bub.sleep, 0, true); zT = 2.6; } else zT = 0.4; }
      return;
    }

    // the act in hand
    if (act) {
      act.t += dt; act.el += dt;
      if (!act.said && act.el >= act.b.say[1]) { act.said = true; show(line(act.b.say[0]), act.b.say[2] || 1.8); }
      if (act.play) updatePlay(dt);
      else if (act.until ? (act.t > 0.25 && !bg.walking) || act.t >= act.dur : act.t >= act.dur) next();
      if (mode === 'sleep') return;           // that act was the yawn before sleep: it has just finished and the cat is asleep
    }

    if (mouse && hovering) { hoverT += pSpeed < 450 ? dt : 0; stillT = pSpeed < 140 ? stillT + dt : 0; } else { hoverT = 0; stillT = 0; }

    // purr: held while the pointer rests on the cat (or for a few seconds after a click)
    if (mode === 'purr') {
      if (purrUntil) { if (t > purrUntil && !holdForced) leaveHold(); }
      else if (!holdForced && !(hovering && mouse)) { calmT += dt; if (calmT > 0.45) { calmT = 0; leaveHold(); } } else calmT = 0;
      if (!holdForced) idle = 0;
      return;
    }

    // the pointer resting on the cat: a slow blink, then a purr
    if (mouse && hovering) {
      if (!hoverBlinked && stillT > 0.5 && (!act || (act.pri <= 1 && !act.click))) { hoverBlinked = true; interruptWalkFree(); begin('slowH'); }
      else if (hoverT >= 1.5 && (!act || (act.pri <= 1 && act.name !== 'slowH' && !act.click))) { interruptWalkFree(); act = null; enterPurr(); return; }
    }

    // nothing running: the idle clock, and the random scheduler
    if (!act && mode === 'sit') {
      // away from its place and nothing to do: walk home, before anything else (a sleep or the next behaviour starts from home)
      homeWait -= dt;
      if (homeWait <= 0 && Math.abs(bg.walkX) > 2 && !bg.walking) { if (begin('home')) return; homeWait = 4; }
      idle += dt;
      if (idle >= idleLimit && !forced) { begin('sleepIn'); return; }
      if (!hovering) { pick -= dt; if (pick <= 0) { pick = rnd(5, 12); choose(); } }
    } else if (act) idle += dt;                  // the clock runs through a behaviour too: 5 s without input, and the sleep starts as soon as it ends
  });
  // the pointer settling on the cat while it walks: it stops where it is
  function interruptWalkFree() { if (act && act.plan && !act.click) { act = null; bg.stopWalk(); } }

  function choose() {
    let pool = PICKS.filter(([n]) => n !== last);
    for (let tries = 0; tries < 4; tries++) {
      let sum = 0; pool.forEach((p) => { sum += p[1]; });
      let k = Math.random() * sum, name = pool[0][0]; for (const [n, w] of pool) { k -= w; if (k <= 0) { name = n; break; } }
      if (request(name)) { last = name; sched.push(name); return; }
      pool = pool.filter(([n]) => n !== name);                      // it could not start (a walk with no room): try another
      if (!pool.length) return;
    }
  }

  paintAria();

  // forced behaviours for screenshots and checks
  function force(name, opts = {}) {
    if (!canAnimate()) return false;
    holdForced = false; act = null; mode = 'sit'; bg.stopWalk(); bg.ball.release();
    if (name === 'sit') { go('sit'); hide(); return true; }
    if (name === 'sleep') { mode = 'sleep'; go('sleep'); zT = 1.0; paintAria(); return true; }
    if (name === 'purr') { holdForced = true; enterPurr(); return true; }
    if (name === 'walkL' || name === 'walkR') return begin('walk', { dir: name === 'walkL' ? 'L' : 'R' });
    if (BEH[name] || name === 'walk' || name === 'home') { return begin(name, { hold: name === 'loaf', ...opts }); }
    return false;
  }
  const brain = {
    force, poke, picks, sched, get state() { return act ? act.name : mode; }, get phase() { return act && act.play ? act.play.phase : ''; }, say: (s, ms) => show(s, (ms || 1800) / 1000), get idle() { return idle; }, get last() { return last; },
    names: ['sit', 'stare', 'slow', 'look', 'groom', 'yawn', 'stretch', 'loaf', 'play', 'purr', 'meow', 'startled', 'walk', 'sleep'],
    // debug: jump straight to a key pose (no blend), for looking at it
    lab(pose) { act = null; mode = 'sit'; pick = 1e9; idle = -1e9; bg.stopWalk(); bg.snapPose(pose); },
  };
  if (forced) brain.applyForced = () => force(forced);
  return brain;
}

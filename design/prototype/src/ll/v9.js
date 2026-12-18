// The loader: a design editor builds the logo, and then deletes it. The film opens on a droplet that falls from the top edge to the middle, squashes on a surface that sends dithered ripples
// out, wobbles, and swells into the 400 unit cell (squash and stretch, a slight overshoot). A pixel cursor then builds the mark: it clicks the cell (a selection box with handles), Alt-drags
// copies out of it (a "+" badge, an ALT DRAG chip, Red smart guides with a live distance label that snaps to 0), selects two cells with a marquee and drags the pair up as a group, and
// switches to the pen to cut each 45 degree chamfer. As the second cut completes the logo, the dithered field sinks to plain Black (0.55 s, its density falling through the Bayer threshold), the hands come off
// (the cursor leaves the frame) and the finished logo is held for 0.8 s on plain Black. Then the whole logo fades out as one piece (its opacity, 0.8 s, sine.inOut), with no effect on it.
// The film ends on empty Black (0.35 s of it), and the rift opens from the middle.
// Everything is a function of the timeline's time (the cursor, the overlays) or a tween of a state (the cells, the camera), so it can be seeked. All drawing is in DEVICE pixels.
import { gsap } from '../engine.js';
import { clamp, lerp, col, mixc, PIECES, LOGO, text, textW, ditherCell, hash, BAYER8, GROUND } from './core.js';
import { pmat, setM, cutPoly, ditherMask, Ground } from './lock.js';

const SEED = 2;
const SLOT = PIECES.map((p) => [p.x, p.y]);
const EZ = {}; const ez = (n) => EZ[n] || (EZ[n] = gsap.parseEase(n));

// ---- the schedule, in seconds
const T = {
  hang: 0.02, fall: 0.42, hit: 0.96, ex0: 1.3, ex1: 1.75,                                  // the droplet: hangs, lets go, hits, swells into the cell
  enter: [1.35, 1.8], click: 1.88,                                                          // the cursor comes in and selects the cell
  pen1: { a: 3.4, b: 3.6, cut: 3.62 }, pen2: { a: 5.16, b: 5.28, cut: 5.3 },               // the two chamfers
  away: [5.36, 5.8],                                                                        // the hands come off: the cursor leaves the frame
  hold: [5.85, 6.65],                                                                       // the finished logo, still (0.8 s), on plain Black
  fade: [6.65, 7.45],                                                                       // the exit: the whole logo's opacity falls to 0 as one piece, sine.inOut
  sink: [5.3, 5.85],                                                                        // the field's density falls to Black as the second cut completes the logo, and is gone when the hold starts
};

// the alt-drags: each copy comes out of its parent's slot and glides to its own (the same tween moves the piece and the cursor, so they never part)
const DR = [
  { ids: [3], par: [2], t0: 1.98, t1: 2.28, ease: 'power3.out' },
  { ids: [1], par: [2], t0: 2.4, t1: 2.66, ease: 'expo.out' },
  { ids: [4], par: [1], t0: 2.7, t1: 2.92, ease: 'expo.out' },
  { ids: [0], par: [1], t0: 3.02, t1: 3.24, ease: 'expo.out' },
  { ids: [5, 6], par: [2, 3], t0: 4.1, t1: 4.6, ease: 'power2.inOut', group: true },
  { ids: [7], par: [6], t0: 4.64, t1: 4.82, ease: 'expo.out' },
  { ids: [8], par: [7], t0: 4.86, t1: 5.04, ease: 'expo.out' },
];
// the pen: piece, the two ends of the cut in the cell's own units, the times of the two clicks and of the cut, the direction the cut-off half drifts
const PEN = [
  { i: 1, A: [0, 400], B: [400, 0], ...T.pen1, dir: [-1, -1], cutP: [-1, -1, -400], t0: 3.26, t1: 3.8 },
  { i: 7, A: [0, 0], B: [400, 400], ...T.pen2, dir: [1, -1], cutP: [1, -1, 0], t0: 5.06, t1: 5.44 },
];
const MARQUEE = { t0: 3.88, t1: 4.04, A: [390, 780], B: [1210, 1220] };

T.rest = T.fade[1] + 0.35;                                                                 // empty Black, then the rift

const SELS = [[1.88, 1.98, [2]], [1.98, 2.38, [3]], [2.38, 2.99, [1]], [2.99, 3.02, [1]], [3.02, 3.26, [0]], [4.04, 4.1, [2, 3]], [4.1, 4.64, [5, 6]], [4.64, 4.86, [7]], [4.86, 5.06, [8]]];
const CHIPS = [[1.9, 3.28, 'ALT', 'DRAG'], [3.26, 3.8, 'P', 'PEN'], [3.84, 4.08, 'V', 'SELECT'], [4.08, 5.06, 'ALT', 'DRAG'], [5.06, 5.42, 'P', 'PEN']];
const PLUS = [[1.98, 3.26], [4.08, 5.06]];                                                  // Alt is down: the cursor carries a "+"
const KINDS = [[1.35, 'arrow'], [3.26, 'pen'], [3.78, 'arrow'], [5.06, 'pen'], [5.38, 'arrow'], [T.away[1], 'none']];
const MARQUEES = [MARQUEE];
const CLICKS = [T.click, PEN[0].a, PEN[0].b, PEN[1].a, PEN[1].b];

export default function create(env) {
  const S = { z: 1.75, r: 0, fx: 600, fy: 1000, fd: 0, fr: 0, lo: 1 };      // lo: the logo's opacity (it falls to 0 in the exit)
  const P = PIECES.map((p, i) => ({ a: 0, ox: 0, oy: 0, c: i === SEED ? 1 : 0, cut: p.wedge ? 0 : 1 }));
  const ground = new Ground();
  for (const d of DR) d.ids.forEach((i, k) => { P[i].ox = SLOT[d.par[k]][0] - SLOT[i][0]; P[i].oy = SLOT[d.par[k]][1] - SLOT[i][1]; });
  const ORDER = [SEED, ...DR.flatMap((d) => d.ids)];                                       // oldest first: a copy is drawn on top of the cell it was dragged from

  const mp = (M, x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  const level = (M) => Math.abs(M[1]) < 1e-6 && Math.abs(M[2]) < 1e-6;
  const camM = (L) => pmat(L.cx, L.cy, L.k * S.z, S.r, S.fx, S.fy);

  // ---- the cursor's path: a list of moves, each from the end of the one before; points are functions of the camera, so the cursor stays glued to the cells it holds
  const W = (x, y) => (M) => mp(M, x, y), SF = (fx, fy) => (M, L) => [fx * L.Wd, fy * L.Hd], gp = (i) => W(SLOT[i][0] + 250, SLOT[i][1] + 240);
  const pen = (e, k) => W(SLOT[e.i][0] + e[k][0], SLOT[e.i][1] + e[k][1]);
  const CS = [{ t0: T.enter[0], t1: T.enter[1], from: SF(1.07, -0.1), to: gp(SEED), ease: 'expo.out' }];
  const mv = (t0, t1, to, ease = 'expo.out') => CS.push({ t0, t1, to, ease });
  mv(DR[0].t0, DR[0].t1, gp(3), DR[0].ease); mv(2.28, 2.38, gp(2)); mv(DR[1].t0, DR[1].t1, gp(1), DR[1].ease);
  mv(DR[2].t0, DR[2].t1, gp(4), DR[2].ease); mv(2.92, 3.0, gp(1)); mv(DR[3].t0, DR[3].t1, gp(0), DR[3].ease);
  mv(PEN[0].t0, PEN[0].a - 0.04, pen(PEN[0], 'A')); mv(PEN[0].a + 0.02, PEN[0].b - 0.02, pen(PEN[0], 'B'), 'power3.out');
  mv(MARQUEE.t0 - 0.12, MARQUEE.t0, W(...MARQUEE.A)); mv(MARQUEE.t0, MARQUEE.t1, W(...MARQUEE.B), 'power2.out'); mv(MARQUEE.t1, DR[4].t0 - 0.02, gp(3));
  mv(DR[4].t0, DR[4].t1, gp(6), DR[4].ease); mv(DR[5].t0, DR[5].t1, gp(7), DR[5].ease); mv(DR[6].t0, DR[6].t1, gp(8), DR[6].ease);
  mv(PEN[1].t0, PEN[1].a - 0.02, pen(PEN[1], 'A')); mv(PEN[1].a + 0.02, PEN[1].b - 0.02, pen(PEN[1], 'B'), 'power3.out');
  mv(T.away[0], T.away[1], SF(1.08, 0.62), 'power3.in');                                    // the hands come off
  const cursorAt = (t, M, L) => {
    let k = -1; for (let j = 0; j < CS.length; j++) { if (CS[j].t0 <= t) k = j; else break; }
    if (k < 0) return CS[0].from(M, L);
    const s = CS[k], to = s.to(M, L); if (t >= s.t1) return to;
    const from = s.from ? s.from(M, L) : CS[k - 1].to(M, L), f = ez(s.ease)((t - s.t0) / (s.t1 - s.t0));
    return [lerp(from[0], to[0], f), lerp(from[1], to[1], f)];
  };
  const inWin = (t, w) => t >= w[0] && t < w[1];
  const fadeWin = (t, t0, t1, d = 0.07) => clamp((t - t0) / d, 0, 1) * clamp((t1 - t) / d, 0, 1);
  const kindAt = (t) => { let k = 'none'; for (const [t0, kind] of KINDS) if (t >= t0) k = kind; return k; };

  // ---- the opening: the droplet and its ripples
  function ring(g, L, cx, cy, rx, ratio, thick, dens, color) {
    if (dens <= 0.01) return; const cell = ditherCell(L), R1 = rx + thick / 2, R0 = Math.max(0, rx - thick / 2), j0 = Math.floor((cy - R1 * ratio) / cell), j1 = Math.ceil((cy + R1 * ratio) / cell), p = new Path2D();
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5) * cell, dy = (y - cy) / ratio; if (Math.abs(dy) >= R1) continue;
      const x1 = Math.sqrt(R1 * R1 - dy * dy), x0 = Math.abs(dy) < R0 ? Math.sqrt(R0 * R0 - dy * dy) : 0, row = BAYER8[((j % 8) + 8) % 8];
      for (const sg of [-1, 1]) {
        const a = sg > 0 ? cx + x0 : cx - x1, b = sg > 0 ? cx + x1 : cx - x0, i0 = Math.floor(a / cell), i1 = Math.ceil(b / cell); let run = -1;
        for (let i = i0; i <= i1; i++) {
          const xc = (i + 0.5) * cell, on = i < i1 && xc >= a && xc <= b && dens > row[((i % 8) + 8) % 8];
          if (on) { if (run < 0) run = i; } else if (run >= 0) { p.rect(run * cell, j * cell, (i - run) * cell, cell); run = -1; }
        }
      }
    }
    g.fillStyle = color; g.fill(p);
  }
  // a pixel-stepped blob: from a droplet (tear 1) or a round blob (tear 0) to the square cell (u 1); rows of one dither cell, edges on the cell grid until it is a square
  function blob(g, L, cx, cy, w, h, tear, u, color) {
    const cell = ditherCell(L), n = Math.max(2, Math.round(h / cell)), y0 = cy - h / 2; g.fillStyle = color;
    for (let r = 0; r < n; r++) {
      const v = (r + 0.5) / n, ell = Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)), tr = v < 0.62 ? Math.pow(v / 0.62, 1.7) : Math.sqrt(Math.max(0, 1 - ((v - 0.62) / 0.38) ** 2));
      let half = (lerp(lerp(ell, tr, tear), 1, u) * w) / 2;
      if (u >= 0.999) half = w / 2; else if (half > 0.05 * cell) half = Math.max(cell / 2, Math.round((half * 2) / cell) * (cell / 2)); else continue;
      const a = Math.round(y0 + (r * h) / n), b = Math.round(y0 + ((r + 1) * h) / n);
      g.fillRect(Math.round(cx - half), a, Math.round(cx + half) - Math.round(cx - half), b - a);
    }
  }
  // ---- the opening. A droplet hangs from the top edge (it swells, wobbles), lets go (a slow start, then a drop that quickens and stretches with its speed, the camera pushing in), hits the
  // ground (a flat squash, a rebound, splash droplets that arc out and fall back, a tiny camera kick) and, still rebounding, swells into the cell in one motion. Rings run out over a dithered
  // ground: each is bright Red at its leading edge and decays to dim, fades with distance, and shifts the Bayer pattern of the ground as it passes.
  const ssm = (x) => x * x * (3 - 2 * x);
  const D0 = (L) => 0.46 * 1.75 * L.C;                                                      // the droplet's width: 0.46 of the cell it becomes
  const GY = (L) => L.cy + 0.28 * D0(L);                                                    // the ground the droplet lands on
  const spring = (tp) => 1 + 0.8 * Math.exp(-tp / 0.18) * Math.cos(2 * Math.PI * 2.8 * tp);   // the width of the blob after the squash: 1.8, then a taller rebound, then round
  const FLAT = 0.07, FALLEND = { w: 0.72, h: 2.08 };                                         // the squash takes 0.07 s; the droplet's size at the end of the fall, in droplet widths
  const dropShape = (t, L) => {                                                              // the opening droplet as a function of time (pre-camera pixels)
    const D = D0(L), S0 = 1.75 * L.C, yg = GY(L);
    if (t < T.hang || t >= T.ex1) return null;
    if (t < T.fall) {                                                                        // hanging from the top edge: the bulb swells, the tip stays at the edge, it jiggles
      const f = (t - T.hang) / (T.fall - T.hang), e = ez('power2.out')(f), wob = Math.sin(2 * Math.PI * 9 * (t - T.hang)) * Math.sin(Math.PI * f);
      const h = D * (0.35 + 0.95 * e) * (1 + 0.07 * wob), w = D * (0.4 + 0.5 * e) * (1 - 0.05 * wob); return { cx: L.cx, cy: 0.44 * h, w, h, tear: 1, u: 0, mode: 'hang' };
    }
    if (t < T.hit) {                                                                         // the fall: power3.in, stretching with the speed (3 f squared)
      const f = (t - T.fall) / (T.hit - T.fall), e = ez('power3.in')(f), v = 3 * f * f, h = 1.3 * D * (1 + 0.2 * v), w = D * (0.9 - 0.06 * v);
      return { cx: L.cx, cy: lerp(0.572 * D, yg - (1.3 * D * 1.6) / 2, e), w, h, tear: 1, u: 0, mode: 'fall', f, v };
    }
    const tau = t - T.hit, sx = spring(Math.max(0, tau - FLAT)); let w, h, tear = 0, u = 0;
    if (tau < FLAT) { const a = ez('expo.out')(tau / FLAT); w = lerp(FALLEND.w * D, 1.8 * D, a); h = lerp(FALLEND.h * D, D / 1.8, a); tear = 1 - a; }
    else { w = D * sx; h = D / sx; }
    let cy = yg - h / 2;
    if (t >= T.ex0) {                                                                        // the swell grows out of the rebound: the spring fades as the blob squares up
      const f = (t - T.ex0) / (T.ex1 - T.ex0); u = ssm(clamp(f * 1.6, 0, 1)); const sxe = 1 + (sx - 1) * (1 - u), ss = lerp(1, S0 / D, ez('back.out(1.7)')(f));
      w = D * sxe * ss; h = (D / sxe) * ss; cy = lerp(yg - h / 2, L.cy, ssm(f));
    }
    return { cx: L.cx, cy, w, h, tear, u, mode: 'land' };
  };
  const opCam = (t, L) => {                                                                  // a push in as the droplet nears the ground, then a damped kick and a tiny shake (whole pixels)
    let z = 1, dx = 0, dy = 0;
    if (t >= T.fall && t < T.hit) { const f = (t - T.fall) / (T.hit - T.fall); z = 1 + 0.05 * f * f; }
    else if (t >= T.hit && t < T.hit + 0.72) {
      const tau = t - T.hit; z = 1 + 0.05 * Math.exp(-tau / 0.12) * Math.cos(2 * Math.PI * 3 * tau);
      dy = Math.round(-0.012 * L.Hd * Math.exp(-tau / 0.09) * Math.cos(2 * Math.PI * 6 * tau)); dx = Math.round(0.004 * L.Wd * Math.exp(-tau / 0.1) * Math.sin(2 * Math.PI * 7 * tau));
    }
    return { z, dx, dy };
  };
  const RIP = [{ d: 0, dur: 1.55, r: 0.56, e: 'power2.out' }, { d: 0.17, dur: 1.3, r: 0.4, e: 'expo.out' }, { d: 0.36, dur: 1.05, r: 0.27, e: 'power3.out' }];
  function drawField(g, L, t, c) {
    const tau = t - T.hit; if (tau < 0 || t > 2.5) return;
    const cell = ditherCell(L), yg = GY(L), ratio = 0.34, base = Math.min(L.Wd, L.Hd * 1.1) * (L.portrait ? 1.3 : 1.1), Rmax = 0.56 * base, sg = 3.2 * cell;
    const dens0 = 0.15 * ssm(clamp(tau / 0.2, 0, 1)) * (1 - ssm(clamp((t - 1.8) / 0.65, 0, 1)));
    const rings = RIP.map((r) => { const f = (tau - r.d) / r.dur; if (f <= 0 || f >= 1) return null; const R = lerp(0.05, 1, ez(r.e)(f)) * r.r * base; return { R, e: Math.pow(1 - R / (r.r * base), 1.2) }; }).filter(Boolean);
    const sxs = Rmax * c.z, i0 = Math.max(0, Math.floor((L.cx + c.dx - sxs) / cell) - 3), i1 = Math.min(Math.ceil(L.Wd / cell), Math.ceil((L.cx + c.dx + sxs) / cell) + 3);
    const sys = Rmax * ratio * c.z, j0 = Math.max(0, Math.floor((L.cy + (yg - L.cy) * c.z + c.dy - sys) / cell) - 3), j1 = Math.min(Math.ceil(L.Hd / cell), Math.ceil((L.cy + (yg - L.cy) * c.z + c.dy + sys) / cell) + 3);
    const pr = new Path2D(), pd = new Path2D();
    for (let j = j0; j < j1; j++) {
      const y = L.cy + (((j + 0.5) * cell - c.dy - L.cy) / c.z), dy = (y - yg) / ratio;
      for (let i = i0; i < i1; i++) {
        const x = L.cx + (((i + 0.5) * cell - c.dx - L.cx) / c.z), dx = x - L.cx, q = Math.hypot(dx, dy); if (q > Rmax && !rings.length) continue;
        let di = 0, dj = 0, lead = 0, front = 0;
        for (const r of rings) {
          const dl = q - r.R, a = Math.abs(dl); if (a > 9 * sg) continue;
          const win = Math.exp(-((dl / (3 * sg)) ** 2)), ph = Math.sin((dl / sg) * 1.5);
          dj += Math.round(2.4 * r.e * win * ph); di += Math.round(1.4 * r.e * win * Math.cos((dl / sg) * 1.5) * Math.sign(dx));
          const pf = dl > 0 ? Math.exp(-((dl / (0.55 * sg)) ** 2)) : Math.exp(dl / (2.4 * sg)), ld = r.e * pf; if (ld > lead) lead = ld; if (dl > -0.8 * sg && dl < 0.8 * sg && r.e > 0.3 && ld > front) front = ld;
        }
        const dens = q < Rmax ? dens0 * (1 - ssm(q / Rmax)) : 0, bj = (((j + dj) % 8) + 8) % 8, bi = (((i + di) % 8) + 8) % 8, th = BAYER8[bj][bi];
        if (front > 0.2 && front > BAYER8[((j % 8) + 8) % 8][((i % 8) + 8) % 8]) pr.rect(i * cell, j * cell, cell, cell);
        else if ((lead > 0.05 && lead * 0.8 > th) || dens > th) pd.rect(i * cell, j * cell, cell, cell);
      }
    }
    g.fillStyle = col('redDim'); g.fill(pd); g.fillStyle = col('red'); g.fill(pr);
  }
  const SPL = Array.from({ length: 11 }, (_, k) => ({ vx: (hash(k * 7 + 1) - 0.5) * 2 * 2.6, vy: 2.3 + 2 * hash(k * 7 + 2), x0: (hash(k * 7 + 3) - 0.5) * 0.7, s: 2 + Math.floor(hash(k * 7 + 4) * 2), d: 0.03 * hash(k * 7 + 5) }));
  function drawSplash(g, L, t, c) {                                                          // pixel droplets thrown up by the impact, in arcs under gravity; each lands in the ground and is gone
    const tau = t - T.hit - 0.03; if (tau <= 0) return; const D = D0(L), cell = ditherCell(L), yg = GY(L), G = 9; g.fillStyle = col('white');
    for (const p of SPL) {
      const tt = tau - p.d, life = (2 * p.vy) / G; if (tt <= 0 || tt >= life + 0.06) continue;
      const x = L.cx + (p.x0 + p.vx * Math.min(tt, life)) * D, y = yg - Math.max(0, p.vy * tt - 0.5 * G * tt * tt) * D, sz = cell * (tt > life ? 1 : p.s);
      const X = Math.round((L.cx + (x - L.cx) * c.z + c.dx) / cell) * cell, Y = Math.round((L.cy + (y - L.cy) * c.z + c.dy) / cell) * cell; g.fillRect(X - sz / 2, Y - sz / 2, sz, sz);
    }
  }
  function streak(g, L, X, tip, len, hw, gain) {                                             // a speed streak above a falling thing: dither, longer and brighter the faster it goes
    const cell = ditherCell(L); if (len < cell) return; g.fillStyle = col('line');
    for (let j = Math.floor((tip - len) / cell); j < Math.floor(tip / cell); j++) { const y = (j + 0.5) * cell, a = (1 - (tip - y) / len) * gain, row = BAYER8[((j % 8) + 8) % 8];
      for (let i = Math.floor((X - hw) / cell); i <= Math.ceil((X + hw) / cell); i++) if (a > row[((i % 8) + 8) % 8]) g.fillRect(i * cell, j * cell, cell, cell); }
  }
  function drawOpening(g, L, t, blobToo) {
    const c = opCam(t, L), cell = ditherCell(L); drawField(g, L, t, c); if (!blobToo) return;
    const d = dropShape(t, L); if (!d) return; const X = L.cx + (d.cx - L.cx) * c.z + c.dx, Y = L.cy + (d.cy - L.cy) * c.z + c.dy, w = d.w * c.z, h = d.h * c.z;
    if (d.mode === 'fall') streak(g, L, X, Y - h / 2, 0.7 * h * d.v, w * 0.14, 0.1 * d.v);
    blob(g, L, X, Y, w, h, d.tear, d.u, col('white')); drawSplash(g, L, t, c);
  }

  // ---- the cells (as in v6, oldest first); sx and sy scale a cell about its middle, dx and dy move it (world units)
  function drawPiece(g, M, i, color, snap, sx = 1, sy = sx, dx = 0, dy = 0) {
    const pc = PIECES[i], p = P[i]; let poly = [[0, 0], [400, 0], [400, 400], [0, 400]];
    if (pc.wedge && p.cut < 1) poly = pc.id === 'bl' ? cutPoly(poly, 1, 1, 400 * p.cut) : cutPoly(poly, -1, 1, -400 + 400 * p.cut);
    else if (pc.wedge) poly = pc.id === 'bl' ? [[0, 400], [400, 0], [400, 400]] : [[0, 0], [400, 400], [0, 400]];
    const wx = pc.x + p.ox + dx, wy = pc.y + p.oy + dy; g.beginPath();
    poly.forEach((q, n) => { const X = wx + 200 + (q[0] - 200) * sx, Y = wy + 200 + (q[1] - 200) * sy; let x = M[0] * X + M[2] * Y + M[4], y = M[1] * X + M[3] * Y + M[5]; if (snap) { x = Math.round(x); y = Math.round(y); } n ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.closePath(); g.globalAlpha = p.a < 1 ? p.a : 1; g.fillStyle = color; g.fill();
    if (!snap) { g.lineWidth = 1; g.strokeStyle = color; g.stroke(); }
    g.globalAlpha = 1;
  }
  function drawMark(g, L, M) {
    if (S.lo <= 0.001) return;
    const snap = level(M);
    if (snap && PIECES.every((_, i) => P[i].a > 0 && Math.abs(P[i].ox) + Math.abs(P[i].oy) < 0.01 && P[i].c > 0.999 && P[i].cut > 0.999)) { setM(g, M); g.globalAlpha = S.lo; g.fillStyle = col('white'); g.fill(LOGO); g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0); return; }   // the finished mark is one shape, so the fade is one even opacity
    for (const i of ORDER) {
      if (P[i].a <= 0) continue;
      drawPiece(g, M, i, P[i].c >= 0.999 ? col('white') : mixc('red', 'white', P[i].c), snap);
    }
  }
  // ---- the editor's marks
  const px1 = (L) => L.lw;
  function line(g, L, a, b, color, w = 1) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = w * L.lw; g.strokeStyle = color; g.stroke(); }
  function box(g, L, M, ids) {                                                              // selection: an Orange outline, four handles, a size label
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const i of ids) { const x = SLOT[i][0] + P[i].ox, y = SLOT[i][1] + P[i].oy; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 400); y1 = Math.max(y1, y + 400); }
    const sn = level(M), q = [mp(M, x0, y0), mp(M, x1, y0), mp(M, x1, y1), mp(M, x0, y1)].map((p) => (sn ? [Math.round(p[0]) + 0.5, Math.round(p[1]) + 0.5] : p));
    g.beginPath(); q.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.lineWidth = L.lw; g.strokeStyle = col('orange'); g.stroke();
    const hs = L.u(L.narrow ? 6 : 7); g.lineWidth = L.lw;
    for (const p of q) { const x = Math.round(p[0] - hs / 2), y = Math.round(p[1] - hs / 2); g.fillStyle = col('orange'); g.fillRect(x, y, hs, hs); g.strokeStyle = col('black'); g.strokeRect(x + 0.5, y + 0.5, hs - 1, hs - 1); }
    const sz = L.u(L.narrow ? 8 : 9), lab = `${Math.round(x1 - x0)} X ${Math.round(y1 - y0)}`, tw = textW(g, lab, sz, 0), cx = (q[2][0] + q[3][0]) / 2, by = Math.max(q[2][1], q[3][1]) + hs + L.u(6);
    g.fillStyle = col('orange'); g.fillRect(Math.round(cx - tw / 2 - L.u(4)), Math.round(by), Math.round(tw + L.u(8)), sz + L.u(6)); text(g, lab, cx, by + sz + L.u(2), sz, col('black'), 'center', 0);
  }
  function guides(g, L, M, t) {                                                             // Red smart guides: a live distance to the snap point, then the aligned edges
    for (const d of DR) {
      if (t < d.t0 - 0.02 || t > d.t1 + 0.3) continue; const i = d.ids[0], horiz = Math.abs(SLOT[i][0] - SLOT[d.par[0]][0]) > 0.5, off = Math.hypot(P[i].ox, P[i].oy), red = col('red');
      if (t <= d.t1 && off > 6) {
        const a = mp(M, SLOT[i][0] + P[i].ox + 200, SLOT[i][1] + P[i].oy + 200), b = mp(M, SLOT[i][0] + 200, SLOT[i][1] + 200), tk = L.u(5), nx = horiz ? 0 : 1, ny = horiz ? 1 : 0;
        line(g, L, a, b, red); for (const p of [a, b]) line(g, L, [p[0] - nx * tk, p[1] - ny * tk], [p[0] + nx * tk, p[1] + ny * tk], red);
        const lab = String(Math.round(off / 10) * 10), sz = L.u(L.narrow ? 8 : 9), tw = textW(g, lab, sz, 0), mx = (a[0] + b[0]) / 2 + (horiz ? 0 : L.u(14)), my = (a[1] + b[1]) / 2 - (horiz ? L.u(14) : 0);
        const px = Math.round(mx - tw / 2 - L.u(4)), py = Math.round(my - sz - L.u(2)), pw = Math.round(tw + L.u(8)), ph = sz + L.u(6);
        g.fillStyle = col('black'); g.fillRect(px, py, pw, ph); g.lineWidth = L.lw; g.strokeStyle = red; g.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1); text(g, lab, mx, my + L.u(1), sz, red, 'center', 0);
      }
      if (t > d.t1 - 0.05) {
        const al = clamp(1 - (t - d.t1) / 0.28, 0, 1); if (al <= 0) continue;
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; d.ids.forEach((j, k) => { for (const q of [j, d.par[k]]) { x0 = Math.min(x0, SLOT[q][0]); y0 = Math.min(y0, SLOT[q][1]); x1 = Math.max(x1, SLOT[q][0] + 400); y1 = Math.max(y1, SLOT[q][1] + 400); } });
        const c = col('red', al); if (horiz) for (const y of [y0, y1]) line(g, L, mp(M, x0 - 70, y), mp(M, x1 + 70, y), c); else for (const x of [x0, x1]) line(g, L, mp(M, x, y0 - 70), mp(M, x, y1 + 70), c);
      }
    }
  }
  function drawPen(g, L, M, t, cur) {
    const red = col('red'), hs = L.u(L.narrow ? 6 : 7);
    for (const e of PEN) {
      if (t < e.a || t > e.cut + 0.3) continue; const A = mp(M, SLOT[e.i][0] + e.A[0], SLOT[e.i][1] + e.A[1]), B = mp(M, SLOT[e.i][0] + e.B[0], SLOT[e.i][1] + e.B[1]), al = t > e.cut ? clamp(1 - (t - e.cut) / 0.3, 0, 1) : 1;
      line(g, L, A, t < e.b ? cur : B, col('red', al), 2);
      for (const p of t < e.b ? [A] : [A, B]) { const x = Math.round(p[0] - hs / 2), y = Math.round(p[1] - hs / 2); g.fillStyle = col('red', al); g.fillRect(x, y, hs, hs); g.strokeStyle = col('black', al); g.lineWidth = L.lw; g.strokeRect(x + 0.5, y + 0.5, hs - 1, hs - 1); }
      if (t >= e.cut && t < e.cut + 0.3) {                                                  // the cut-off half drifts away and dissolves
        const f = (t - e.cut) / 0.3, sq = [[0, 0], [400, 0], [400, 400], [0, 400]], poly = cutPoly(sq, e.cutP[0], e.cutP[1], e.cutP[2]), dd = 70 * ez('power2.out')(f), n = Math.hypot(e.dir[0], e.dir[1]);
        const pts = poly.map((q) => mp(M, SLOT[e.i][0] + q[0] + (e.dir[0] / n) * dd, SLOT[e.i][1] + q[1] + (e.dir[1] / n) * dd)), cell = ditherCell(L);
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        ditherMask(g, cell, [Math.min(...xs) - cell, Math.min(...ys) - cell, Math.max(...xs) + cell, Math.max(...ys) + cell], 1 - f, () => { g.beginPath(); pts.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = col('white'); g.fill(); });
      }
    }
  }
  function drawMarquee(g, L, M, t, cur) {
    for (const q of MARQUEES) {
      if (t < q.t0 || t >= q.t1 + 0.1) continue; g.globalAlpha = Math.max(0.001, 1 - Math.max(0, t - q.t1) / 0.1); const A = mp(M, ...q.A), B = t < q.t1 ? cur : mp(M, ...q.B), x0 = Math.round(Math.min(A[0], B[0])), y0 = Math.round(Math.min(A[1], B[1])), x1 = Math.round(Math.max(A[0], B[0])), y1 = Math.round(Math.max(A[1], B[1])), cell = ditherCell(L);
      ditherMask(g, cell, [x0, y0, x1, y1], 0.16, () => { g.fillStyle = col('orange'); g.fillRect(x0, y0, x1 - x0, y1 - y0); });
      g.lineWidth = L.lw; g.strokeStyle = col('orange'); g.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0, y1 - y0); g.globalAlpha = 1;
    }
  }
  function clicks(g, L, M, t, cur) {
    for (const ct of CLICKS) {
      const f = (t - ct) / 0.26; if (f < 0 || f >= 1) continue;
      ring(g, L, Math.round(cur[0]), Math.round(cur[1]), lerp(L.u(4), L.u(22), ez('power2.out')(f)), 1, 1.6 * ditherCell(L), 1 - f, col('red'));
    }
  }
  function chip(g, L, cur, key, label) {
    const sz = L.u(L.narrow ? 10 : 12), tr = Math.round(sz * 0.1), pad = L.u(5), kw = textW(g, key, sz, tr) + L.u(8), lw = label ? textW(g, label, sz, tr) : 0, h = sz + L.u(10), w = pad + kw + (label ? L.u(6) + lw : 0) + pad;
    let x = Math.round(cur[0] + L.u(16)), y = Math.round(cur[1] + L.u(30)); x = clamp(x, L.u(6), L.Wd - w - L.u(6)); y = clamp(y, L.u(6), L.Hd - h - L.u(6));
    g.fillStyle = col('panel'); g.fillRect(x, y, w, h); g.lineWidth = L.lw; g.strokeStyle = col('line'); g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    const ky = y + L.u(4), kh = h - L.u(8); g.fillStyle = col('panel2'); g.fillRect(x + pad, ky, kw, kh); g.strokeStyle = col('inkMute'); g.strokeRect(x + pad + 0.5, ky + 0.5, kw - 1, kh - 1);
    text(g, key, x + pad + kw / 2, ky + kh - L.u(3), sz, col('white'), 'center', tr); if (label) text(g, label, x + pad + kw + L.u(6), ky + kh - L.u(3), sz, col('inkDim'), 'left', tr);
  }
  // the cursor sprites: filled cells of a bitmap, outlined in Black one cell wide
  const MASKS = {
    arrow: { hx: 0, hy: 0, rows: ['x', 'xx', 'xxx', 'xxxx', 'xxxxx', 'xxxxxx', 'xxxxxxx', 'xxxxxxxx', 'xxxxxxxxx', 'xxxxxxxxxx', 'xxxxxx', 'xxxxxx', 'xx xxx', 'x  xxx', '    xxx', '    xxx'] },
    pen: { hx: 0, hy: 11, rows: ['          xx', '         xxx', '        xxx ', '       xxx  ', '      xxx   ', '     xxx    ', '    xxxx    ', '   xxxxx    ', '  xxxxxx    ', ' xxxx xx    ', 'xxx         ', 'x           '] },
    text: { hx: 4, hy: 5, rows: ['xxxxxxxxx', 'xxxxxxxxx', '   xxx   ', '   xxx   ', '   xxx   ', '   xxx   ', '   xxx   ', '   xxx   ', '   xxx   ', '   xxx   '] },
    plus: { hx: 0, hy: 0, rows: ['  x  ', '  x  ', 'xxxxx', '  x  ', '  x  '] },
  };
  const SPR = {};
  function sprite(kind) {
    if (SPR[kind]) return SPR[kind]; const m = MASKS[kind], on = new Set(), fill = new Path2D(), out = new Path2D();
    m.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'x') { on.add(`${x},${y}`); fill.rect(x, y, 1, 1); } }));
    const seen = new Set(); for (const k of on) { const [x, y] = k.split(',').map(Number); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = `${x + dx},${y + dy}`; if (!on.has(q) && !seen.has(q)) { seen.add(q); out.rect(x + dx, y + dy, 1, 1); } } }
    return (SPR[kind] = { fill, out, hx: m.hx, hy: m.hy });
  }
  function cursor(g, L, cur, kind, plus) {
    if (kind === 'none') return; const cu = Math.max(2, L.u(L.narrow ? 1.5 : 2)), x = Math.round(cur[0]), y = Math.round(cur[1]);
    const draw = (k, ox, oy) => { const s = sprite(k); g.setTransform(cu, 0, 0, cu, x + ox * cu - s.hx * cu, y + oy * cu - s.hy * cu); g.fillStyle = col('black'); g.fill(s.out); g.fillStyle = col('white'); g.fill(s.fill); g.setTransform(1, 0, 0, 1, 0, 0); };
    draw(kind, 0, 0); if (plus && kind === 'arrow') draw('plus', 9, 11);
  }

  return {
    resize(L) { ground.resize(L); },
    draw(g, L, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.fillStyle = col('black'); g.fillRect(0, 0, L.Wd, L.Hd);
      if (S.fd > 0.001) { const R = Math.hypot(L.Wd, L.Hd) / 2; ground.paint(g, t, (x, y) => S.fd * clamp((S.fr - Math.hypot(x - L.cx, y - L.cy) / R) / 0.3, 0, 1)); }
      const M = camM(L), cur = cursorAt(t, M, L);
      if (t < 2.6) drawOpening(g, L, t, t < T.ex1);
      if (t >= T.ex1) drawMark(g, L, M);
      if (t >= T.ex1) {
        guides(g, L, M, t);
        for (const [t0, t1, ids] of SELS) if (t >= t0 && t < t1) { g.globalAlpha = Math.max(0.001, fadeWin(t, t0, t1, 0.045)); box(g, L, M, ids); g.globalAlpha = 1; }
        drawPen(g, L, M, t, cur); drawMarquee(g, L, M, t, cur);
      }
      clicks(g, L, M, t, cur);
      const kind = kindAt(t), plus = PLUS.some((w) => inWin(t, w));
      for (const [t0, t1, key, label] of CHIPS) if (t >= t0 && t < t1) { g.globalAlpha = Math.max(0.001, fadeWin(t, t0, t1, 0.09)); chip(g, L, cur, key, label); g.globalAlpha = 1; }
      cursor(g, L, cur, kind, plus);
    },
    final(g, L) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = col('black'); g.fillRect(0, 0, L.Wd, L.Hd); },
    build(tl) {
      const to = (o, v, at) => tl.to(o, v, at);
      // ---- the cells: each alt-drag spawns its copy in its parent's place and glides it home; Red while it is made, White after it lands
      tl.set(P[SEED], { a: 1 }, T.ex1);
      for (const d of DR) d.ids.forEach((i) => {
        to(P[i], { a: 1, duration: 0.09, ease: 'sine.out' }, d.t0); to(P[i], { ox: 0, oy: 0, duration: d.t1 - d.t0, ease: d.ease }, d.t0); to(P[i], { c: 1, duration: 0.35, ease: 'sine.inOut' }, d.t1 + 0.04);
      });
      for (const e of PEN) tl.set(P[e.i], { cut: 1 }, e.cut);
      // ---- the camera follows the work: a pan to the first copy, to the left side, a punch in for the first cut with one 3 degree tilt, a pull back for the group move, a settle on the mark
      to(S, { z: 1.7, fx: 800, duration: 0.45, ease: 'sine.inOut' }, 1.95);
      to(S, { z: 1.5, fx: 600, duration: 0.7, ease: 'sine.inOut' }, 2.4);
      to(S, { z: 2.0, fx: 250, duration: 0.3, ease: 'expo.out' }, 3.22);
      to(S, { r: -0.052, duration: 0.3, ease: 'expo.out' }, 3.58); to(S, { r: 0, duration: 0.9, ease: 'sine.inOut' }, 3.9);
      to(S, { z: 1.4, fx: 800, fy: 800, duration: 0.78, ease: 'power2.inOut' }, 3.72);
      to(S, { z: 1, duration: 0.5, ease: 'power3.out' }, 5.3);
      // ---- the ground: a calm dither field spreads from the cell as the camera pulls back
      to(S, { fd: GROUND.fd, duration: 0.3, ease: 'sine.inOut' }, 2.2); to(S, { fr: GROUND.fr, duration: 1.7, ease: 'power2.out' }, 2.2);
      to(S, { fd: 0, duration: T.sink[1] - T.sink[0], ease: 'sine.inOut' }, T.sink[0]);                   // the logo is complete: the field sinks to plain Black, so the hold and the delete run on it
      // ---- the exit (on plain Black): after the hold the whole logo's opacity falls to 0, and the film ends on empty Black
      to(S, { lo: 0, duration: T.fade[1] - T.fade[0], ease: 'sine.inOut' }, T.fade[0]);
      return { rest: T.rest, pause: 0.05 };
    },
  };
}

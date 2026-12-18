// Pixel Transition, the PO's "Pixelated Rift", round 13: a CRACK, not a stretch. It starts at the exact centre of the cover (the logo's centre), on a grid of square blocks whose centre block
// is centred on the screen, so everything can be mirrored left to right.
//   1. THE CRACK (about 0.85 to 1.25 s): a thin, bright, jagged line, one block thick, runs outward from the centre to the left and to the right at once, in quick discrete zig-zag
//      segments (a segment appears in a few milliseconds, then the tip waits, now and then it stutters: two blocks, a pause, the rest). A few short branches fork off it. The right side
//      is the left one mirrored with small irregularities (a segment a block longer, a branch missing, a different pause). The line is white-hot when it appears and settles to orange,
//      with a red ember beside it now and then.
//   2. THE OPENING (to 3.7 to 4.4 s in all): behind the tip, 0.65 s after the crack passed a column, that column opens. The gap is not a smooth growth: chunks of cover (1 to 5 blocks
//      wide, 1 to 4 high, never longer) break off along the crack's edges, up and down, each chunk vanishing at once at its own moment, in loose bursts; the edge of the gap is therefore
//      ragged and never a curve, and the older middle is already wide while the ends are still hairline cracks. Every block still vanishes at once: nothing fades, scales, drifts or smears.
//   3. THE BURN: the lip of the gap is a band of heat a few blocks wide, read outward from the gap: white, orange, red, then the cover (unchanged from round 6: the edges flicker block by
//      block, the band opens up as its column ages, and a few blocks ahead of the fire glow like embers).
// One canvas 2D, whole device pixels. Round 16: the cover it breaks is the loader screen as it is when the visitor continues: the translucent dark veil (the live background shows through it; the
// blocks carry the same veil, so after the crack the same scene simply continues at full strength) with the loader's last frame on it, drawn into the rift's own bitmap by the loader
// (`paint`, ll/entry.js), and it starts at that moment (`after` is the promise that says when): the crack begins at the exact centre of the screen, in the middle of the panel. The rift itself
// is unchanged. Under reduced motion the cover fades within 200 ms. Prototype checks: ?rift=<ms or 0..1> freezes it, ?seed=<n> makes it repeatable, ?riftdir=v runs the crack up and down.
import { $, RM, rgb, rgba, css, rng, token } from './util.js';

const BLOCK = 12;                                  // css px, the square block
const COLS = { red: 'oklch(0.62 0.21 27)', orange: 'oklch(0.79 0.14 62)', white: '#EBE7DF' };
const BAND = { white: 1.9, orange: 4.2, red: 7 };    // outer edge of each colour, in blocks from the gap (jittered per block)
const FLICKER_MS = 110, FLICKER = 1.1, EMBER = 0.075;   // how often a block re-rolls its band edge, by how many blocks at most, the share of blocks ahead of the fire that glow
const LAG = 650;                                   // ms from the crack passing a column to that column opening
const AMP = 0.12, GAM = 1.55;                     // how far (of a column's opening time) a chunk's moment may stray, and how the opening speeds up (depth ~ time^(1/GAM))

const hash = (n) => { let h = Math.imul(n | 0, 374761393) ^ 0x9e3779b9; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, seed) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i * 31 + seed) * (1 - u) + hash((i + 1) * 31 + seed) * u; };
const smooth = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function playRift(onStart, { freeze = null, after = null, paint = null } = {}) {
  return new Promise((resolve) => {
    const cover = $('#cover');
    if (RM()) {
      cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished.then(() => { cover.remove(); resolve(); });
      onStart && onStart(); return;
    }
    const Q = new URLSearchParams(location.search);
    const vert = Q.get('riftdir') === 'v';
    // the cover's own box is the screen (it is fixed, inset 0), so its centre is the centre the logo is on
    const vw = cover.clientWidth || innerWidth, vh = cover.clientHeight || innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const Wd = Math.round(vw * dpr), Hd = Math.round(vh * dpr), bd = Math.round(BLOCK * dpr);
    // the grid: the centre block is centred on the screen, blocks run -nx..nx and -ny..ny from it (the outer ones may be cut by the edge)
    const nx = Math.ceil((Wd / 2 - bd / 2) / bd), ny = Math.ceil((Hd / 2 - bd / 2) / bd);
    const gx0 = Math.round(Wd / 2 - bd / 2) - nx * bd, gy0 = Math.round(Hd / 2 - bd / 2) - ny * bd;     // the left and top edge of block (-nx, -ny)
    const gx = (c) => gx0 + (c + nx) * bd, gy = (r) => gy0 + (r + ny) * bd;
    const NU = vert ? ny : nx, NV = vert ? nx : ny;      // blocks each side of the centre along the crack (u) and across it (v)
    const NC = 2 * NU + 1;
    const seed = Q.has('seed') ? +Q.get('seed') || 1 : (Math.random() * 1e9) | 0;
    const rand = rng(seed), sw = (rand() * 1000) | 0;

    // the pixel rectangle of blocks u (along), v0 <= v < v1 (across), clipped to the canvas; v0 and v1 may be infinite
    function rect(u, v0, v1) {
      let x0, x1, y0, y1;
      if (!vert) { x0 = gx(u); x1 = x0 + bd; y0 = v0 === -Infinity ? 0 : gy(v0); y1 = v1 === Infinity ? Hd : gy(v1); }
      else { y0 = gy(u); y1 = y0 + bd; x0 = v0 === -Infinity ? 0 : gx(v0); x1 = v1 === Infinity ? Wd : gx(v1); }
      x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(Wd, x1); y1 = Math.min(Hd, y1);
      return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null;
    }

    // ---- the cover as a bitmap: the veil (soft black, translucent over the live background), the same colour and strength as the loader's cover
    const veil = parseFloat(token('--veil')) || 0.76;
    const base = document.createElement('canvas'); base.width = Wd; base.height = Hd; const bg = base.getContext('2d');
    bg.fillStyle = rgba(rgb(token('--soft-black')), veil); bg.fillRect(0, 0, Wd, Hd);       // (round 16: `paint`, the loader's last frame, is drawn onto it when the crack begins)

    // ======== 1. the crack line ========
    const TC = Math.min(1250, 700 + NU * 9) * (0.97 + rand() * 0.06);           // from the centre to the edge, ms
    const ymax = Math.max(3, Math.min(6, Math.floor(NV * 0.14)));                // how far from the middle the line may wander, blocks
    const branchOf = (dy) => ({ at: Math.floor(rand() * 3), L2: 2 + Math.floor(rand() * 4), dy2: dy === 0 ? (rand() < 0.5 ? -1 : 1) : (rand() < 0.35 ? -2 * Math.sign(dy) : -Math.sign(dy)), delay: 20 + rand() * 40 });
    function plan(len) {        // a list of segments (a run of columns that rise, fall or run level), with the way they are timed
      const segs = []; let cols = 0, y = 0, sign = rand() < 0.5 ? -1 : 1;
      while (cols < len + 8) {
        const L = 2 + Math.floor(rand() * 7), r = rand(), mag = r < 0.26 ? 0 : r < 0.8 ? 1 : 2;
        if (rand() < 0.62) sign = -sign;
        if (y >= ymax) sign = -1; else if (y <= -ymax) sign = 1;
        const dy = sign * mag; y += dy * L; cols += L;
        segs.push({ L, dy, gap: rand() < 0.14 ? 120 + rand() * 90 : 28 + rand() * 55, sweep: 7 + rand() * 8, split: rand() < 0.3, micro: 30 + rand() * 70, br: rand() < 0.3 ? branchOf(dy) : null });
      }
      return segs;
    }
    function mirror(segs) {     // the same line as seen from the other side, with small irregularities
      return segs.map((s) => {
        const o = { ...s };
        if (rand() < 0.14) o.L = Math.max(2, s.L + (rand() < 0.5 ? -1 : 1));
        if (rand() < 0.07) o.dy = s.dy === 0 ? (rand() < 0.5 ? -1 : 1) : (rand() < 0.5 ? 0 : s.dy);
        o.gap = s.gap * (0.82 + rand() * 0.36); o.micro = s.micro * (0.8 + rand() * 0.4); o.sweep = s.sweep * (0.85 + rand() * 0.3);
        o.br = s.br ? (rand() < 0.72 ? { ...s.br, L2: Math.max(2, s.br.L2 + (rand() < 0.3 ? 1 : 0)), delay: s.br.delay * (0.7 + rand() * 0.6) } : null) : (rand() < 0.06 ? branchOf(o.dy) : null);
        return o;
      });
    }
    function build(segs, len) {  // columns a = 1.. outward: the rows [lo, hi] the line fills in each, and the moment it appears
      const col = [{ lo: 0, hi: 0, t: 0 }], cells = []; let a = 0, y = 0, t = 0;
      const span = (y0, dy) => (dy > 0 ? [y0 + 1, y0 + dy] : dy < 0 ? [y0 + dy, y0 - 1] : [y0, y0]);
      for (const s of segs) {
        if (a >= len) break;
        // the line keeps within ymax blocks of the middle: a run that would leave that band turns the other way, and is cut to the room it has
        let dy = s.dy, L = s.L;
        if (dy !== 0) { if ((dy > 0 ? ymax - y : ymax + y) < Math.abs(dy)) dy = -dy; L = Math.max(1, Math.min(L, Math.floor((dy > 0 ? ymax - y : ymax + y) / Math.abs(dy)))); }
        const first = s.split ? Math.min(2, L - 1) : L; let tt = t + s.gap;
        for (let k = 0; k < L && a < len; k++) {
          if (k > 0) tt += k === first ? s.micro : s.sweep;
          const y0 = y; a++; y += dy; const [lo, hi] = span(y0, dy);
          col[a] = { lo, hi, t: tt };
          for (let yy = lo; yy <= hi; yy++) cells.push({ a, y: yy, t: tt + (dy >= 0 ? yy - lo : hi - yy) * 3, br: 0 });
          if (s.br && s.br.at === k) {                 // a short branch forks off here and dies
            let by = y, bt = tt + s.br.delay;
            for (let j = 1; j <= s.br.L2 && a + j <= len; j++) {
              const b0 = by; by += s.br.dy2; const [blo, bhi] = span(b0, s.br.dy2);
              for (let yy = blo; yy <= bhi; yy++) cells.push({ a: a + j, y: yy, t: bt + j * 16 + Math.abs(yy - b0) * 4, br: 1 });
            }
          }
        }
        t = tt;
      }
      const k = TC / (col[len] ? col[len].t : TC);           // fit the whole run to its length, so a roll of the dice never makes it quick or slow
      col.forEach((c) => { c.t *= k; }); cells.forEach((c) => { c.t *= k; });
      return { col, cells };
    }
    const len = NU + 1;
    const planL = plan(len), planR = mirror(planL);
    const sideL = build(planL, len), sideR = build(planR, len);
    const ylo = new Int16Array(NC), yhi = new Int16Array(NC), tC = new Float32Array(NC);
    for (let i = 0; i < NC; i++) { const u = i - NU, a = Math.abs(u), c = (u < 0 ? sideL : sideR).col[a] || { lo: 0, hi: 0, t: TC }; ylo[i] = c.lo; yhi[i] = c.hi; tC[i] = c.t; }
    const cells = [];            // every block of the line: its column index, row, moment, and whether it is a branch
    sideL.cells.forEach((c) => cells.push({ i: NU - c.a, u: -c.a, y: c.y, t: c.t, br: c.br }));
    sideR.cells.forEach((c) => cells.push({ i: NU + c.a, u: c.a, y: c.y, t: c.t, br: c.br }));
    cells.push({ i: NU, u: 0, y: 0, t: 0, br: 0 });
    cells.forEach((c, n) => { c.n = n; });

    // ======== 2. the opening ========
    const TOTAL = 3700 + rand() * 700;                                    // first crack to fully open, ms
    const FINAL = TOTAL, CAP = FINAL - 150;
    const tOp = new Float32Array(NC);
    for (let i = 0; i < NC; i++) tOp[i] = tC[i] + LAG + (hash(i * 7 + sw) - 0.5) * 70;
    // chunks: groups of 1 to 4 neighbouring columns, each cut across the crack into bands 1 to 3 blocks high at its own offset (the same groups on both sides: they are mirrored)
    const grp = new Int16Array(NU + 4), ghh = [1], goff = [0], gsum = [0], gcnt = [1];
    { let g = 1, a = 1; grp[0] = 0; while (a < NU + 4) { const w = [1, 2, 2, 3, 4, 5][Math.floor(rand() * 6)], hh = [1, 1, 2, 2, 3, 4][Math.floor(rand() * 6)]; ghh[g] = hh; goff[g] = Math.floor(rand() * hh); gsum[g] = 0; gcnt[g] = 0; for (let k = 0; k < w && a < NU + 4; k++, a++) { grp[a] = g; gsum[g] += a; gcnt[g]++; } g++; } }
    const gmid = gsum.map((s, g) => Math.round(s / gcnt[g]));
    const jitter = (g, band, tag, side) => {
      const shared = 0.55 * (vnoise(g * 0.9 + band * 0.45, sw + tag * 53) * 2 - 1) + 0.45 * (hash(g * 131 + band * 17 + tag * 7919 + sw) * 2 - 1);
      const own = hash(g * 977 + band * 31 + tag * 13 + side * 4001 + 5) * 2 - 1;
      return shared * 0.88 + own * 0.12;
    };
    const Tup = new Array(NC), Tdn = new Array(NC);
    for (let i = 0; i < NC; i++) {
      const u = i - NU, a = Math.abs(u), side = u < 0 ? 0 : 1, g = grp[a];
      const iRef = NU + (u < 0 ? -1 : 1) * Math.min(NU, gmid[g]);      // the group's middle column on this side: every column of the group shares its time
      const tOpG = g === 0 ? tOp[i] : tOp[iRef], TdG = (CAP - tOpG) / (1 + AMP);
      const make = (D, tag) => {
        const T = new Float32Array(D + 1); T[0] = tOp[i];
        for (let d = 1; d <= D; d++) {
          const hh = ghh[g], band = Math.floor((d + goff[g]) / hh), dRep = Math.max(1, band * hh - goff[g] + hh / 2), x = Math.min(1, dRep / NV);
          const v = tOpG + TdG * Math.pow(x, GAM) + AMP * TdG * jitter(g, band, tag, side);
          T[d] = Math.min(CAP, Math.max(v, T[d - 1], tOp[i] + 40));
        }
        return T;
      };
      Tup[i] = make(Math.max(0, ylo[i] + NV), 0); Tdn[i] = make(Math.max(0, NV - yhi[i]), 1);
    }

    // ---- state at a moment: which columns are open, and how far (in blocks) the gap reaches up and down from the crack's own blocks
    const open = new Uint8Array(NC), pU = new Int16Array(NC), pD = new Int16Array(NC), rU = new Int16Array(NC), rD = new Int16Array(NC), shU = new Int16Array(NC).fill(-1), shD = new Int16Array(NC).fill(-1);
    let lastT = 0;
    function advance(t) {
      if (t < lastT) { pU.fill(0); pD.fill(0); shU.fill(-1); shD.fill(-1); }
      lastT = t;
      for (let i = 0; i < NC; i++) {
        open[i] = t >= tOp[i] ? 1 : 0;
        if (!open[i]) { rU[i] = rD[i] = -1; continue; }
        const A = Tup[i], B = Tdn[i];
        while (pU[i] < A.length - 1 && A[pU[i] + 1] <= t) pU[i]++;
        while (pD[i] < B.length - 1 && B[pD[i] + 1] <= t) pD[i]++;
        rU[i] = pU[i]; rD[i] = pD[i];
      }
      // a column never juts out of its neighbours by more than 4 blocks or lags more than 4 behind them, and a front never moves back
      for (const [r, sh] of [[rU, shU], [rD, shD]]) {
        for (let i = 0; i < NC; i++) {
          if (r[i] < 0) continue;
          const a = i > 0 ? r[i - 1] : r[i], b = i < NC - 1 ? r[i + 1] : r[i];
          let q = Math.min(r[i], Math.max(a, b) + 4); q = Math.max(q, Math.min(a, b) - 4);
          if (q > sh[i]) sh[i] = q;
        }
      }
    }

    // ======== 3. the burn ========
    const col = { red: css(rgb(COLS.red)), orange: css(rgb(COLS.orange)), white: css(rgb(COLS.white)) };
    const cW = rgb(COLS.white), cO = rgb(COLS.orange), cR = rgb(COLS.red);
    const heat = (k, idx, age, t) => {
      const bs = 0.25 + 0.75 * smooth(age / 400);
      const slot = Math.floor(t / FLICKER_MS + hash(idx * 5 + 3) * 4);
      const kk = (k + (hash(idx * 3 + 17) * 2 - 1) * 0.9 + (hash(idx * 13 + slot * 977) - 0.5) * FLICKER) / bs;
      if (kk < BAND.white) return col.white;
      if (kk < BAND.orange) return col.orange;
      if (kk < BAND.red) return col.red;
      if (kk < BAND.red + 2.6 && hash(idx * 17 + Math.floor(t / 170) * 331) < EMBER) return hash(idx * 19 + 5) < 0.3 ? col.orange : col.red;
      return null;
    };
    // the crack line: white-hot as it appears, settling to orange; red embers beside it now and then
    const lineCol = (age, c, t) => {
      const slot = Math.floor(t / FLICKER_MS + hash(c.n * 5 + 1) * 4);
      let m = smooth((age - 70) / 260);                           // 0 white, 1 orange
      if (age > 330 && hash(c.n * 11 + slot * 313) < 0.2) m *= 0.2;      // a flare back to white
      return css(mix(cW, cO, m * (c.br ? 1 : 0.85) + (c.br ? 0.0 : 0)));
    };

    const cv = document.createElement('canvas'); cv.id = 'rift'; cv.width = Wd; cv.height = Hd; cv.setAttribute('aria-hidden', 'true');
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const fill = (r, c) => { if (r) { g.fillStyle = c; g.fillRect(r[0], r[1], r[2], r[3]); } };
    const blit = (r) => { if (r) g.drawImage(base, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]); };

    function draw(t) {
      g.clearRect(0, 0, Wd, Hd);
      // the cover, column by column (a column is one block wide along the crack): whole until it opens, then above and below the gap
      for (let i = 0; i < NC; i++) {
        const u = i - NU;
        if (!open[i]) { blit(rect(u, -Infinity, Infinity)); continue; }
        const top = ylo[i] - shU[i], bot = yhi[i] + shD[i];
        blit(rect(u, -Infinity, top)); blit(rect(u, bot + 1, Infinity));
      }
      // the burn on both lips
      for (let i = 0; i < NC; i++) {
        if (!open[i]) continue;
        const u = i - NU, top = ylo[i] - shU[i], bot = yhi[i] + shD[i], age = t - tOp[i], rowN = 2 * NV + 1;
        for (let k = 0; k < 11; k++) {
          const v = top - 1 - k; if (v < -NV - 1) break; if (v > NV + 1) continue;
          const f = heat(k, i * rowN + v + NV, age, t); if (f) fill(rect(u, v, v + 1), f);
        }
        for (let k = 0; k < 11; k++) {
          const v = bot + 1 + k; if (v > NV + 1) break; if (v < -NV - 1) continue;
          const f = heat(k, i * rowN + v + NV, age, t); if (f) fill(rect(u, v, v + 1), f);
        }
      }
      // the crack line, on the cover that has not opened yet at that place: embers beside it first, then its blocks
      const live = (c) => c.t <= t && !(open[c.i] && c.y >= ylo[c.i] - shU[c.i] && c.y <= yhi[c.i] + shD[c.i]);
      for (const c of cells) {
        if (!live(c) || c.br) continue;
        const age = t - c.t; if (age < 50) continue;
        const slot = Math.floor(t / FLICKER_MS + hash(c.n * 7 + 2) * 4);
        for (const dv of [-1, 1]) {
          const h = hash(c.n * 23 + (dv + 2) * 101 + slot * 53); if (h > 0.22) continue;
          const v = c.y + dv; if (open[c.i] && v >= ylo[c.i] - shU[c.i] && v <= yhi[c.i] + shD[c.i]) continue;
          fill(rect(c.u, v, v + 1), h < 0.07 ? col.orange : col.red);
        }
      }
      for (const c of cells) { if (live(c)) fill(rect(c.u, c.y, c.y + 1), lineCol(t - c.t, c, t)); }
      // the first spark: the centre block and its four neighbours flash as the crack is born
      if (t < 220) { const a = 1 - t / 220; const sp = [[-1, 0], [1, 0], [0, -1], [0, 1]]; for (const [du, dv] of sp) { if (hash(du * 5 + dv * 11 + Math.floor(t / 40)) < a * 1.1) fill(rect(du, dv, dv + 1), col.orange); } }
    }

    const start = () => {
      if (paint) paint(bg, dpr);          // round 16: the loader draws its own last frame (loader.js), so the crack opens on exactly what was on screen
      advance(0); draw(0); document.body.append(cv); cover.style.display = 'none';
      onStart && onStart();
      if (freeze != null) { const f = freeze <= 1 ? freeze * FINAL : freeze; advance(f); draw(f); window.__riftTotal = FINAL; window.__riftInfo = { seed, TC: Math.round(TC), TOTAL: Math.round(TOTAL), NU, NV, cols: nx * 2 + 1, rows: ny * 2 + 1, vert }; return; }     // prototype checks: ?rift=0.5 freezes it half way, ?rift=1500 at 1.5 s
      const t0 = performance.now();
      (function frame(now) {
        const t = now - t0; advance(t); draw(t);
        if (t < FINAL) { requestAnimationFrame(frame); return; }
        cv.remove(); cover.remove(); resolve();
      })(t0);
    };
    if (after) after.then(start); else start();
  });
}

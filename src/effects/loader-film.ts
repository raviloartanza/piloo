import { gsap } from "gsap";
import { DROP, OPENING_END, ZOOM_OPEN, drawOpening } from "./loader-drop";
import { createText, cutPoly, drawCursor, ditherRing, line, type CursorKind, type Point } from "./loader-editor";
import { GROUND, Ground, ditherMask } from "./loader-ground";
import { clamp, ditherCell, ez, lerp, type Layout } from "./loader-layout";
import { col, mixc } from "./loader-palette";

// The film (Motion Logo Loader in `DESIGN.md`, Effects): a droplet falls and swells into the first
// cell of the logo; an editor cursor clicks it, Alt-drags copies out of it (a `+` badge, Red smart
// guides with a distance that snaps to 0), selects two cells with a marquee and drags the pair as a
// group, and cuts the two chamfers with the pen; the dithered field sinks to plain Black, the
// finished logo is held, and fades out whole; the film ends on empty Black.
//
// Every frame is a function of the timeline's time: the cursor and the overlays are computed from
// it, the cells and the camera are tweens of a state, so any moment can be drawn and checked on its
// own. The schedule is in seconds and is read from the timeline (`buildFilm`) by the tests.

/** The path of `public/piloo_white.svg`, unchanged: 1600 by 1600, four by four cells of 400. */
export const LOGO_PATH = "M400 1600H0V1200L400 800H1200V1200H400V1600ZM400 800H0V400H400V800ZM1600 400V800H1200V400H400V0H1200L1600 400Z";

/** The film's length in seconds: the fade ends at 7.45, and 0.35 s of empty Black remain. */
export const FILM_LENGTH = 7.8;

const T = {
  ...DROP,
  /** The cursor comes in, and clicks the first cell. */
  enter: [1.35, 1.8],
  click: 1.88,
  /** The two chamfers cut with the pen: its two clicks, then the cut. */
  pen1: { a: 3.4, b: 3.6, cut: 3.62 },
  pen2: { a: 5.16, b: 5.28, cut: 5.3 },
  /** The hands come off: the cursor leaves the frame. */
  away: [5.36, 5.8],
  /** The field's density falls to Black as the second cut completes the logo. */
  sink: [5.3, 5.85],
  /** The finished logo, still, on plain Black. */
  hold: [5.85, 6.65],
  /** The whole logo's opacity falls to 0 as one piece. */
  fade: [6.65, 7.45],
};

/**
 * The camera's moves (`DESIGN.md`, Motion Logo Loader, Camera), in seconds: when each starts, how long
 * it takes, and where it ends. The zoom runs 1.75 to 2.0 to 1.4 to 1 and the roll tilts at most
 * 0.052 rad (3 degrees); the focus (`fx`, `fy`) is the point of the logo's 1600 by 1600 plane held
 * at the screen's centre.
 */
const ZOOM = { open: ZOOM_OPEN, punch: 2.0, group: 1.4, settle: 1 };
const ROLL = 0.052;
const CAMERA = {
  panToCopy: { at: 1.95, duration: 0.45, z: 1.7, fx: 800 },
  panToLeft: { at: 2.4, duration: 0.7, z: 1.5, fx: 600 },
  punchIn: { at: 3.22, duration: 0.3, z: ZOOM.punch, fx: 250 },
  tiltIn: { at: 3.58, duration: 0.3, r: -ROLL },
  tiltOut: { at: 3.9, duration: 0.9, r: 0 },
  pullBack: { at: 3.72, duration: 0.78, z: ZOOM.group, fx: 800, fy: 800 },
  settle: { at: 5.3, duration: 0.5, z: ZOOM.settle },
};
/** The focus the film opens on. */
const FOCUS_OPEN = { fx: 600, fy: 1000 };
/** The dither field under the work: it starts at `at`, takes `density` seconds to show, and spreads to its reach over `reach` seconds. */
const FIELD = { at: 2.2, density: 0.3, reach: 1.7 };
/** A copy fades in over `appear` seconds as it is made, and turns from Red to White over `recolor`, `recolorDelay` after it lands. */
const COPY = { appear: 0.09, recolor: 0.35, recolorDelay: 0.04 };

type Window = readonly [number, number];

// ---- the logo's nine pieces: seven whole cells and the two chamfer wedges (each the kept half of a cell)
const PIECES = [
  { id: "r3c0", x: 0, y: 1200, wedge: false },
  { id: "bl", x: 0, y: 800, wedge: true },
  { id: "r2c1", x: 400, y: 800, wedge: false },
  { id: "r2c2", x: 800, y: 800, wedge: false },
  { id: "r1c0", x: 0, y: 400, wedge: false },
  { id: "r0c1", x: 400, y: 0, wedge: false },
  { id: "r0c2", x: 800, y: 0, wedge: false },
  { id: "tr", x: 1200, y: 0, wedge: true },
  { id: "r1c3", x: 1200, y: 400, wedge: false },
];
const SLOT = PIECES.map((piece): Point => [piece.x, piece.y]);
/** The piece the droplet becomes. */
const SEED = 2;
const SQUARE: Point[] = [[0, 0], [400, 0], [400, 400], [0, 400]];

/** The alt-drags: each copy comes out of its parent's slot and glides to its own (one tween moves the piece and the cursor). */
const DRAGS = [
  { ids: [3], parents: [2], from: 1.98, to: 2.28, ease: "power3.out" },
  { ids: [1], parents: [2], from: 2.4, to: 2.66, ease: "expo.out" },
  { ids: [4], parents: [1], from: 2.7, to: 2.92, ease: "expo.out" },
  { ids: [0], parents: [1], from: 3.02, to: 3.24, ease: "expo.out" },
  { ids: [5, 6], parents: [2, 3], from: 4.1, to: 4.6, ease: "power2.inOut" },
  { ids: [7], parents: [6], from: 4.64, to: 4.82, ease: "expo.out" },
  { ids: [8], parents: [7], from: 4.86, to: 5.04, ease: "expo.out" },
];
/** The pen: the piece, the two ends of the cut in the cell's own units, its clicks and its cut, the direction the cut-off half drifts. */
const PEN = [
  { piece: 1, A: [0, 400] as Point, B: [400, 0] as Point, ...T.pen1, dir: [-1, -1] as Point, cut1: [-1, -1, -400], from: 3.26, to: 3.8 },
  { piece: 7, A: [0, 0] as Point, B: [400, 400] as Point, ...T.pen2, dir: [1, -1] as Point, cut1: [1, -1, 0], from: 5.06, to: 5.44 },
];
const MARQUEE = { from: 3.88, to: 4.04, A: [390, 780] as Point, B: [1210, 1220] as Point };
/** Which pieces the selection box holds, in each window of time. */
const SELECTIONS: [number, number, number[]][] = [[1.88, 1.98, [2]], [1.98, 2.38, [3]], [2.38, 2.99, [1]], [2.99, 3.02, [1]], [3.02, 3.26, [0]], [4.04, 4.1, [2, 3]], [4.1, 4.64, [5, 6]], [4.64, 4.86, [7]], [4.86, 5.06, [8]]];
/** The tool chip beside the cursor: its window, the key, and the tool's name. */
const CHIPS: [number, number, string, string][] = [[1.9, 3.28, "ALT", "DRAG"], [3.26, 3.8, "P", "PEN"], [3.84, 4.08, "V", "SELECT"], [4.08, 5.06, "ALT", "DRAG"], [5.06, 5.42, "P", "PEN"]];
/** Alt is down: the cursor carries a `+`. */
const ALT_DOWN: Window[] = [[1.98, 3.26], [4.08, 5.06]];
const CURSORS: [number, CursorKind][] = [[1.35, "arrow"], [3.26, "pen"], [3.78, "arrow"], [5.06, "pen"], [5.38, "arrow"], [T.away[1], "none"]];
const CLICKS = [T.click, PEN[0].a, PEN[0].b, PEN[1].a, PEN[1].b];
/** The seconds of the click's ring, and of the cut-off half's dissolve and the guides' fade. */
const CLICK_RING = 0.26;
const CUT_OFF = 0.3;

// ---- the film's state, which the timeline tweens

type Piece = { a: number; ox: number; oy: number; c: number; cut: number };
type Camera = { z: number; r: number; fx: number; fy: number; fd: number; fr: number; lo: number };
export type FilmState = {
  /** Zoom, roll, the focus held at the screen's centre, the dither field's density and reach, the logo's opacity. */
  camera: Camera;
  /** Each piece: opacity, offset from its slot, how red it still is (1 is White), how far its cut has gone. */
  pieces: Piece[];
};

export function newFilmState(): FilmState {
  const pieces = PIECES.map((piece, i): Piece => ({ a: 0, ox: 0, oy: 0, c: i === SEED ? 1 : 0, cut: piece.wedge ? 0 : 1 }));
  for (const drag of DRAGS) {
    drag.ids.forEach((id, k) => {
      pieces[id].ox = SLOT[drag.parents[k]][0] - SLOT[id][0];
      pieces[id].oy = SLOT[drag.parents[k]][1] - SLOT[id][1];
    });
  }
  return { camera: { z: ZOOM.open, r: 0, ...FOCUS_OPEN, fd: 0, fr: 0, lo: 1 }, pieces };
}

/**
 * Builds the film's timeline: labels for the moments the tests read, a tween for each alt-drag, the
 * camera, the ground, and the exit, and a mark at the last second so the length is the film's.
 */
export function buildFilm(timeline: gsap.core.Timeline, { camera, pieces }: FilmState) {
  const to = (target: object, vars: gsap.TweenVars, at: number) => timeline.to(target, vars, at);
  timeline.addLabel("hit", T.hit).addLabel("click", T.click).addLabel("sink", T.sink[0]).addLabel("hold", T.hold[0]).addLabel("fade", T.fade[0]);

  // The cells: each alt-drag spawns its copy in its parent's place and glides it home. Red while it is made, White after it lands.
  timeline.set(pieces[SEED], { a: 1 }, T.swellTo);
  for (const drag of DRAGS) {
    for (const id of drag.ids) {
      to(pieces[id], { a: 1, duration: COPY.appear, ease: "sine.out" }, drag.from);
      to(pieces[id], { ox: 0, oy: 0, duration: drag.to - drag.from, ease: drag.ease }, drag.from);
      to(pieces[id], { c: 1, duration: COPY.recolor, ease: "sine.inOut" }, drag.to + COPY.recolorDelay);
    }
  }
  for (const pen of PEN) timeline.set(pieces[pen.piece], { cut: 1 }, pen.cut);

  // The camera follows the work: a pan to the first copy, to the left side, a punch in for the first cut with one 3 degree tilt, a pull back for the group move, a settle on the mark.
  const move = ({ at, ...vars }: { at: number } & gsap.TweenVars) => to(camera, vars, at);
  move({ ...CAMERA.panToCopy, ease: "sine.inOut" });
  move({ ...CAMERA.panToLeft, ease: "sine.inOut" });
  move({ ...CAMERA.punchIn, ease: "expo.out" });
  move({ ...CAMERA.tiltIn, ease: "expo.out" });
  move({ ...CAMERA.tiltOut, ease: "sine.inOut" });
  move({ ...CAMERA.pullBack, ease: "power2.inOut" });
  move({ ...CAMERA.settle, ease: "power3.out" });

  // The ground: a calm dither field spreads from the cell as the camera pulls back, and sinks to plain Black once the logo is complete, so the hold and the fade run on it.
  to(camera, { fd: GROUND.density, duration: FIELD.density, ease: "sine.inOut" }, FIELD.at);
  to(camera, { fr: GROUND.reach, duration: FIELD.reach, ease: "power2.out" }, FIELD.at);
  to(camera, { fd: 0, duration: T.sink[1] - T.sink[0], ease: "sine.inOut" }, T.sink[0]);

  // The exit, on plain Black: after the hold the whole logo's opacity falls to 0, and the film ends on empty Black.
  to(camera, { lo: 0, duration: T.fade[1] - T.fade[0], ease: "sine.inOut" }, T.fade[0]);
  timeline.set({}, {}, FILM_LENGTH);
}

// ---- the camera's matrix, and a point through it

type Matrix = [number, number, number, number, number, number];
/** The logo's matrix: scale `s`, roll `r`, the logo point `(fx, fy)` at the screen point `(cx, cy)`. */
const matrixOf = (cx: number, cy: number, s: number, r: number, fx: number, fy: number): Matrix => {
  const c = Math.cos(r) * s;
  const n = Math.sin(r) * s;
  return [c, n, -n, c, cx - (c * fx - n * fy), cy - (n * fx + c * fy)];
};
const through = (M: Matrix, x: number, y: number): Point => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
const setMatrix = (g: CanvasRenderingContext2D, M: Matrix) => g.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]);
/** Level means no roll: the logo is then on whole pixels, and its edges are snapped. */
const level = (M: Matrix) => Math.abs(M[1]) < 1e-6 && Math.abs(M[2]) < 1e-6;
const within = (t: number, w: Window) => t >= w[0] && t < w[1];
const fadeWindow = (t: number, from: number, to: number, edge = 0.07) => clamp((t - from) / edge, 0, 1) * clamp((to - t) / edge, 0, 1);

type Move = { from: number; to: number; target: (M: Matrix, layout: Layout) => Point; start?: (M: Matrix, layout: Layout) => Point; ease: string };

/** The film, drawn on a canvas in the face the chips are set in. */
export function createFilm(face: string) {
  const state = newFilmState();
  const { camera, pieces } = state;
  const ground = new Ground();
  const { text, width: textWidth, chip } = createText(face);
  let logo: Path2D | null = null;
  const logoPath = () => (logo ??= new Path2D(LOGO_PATH));
  /** Oldest first: a copy is drawn on top of the cell it was dragged from. */
  const order = [SEED, ...DRAGS.flatMap((drag) => drag.ids)];
  const matrix = (layout: Layout) => matrixOf(layout.cx, layout.cy, layout.k * camera.z, camera.r, camera.fx, camera.fy);

  // ---- the cursor's path: a list of moves, each from the end of the one before; its points are functions of the camera, so it stays glued to the cells it holds
  const world = (x: number, y: number) => (M: Matrix) => through(M, x, y);
  const screen = (x: number, y: number) => (_: Matrix, layout: Layout): Point => [x * layout.Wd, y * layout.Hd];
  const grip = (i: number) => world(SLOT[i][0] + 250, SLOT[i][1] + 240);
  const penPoint = (e: (typeof PEN)[number], end: "A" | "B") => world(SLOT[e.piece][0] + e[end][0], SLOT[e.piece][1] + e[end][1]);
  const moves: Move[] = [{ from: T.enter[0], to: T.enter[1], start: screen(1.07, -0.1), target: grip(SEED), ease: "expo.out" }];
  const move = (from: number, to: number, target: Move["target"], ease = "expo.out") => moves.push({ from, to, target, ease });
  const [d0, d1, d2, d3, d4, d5, d6] = DRAGS;
  move(d0.from, d0.to, grip(3), d0.ease);
  move(2.28, 2.38, grip(2));
  move(d1.from, d1.to, grip(1), d1.ease);
  move(d2.from, d2.to, grip(4), d2.ease);
  move(2.92, 3.0, grip(1));
  move(d3.from, d3.to, grip(0), d3.ease);
  move(PEN[0].from, PEN[0].a - 0.04, penPoint(PEN[0], "A"));
  move(PEN[0].a + 0.02, PEN[0].b - 0.02, penPoint(PEN[0], "B"), "power3.out");
  move(MARQUEE.from - 0.12, MARQUEE.from, world(...MARQUEE.A));
  move(MARQUEE.from, MARQUEE.to, world(...MARQUEE.B), "power2.out");
  move(MARQUEE.to, d4.from - 0.02, grip(3));
  move(d4.from, d4.to, grip(6), d4.ease);
  move(d5.from, d5.to, grip(7), d5.ease);
  move(d6.from, d6.to, grip(8), d6.ease);
  move(PEN[1].from, PEN[1].a - 0.02, penPoint(PEN[1], "A"));
  move(PEN[1].a + 0.02, PEN[1].b - 0.02, penPoint(PEN[1], "B"), "power3.out");
  move(T.away[0], T.away[1], screen(1.08, 0.62), "power3.in");

  const cursorAt = (t: number, M: Matrix, layout: Layout): Point => {
    let k = -1;
    for (let j = 0; j < moves.length; j++) {
      if (moves[j].from <= t) k = j;
      else break;
    }
    if (k < 0) return moves[0].start!(M, layout);
    const m = moves[k];
    const target = m.target(M, layout);
    if (t >= m.to) return target;
    const start = m.start ? m.start(M, layout) : moves[k - 1].target(M, layout);
    const f = ez(m.ease)((t - m.from) / (m.to - m.from));
    return [lerp(start[0], target[0], f), lerp(start[1], target[1], f)];
  };
  const cursorKind = (t: number) => {
    let kind: CursorKind = "none";
    for (const [from, k] of CURSORS) if (t >= from) kind = k;
    return kind;
  };

  // ---- the cells (oldest first)
  function drawPiece(g: CanvasRenderingContext2D, M: Matrix, i: number, color: string, snap: boolean) {
    const piece = PIECES[i];
    const p = pieces[i];
    let poly: Point[] = SQUARE;
    if (piece.wedge && p.cut < 1) poly = piece.id === "bl" ? cutPoly(poly, 1, 1, 400 * p.cut) : cutPoly(poly, -1, 1, -400 + 400 * p.cut);
    else if (piece.wedge) poly = piece.id === "bl" ? [[0, 400], [400, 0], [400, 400]] : [[0, 0], [400, 400], [0, 400]];
    const wx = piece.x + p.ox;
    const wy = piece.y + p.oy;
    g.beginPath();
    poly.forEach((q, n) => {
      const X = wx + q[0];
      const Y = wy + q[1];
      let x = M[0] * X + M[2] * Y + M[4];
      let y = M[1] * X + M[3] * Y + M[5];
      if (snap) {
        x = Math.round(x);
        y = Math.round(y);
      }
      if (n) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.closePath();
    g.globalAlpha = p.a < 1 ? p.a : 1;
    g.fillStyle = color;
    g.fill();
    if (!snap) {
      g.lineWidth = 1;
      g.strokeStyle = color;
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  function drawMark(g: CanvasRenderingContext2D, layout: Layout, M: Matrix) {
    if (camera.lo <= 0.001) return;
    const snap = level(M);
    if (snap && pieces.every((p) => p.a > 0 && Math.abs(p.ox) + Math.abs(p.oy) < 0.01 && p.c > 0.999 && p.cut > 0.999)) {
      // The finished mark is one shape, so the fade is one even opacity.
      setMatrix(g, M);
      g.globalAlpha = camera.lo;
      g.fillStyle = col("white");
      g.fill(logoPath());
      g.globalAlpha = 1;
      g.setTransform(1, 0, 0, 1, 0, 0);
      return;
    }
    for (const i of order) {
      if (pieces[i].a <= 0) continue;
      drawPiece(g, M, i, pieces[i].c >= 0.999 ? col("white") : mixc("red", "white", pieces[i].c), snap);
    }
  }

  // ---- the editor's marks
  /** Selection: a Red light outline, four handles, a size label. */
  function drawSelection(g: CanvasRenderingContext2D, layout: Layout, M: Matrix, ids: number[]) {
    let x0 = 1e9;
    let y0 = 1e9;
    let x1 = -1e9;
    let y1 = -1e9;
    for (const i of ids) {
      const x = SLOT[i][0] + pieces[i].ox;
      const y = SLOT[i][1] + pieces[i].oy;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + 400);
      y1 = Math.max(y1, y + 400);
    }
    const snap = level(M);
    const q = [through(M, x0, y0), through(M, x1, y0), through(M, x1, y1), through(M, x0, y1)].map((p): Point => (snap ? [Math.round(p[0]) + 0.5, Math.round(p[1]) + 0.5] : p));
    g.beginPath();
    q.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
    g.lineWidth = layout.lw;
    g.strokeStyle = col("redLight");
    g.stroke();
    const handle = layout.u(layout.narrow ? 6 : 7);
    for (const p of q) {
      const x = Math.round(p[0] - handle / 2);
      const y = Math.round(p[1] - handle / 2);
      g.fillStyle = col("redLight");
      g.fillRect(x, y, handle, handle);
      g.strokeStyle = col("black");
      g.strokeRect(x + 0.5, y + 0.5, handle - 1, handle - 1);
    }
    const size = layout.u(layout.narrow ? 8 : 9);
    const label = `${Math.round(x1 - x0)} X ${Math.round(y1 - y0)}`;
    const labelWidth = textWidth(g, label, size, 0);
    const cx = (q[2][0] + q[3][0]) / 2;
    const top = Math.max(q[2][1], q[3][1]) + handle + layout.u(6);
    g.fillStyle = col("redLight");
    g.fillRect(Math.round(cx - labelWidth / 2 - layout.u(4)), Math.round(top), Math.round(labelWidth + layout.u(8)), size + layout.u(6));
    text(g, label, cx, top + size + layout.u(2), size, col("black"), "center", 0);
  }

  /** Red smart guides: a live distance to the snap point, then the aligned edges. */
  function drawGuides(g: CanvasRenderingContext2D, layout: Layout, M: Matrix, t: number) {
    for (const drag of DRAGS) {
      if (t < drag.from - 0.02 || t > drag.to + 0.3) continue;
      const i = drag.ids[0];
      const horizontal = Math.abs(SLOT[i][0] - SLOT[drag.parents[0]][0]) > 0.5;
      const off = Math.hypot(pieces[i].ox, pieces[i].oy);
      const red = col("red");
      if (t <= drag.to && off > 6) {
        const a = through(M, SLOT[i][0] + pieces[i].ox + 200, SLOT[i][1] + pieces[i].oy + 200);
        const b = through(M, SLOT[i][0] + 200, SLOT[i][1] + 200);
        const tick = layout.u(5);
        const nx = horizontal ? 0 : 1;
        const ny = horizontal ? 1 : 0;
        line(g, layout, a, b, red);
        for (const p of [a, b]) line(g, layout, [p[0] - nx * tick, p[1] - ny * tick], [p[0] + nx * tick, p[1] + ny * tick], red);
        const label = String(Math.round(off / 10) * 10);
        const size = layout.u(layout.narrow ? 8 : 9);
        const labelWidth = textWidth(g, label, size, 0);
        const mx = (a[0] + b[0]) / 2 + (horizontal ? 0 : layout.u(14));
        const my = (a[1] + b[1]) / 2 - (horizontal ? layout.u(14) : 0);
        const px = Math.round(mx - labelWidth / 2 - layout.u(4));
        const py = Math.round(my - size - layout.u(2));
        const pw = Math.round(labelWidth + layout.u(8));
        const ph = size + layout.u(6);
        g.fillStyle = col("black");
        g.fillRect(px, py, pw, ph);
        g.lineWidth = layout.lw;
        g.strokeStyle = red;
        g.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
        text(g, label, mx, my + layout.u(1), size, red, "center", 0);
      }
      if (t > drag.to - 0.05) {
        const alpha = clamp(1 - (t - drag.to) / 0.28, 0, 1);
        if (alpha <= 0) continue;
        let x0 = 1e9;
        let y0 = 1e9;
        let x1 = -1e9;
        let y1 = -1e9;
        drag.ids.forEach((id, k) => {
          for (const slot of [id, drag.parents[k]]) {
            x0 = Math.min(x0, SLOT[slot][0]);
            y0 = Math.min(y0, SLOT[slot][1]);
            x1 = Math.max(x1, SLOT[slot][0] + 400);
            y1 = Math.max(y1, SLOT[slot][1] + 400);
          }
        });
        const color = col("red", alpha);
        if (horizontal) for (const y of [y0, y1]) line(g, layout, through(M, x0 - 70, y), through(M, x1 + 70, y), color);
        else for (const x of [x0, x1]) line(g, layout, through(M, x, y0 - 70), through(M, x, y1 + 70), color);
      }
    }
  }

  /** The pen: its path, its two anchor squares, and the cut-off half that drifts away and dissolves. */
  function drawPen(g: CanvasRenderingContext2D, layout: Layout, M: Matrix, t: number, cursor: Point) {
    const handle = layout.u(layout.narrow ? 6 : 7);
    for (const e of PEN) {
      if (t < e.a || t > e.cut + CUT_OFF) continue;
      const A = through(M, SLOT[e.piece][0] + e.A[0], SLOT[e.piece][1] + e.A[1]);
      const B = through(M, SLOT[e.piece][0] + e.B[0], SLOT[e.piece][1] + e.B[1]);
      const alpha = t > e.cut ? clamp(1 - (t - e.cut) / CUT_OFF, 0, 1) : 1;
      line(g, layout, A, t < e.b ? cursor : B, col("red", alpha), 2);
      for (const p of t < e.b ? [A] : [A, B]) {
        const x = Math.round(p[0] - handle / 2);
        const y = Math.round(p[1] - handle / 2);
        g.fillStyle = col("red", alpha);
        g.fillRect(x, y, handle, handle);
        g.strokeStyle = col("black", alpha);
        g.lineWidth = layout.lw;
        g.strokeRect(x + 0.5, y + 0.5, handle - 1, handle - 1);
      }
      if (t >= e.cut && t < e.cut + CUT_OFF) {
        const f = (t - e.cut) / CUT_OFF;
        const poly = cutPoly(SQUARE, e.cut1[0], e.cut1[1], e.cut1[2]);
        const drift = 70 * ez("power2.out")(f);
        const norm = Math.hypot(e.dir[0], e.dir[1]);
        const points = poly.map((q) => through(M, SLOT[e.piece][0] + q[0] + (e.dir[0] / norm) * drift, SLOT[e.piece][1] + q[1] + (e.dir[1] / norm) * drift));
        const cell = ditherCell(layout);
        const xs = points.map((p) => p[0]);
        const ys = points.map((p) => p[1]);
        ditherMask(g, cell, [Math.min(...xs) - cell, Math.min(...ys) - cell, Math.max(...xs) + cell, Math.max(...ys) + cell], 1 - f, () => {
          g.beginPath();
          points.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
          g.closePath();
          g.fillStyle = col("white");
          g.fill();
        });
      }
    }
  }

  /** The marquee: a dither of Red light inside a Red light outline, from where the cursor pressed to where it is. */
  function drawMarquee(g: CanvasRenderingContext2D, layout: Layout, M: Matrix, t: number, cursor: Point) {
    if (t < MARQUEE.from || t >= MARQUEE.to + 0.1) return;
    g.globalAlpha = Math.max(0.001, 1 - Math.max(0, t - MARQUEE.to) / 0.1);
    const A = through(M, ...MARQUEE.A);
    const B = t < MARQUEE.to ? cursor : through(M, ...MARQUEE.B);
    const x0 = Math.round(Math.min(A[0], B[0]));
    const y0 = Math.round(Math.min(A[1], B[1]));
    const x1 = Math.round(Math.max(A[0], B[0]));
    const y1 = Math.round(Math.max(A[1], B[1]));
    ditherMask(g, ditherCell(layout), [x0, y0, x1, y1], 0.16, () => {
      g.fillStyle = col("redLight");
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
    });
    g.lineWidth = layout.lw;
    g.strokeStyle = col("redLight");
    g.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0, y1 - y0);
    g.globalAlpha = 1;
  }

  /** A small ring of Red dither around the cursor at each click. */
  function drawClicks(g: CanvasRenderingContext2D, layout: Layout, t: number, cursor: Point) {
    for (const click of CLICKS) {
      const f = (t - click) / CLICK_RING;
      if (f < 0 || f >= 1) continue;
      ditherRing(g, layout, Math.round(cursor[0]), Math.round(cursor[1]), lerp(layout.u(4), layout.u(22), ez("power2.out")(f)), 1, 1.6 * ditherCell(layout), 1 - f, col("red"));
    }
  }

  return {
    state,
    /** Sizes the dither ground to the layout. */
    resize(layout: Layout) {
      ground.resize(layout);
    },
    /** Draws the frame for time `t`, from the state the timeline has set. */
    draw(g: CanvasRenderingContext2D, layout: Layout, t: number) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.lineCap = "butt";
      g.lineJoin = "miter";
      g.fillStyle = col("black");
      g.fillRect(0, 0, layout.Wd, layout.Hd);
      if (camera.fd > 0.001) {
        const radius = Math.hypot(layout.Wd, layout.Hd) / 2;
        ground.paint(g, t, (x, y) => camera.fd * clamp((camera.fr - Math.hypot(x - layout.cx, y - layout.cy) / radius) / 0.3, 0, 1));
      }
      const M = matrix(layout);
      const cursor = cursorAt(t, M, layout);
      if (t < OPENING_END) drawOpening(g, layout, t, t < T.swellTo);
      if (t >= T.swellTo) {
        drawMark(g, layout, M);
        drawGuides(g, layout, M, t);
        for (const [from, to, ids] of SELECTIONS) {
          if (t < from || t >= to) continue;
          g.globalAlpha = Math.max(0.001, fadeWindow(t, from, to, 0.045));
          drawSelection(g, layout, M, ids);
          g.globalAlpha = 1;
        }
        drawPen(g, layout, M, t, cursor);
        drawMarquee(g, layout, M, t, cursor);
      }
      drawClicks(g, layout, t, cursor);
      for (const [from, to, key, label] of CHIPS) {
        if (t < from || t >= to) continue;
        g.globalAlpha = Math.max(0.001, fadeWindow(t, from, to, 0.09));
        chip(g, layout, cursor, key, label);
        g.globalAlpha = 1;
      }
      drawCursor(g, layout, cursor, cursorKind(t), ALT_DOWN.some((w) => within(t, w)));
    },
    /** The last frame: empty Black, which the page opens from. */
    final(g: CanvasRenderingContext2D, layout: Layout) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.fillStyle = col("black");
      g.fillRect(0, 0, layout.Wd, layout.Hd);
    },
  };
}

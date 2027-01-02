import { clamp, lerp, smooth } from "./draw-math";

// The film of Motion Logo Loader (`DESIGN.md`, Effects): what is on the screen at a time, as flat
// polygons in device pixels. It is a pure function of the time and of the window, with no canvas, so
// any moment can be drawn and tested; `loader-canvas.ts` draws it. The logo's geometry is counted in
// cells: its file is sixteen cells on a square, four to a side, and the film builds it from nine
// squares, each leaving its neighbour along one continuous stroke: up the stem from the foot, along
// the middle bar, up the side, back along the top, and down. A red blade then cuts the two corners.

export type Point = [number, number];
export type Poly = Point[];

/** Seconds: the whole film; the first square alone; the blade; the last gaps closing; the lock; the hold. */
export const FILM_LENGTH = 3;
const SPLIT = 0.42;
export const BLADE = { from: 1.43, to: 1.71 };
/** The camera has pulled back and stands level. */
export const SETTLED = 1.55;
const CLOSE = { from: 1.78, to: 1.92 };
export const LOCK = CLOSE.to;
/** From here nothing but the slow push moves, so the page may start its heavy work. */
export const HOLD_FROM = 1.95;

// ---- the window

export type Layout = {
  /** The canvas in device pixels, and the ratio it draws at. */
  Wd: number;
  Hd: number;
  dpr: number;
  /** The logo's cell in whole device pixels, its top left corner, and the window's centre. */
  C: number;
  X0: number;
  Y0: number;
  cx: number;
  cy: number;
  portrait: boolean;
};

/** The canvas never draws at more than this many device pixels to a CSS pixel. */
const MAX_DPR = 2;

/** The logo is half the short side of the window, and 58% of the width in portrait. */
export function layoutFor(width: number, height: number, ratio: number): Layout {
  const dpr = Math.min(ratio || 1, MAX_DPR);
  const Wd = Math.round(width * dpr);
  const Hd = Math.round(height * dpr);
  const portrait = width < height;
  const C = Math.max(4, Math.round((Math.min(width, height) * (portrait ? 0.58 : 0.5) * dpr) / 4));
  const X0 = Math.round((Wd - 4 * C) / 2);
  const Y0 = Math.round((Hd - 4 * C) / 2);
  return { Wd, Hd, dpr, C, X0, Y0, cx: X0 + 2 * C, cy: Y0 + 2 * C, portrait };
}

// ---- time curves

/** A cubic Bézier ease through (0, 0) and (1, 1), as a function of 0 to 1. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (at(x1, x2, mid) < x) low = mid;
      else high = mid;
    }
    return at(y1, y2, (low + high) / 2);
  };
}

/** A smooth curve through keys `[time, value]`, never overshooting, that ends at rest. */
export function track(keys: [number, number][]) {
  const slopes = keys.slice(1).map((key, i) => (key[1] - keys[i][1]) / (key[0] - keys[i][0]));
  const tangents = keys.map((_, i) => {
    if (i === keys.length - 1) return 0;
    if (i === 0) return slopes[0];
    const [a, b] = [slopes[i - 1], slopes[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (t: number) => {
    if (t <= keys[0][0]) return keys[0][1] + tangents[0] * (t - keys[0][0]);
    const last = keys.length - 1;
    if (t >= keys[last][0]) return keys[last][1];
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0];
    const s = (t - keys[i][0]) / h;
    return (
      keys[i][1] * (2 * s ** 3 - 3 * s * s + 1) +
      tangents[i] * h * (s ** 3 - 2 * s * s + s) +
      keys[i + 1][1] * (-2 * s ** 3 + 3 * s * s) +
      tangents[i + 1] * h * (s ** 3 - s * s)
    );
  };
}

// ---- the pieces

type Move =
  | { kind: "enter" }
  /** Slides out of its neighbour, `by` cells away. */
  | { kind: "slide"; by: Point }
  /** Folds over the edge it shares with its neighbour: the line at `at` on the `axis`. */
  | { kind: "fold"; axis: 0 | 1; at: number }
  /** Swings round `pivot` from its neighbour's place, turning by `turn` radians. */
  | { kind: "swing"; pivot: Point; turn: number };

export type Piece = {
  /** The cell it ends on. */
  cell: Point;
  /** When it leaves the piece before it (seconds), and how long it takes. */
  departs: number;
  duration: number;
  move: Move;
};

const QUARTER = Math.PI / 2;

/** In the order they appear: each leaves the one before it. */
export const PIECES: readonly Piece[] = [
  { cell: [0, 3], departs: 0, duration: 0.58, move: { kind: "enter" } },
  { cell: [0, 2], departs: 0.42, duration: 0.46, move: { kind: "fold", axis: 1, at: 3 } },
  { cell: [1, 2], departs: 0.51, duration: 0.42, move: { kind: "slide", by: [1, 0] } },
  { cell: [2, 2], departs: 0.6, duration: 0.46, move: { kind: "fold", axis: 0, at: 2 } },
  { cell: [3, 1], departs: 0.69, duration: 0.48, move: { kind: "swing", pivot: [2.5, 1.5], turn: -QUARTER } },
  { cell: [3, 0], departs: 0.78, duration: 0.42, move: { kind: "slide", by: [0, -1] } },
  { cell: [2, 0], departs: 0.86, duration: 0.46, move: { kind: "fold", axis: 0, at: 3 } },
  { cell: [1, 0], departs: 0.95, duration: 0.42, move: { kind: "slide", by: [-1, 0] } },
  { cell: [0, 1], departs: 1.02, duration: 0.42, move: { kind: "swing", pivot: [1.5, 1.5], turn: -QUARTER } },
];

const EASE = {
  // A flap lifts at once, or its first frames would show it lying on its neighbour as a red square.
  fold: bezier(0.3, 0.2, 0.12, 1),
  slide: bezier(0.22, 0.1, 0.05, 1),
  swing: bezier(0.34, 0, 0.08, 1),
};

const square = ([x, y]: Point): Poly => [
  [x, y],
  [x + 1, y],
  [x + 1, y + 1],
  [x, y + 1],
];
const centreOf = (poly: Poly): Point => [
  poly.reduce((sum, p) => sum + p[0], 0) / poly.length,
  poly.reduce((sum, p) => sum + p[1], 0) / poly.length,
];
const rotate = (poly: Poly, [px, py]: Point, angle: number): Poly => {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return poly.map(([x, y]) => [px + (x - px) * cos - (y - py) * sin, py + (x - px) * sin + (y - py) * cos]);
};
const shift = (poly: Poly, [dx, dy]: Point): Poly => poly.map(([x, y]) => [x + dx, y + dy]);
const resize = (poly: Poly, factor: number): Poly => {
  const [x, y] = centreOf(poly);
  return poly.map((p) => [x + (p[0] - x) * factor, y + (p[1] - y) * factor]);
};

/** Where the first square comes from, in cells: along the longer side of the window, on an arc. */
const START: Record<"landscape" | "portrait", Point> = { landscape: [-2.25, 0.55], portrait: [-0.45, 2.1] };

/** The first square: it shoots in, turning, close to the camera, and brakes. Before 0 it is further back on the same curve. */
function entry(t: number, portrait: boolean): Poly {
  const x = Math.min(t / PIECES[0].duration, 1);
  const left = (1 - x) ** 4;
  const [dx, dy] = START[portrait ? "portrait" : "landscape"];
  const body = resize(square(PIECES[0].cell), 1 + 0.5 * (1 - Math.max(0, x)) ** 3);
  // The turn brakes a little later than the flight, so the square is still settling when it splits.
  const turned = rotate(body, centreOf(body), -QUARTER * (1 - x) ** 3);
  return shift(turned, portrait ? [dx * left * left, dy * left] : [dx * left, dy * left * left]);
}

/** A piece's own movement at `t`, and whether it still shows its back. */
function moved(index: number, t: number, portrait: boolean): { poly: Poly; back: boolean } {
  const piece = PIECES[index];
  const { move } = piece;
  if (move.kind === "enter") return { poly: entry(t, portrait), back: false };
  const x = clamp((t - piece.departs) / piece.duration, 0, 1);
  const target = square(piece.cell);
  if (move.kind === "slide") {
    const left = 1 - EASE.slide(x);
    return { poly: shift(target, [-move.by[0] * left, -move.by[1] * left]), back: false };
  }
  if (move.kind === "swing") return { poly: rotate(target, move.pivot, move.turn * (EASE.swing(x) - 1)), back: false };
  // A fold: a flap on a hinge, seen with a little perspective; past upright it shows its back.
  const angle = Math.PI * (1 - EASE.fold(x));
  const { axis, at } = move;
  const other = axis === 0 ? 1 : 0;
  const middle = piece.cell[other] + 0.5;
  const poly = target.map((point) => {
    const away = point[axis] - at;
    const near = 1 / (1 - 0.34 * Math.abs(away) * Math.sin(angle));
    const out: Point = [0, 0];
    out[axis] = at + away * Math.cos(angle) * near;
    out[other] = middle + (point[other] - middle) * near;
    return out;
  });
  return { poly, back: angle > QUARTER };
}

/** The room between the pieces while they build, as a share of a cell: it closes in one stroke at the lock. */
const GAP = 0.085;
/** The pieces draw a little further apart just before they strike together. */
const DRAW_APART = { from: 1.56, share: 0.6 };
const openness = (t: number) => {
  const drawn = 1 + DRAW_APART.share * smooth((t - DRAW_APART.from) / (CLOSE.from - DRAW_APART.from));
  return drawn * (1 - clamp((t - CLOSE.from) / (CLOSE.to - CLOSE.from), 0, 1) ** 3);
};
const gapOf = (index: number, t: number): Point => {
  const [x, y] = PIECES[index].cell;
  const open = GAP * openness(t);
  return [(x + 0.5 - 2) * open, (y + 0.5 - 2) * open];
};

/**
 * Piece `index` at `t`, in cells: its own movement, carried along by what is left of the movement of
 * the piece it left, and set apart from it by the gap. Nothing before it has left.
 */
function pose(index: number, t: number, portrait: boolean): { poly: Poly; back: boolean } | null {
  const piece = PIECES[index];
  if (index > 0 && t < piece.departs) return null;
  const own = moved(index, t, portrait);
  // Every piece before it carries it by what is left of its own way; one that has arrived carries nothing.
  let carried: Point = [0, 0];
  for (let i = 0; i < index; i++) {
    const [x, y] = centreOf(moved(i, t, portrait).poly);
    const [cx, cy] = PIECES[i].cell;
    carried = [carried[0] + x - cx - 0.5, carried[1] + y - cy - 0.5];
  }
  const opening = clamp((t - (index === 0 ? SPLIT : piece.departs)) / 0.25, 0, 1);
  const from = index === 0 ? [0, 0] : gapOf(index - 1, t);
  const to = gapOf(index, t);
  const gap: Point = [lerp(from[0], to[0], opening), lerp(from[1], to[1], opening)];
  return { poly: shift(own.poly, [carried[0] + gap[0], carried[1] + gap[1]]), back: own.back };
}

// ---- the blade

const BLADE_WIDTH = 0.17;
/** The tail leaves this long after the head. */
const BLADE_LAG = 0.075;

/**
 * The blade's path in cells, one stroke of two straight cuts: in from the lower right along the top
 * corner's cut, a tight turn above the logo, and out to the lower left along the bottom corner's.
 */
const BLADE_PATH: Point[] = (() => {
  const points: Point[] = [[6.2, 3.2]];
  for (let i = 0; i <= 8; i++) {
    const s = i / 8;
    points.push([(1 - s) ** 2 * 3.3 + 2 * s * (1 - s) * 3 + s * s * 2.7, (1 - s) ** 2 * 0.3 + s * s * 0.3]);
  }
  points.push([-2, 5]);
  return points;
})();
const BLADE_LENGTHS = BLADE_PATH.reduce<number[]>(
  (lengths, point, i) => (i === 0 ? [0] : [...lengths, lengths[i - 1] + Math.hypot(point[0] - BLADE_PATH[i - 1][0], point[1] - BLADE_PATH[i - 1][1])]),
  [],
);
const BLADE_LENGTH = BLADE_LENGTHS.at(-1)!;

const along = (distance: number): Point => {
  const d = clamp(distance, 0, BLADE_LENGTH);
  let i = 1;
  while (i < BLADE_LENGTHS.length - 1 && BLADE_LENGTHS[i] < d) i++;
  const s = (d - BLADE_LENGTHS[i - 1]) / (BLADE_LENGTHS[i] - BLADE_LENGTHS[i - 1] || 1);
  return [lerp(BLADE_PATH[i - 1][0], BLADE_PATH[i][0], s), lerp(BLADE_PATH[i - 1][1], BLADE_PATH[i][1], s)];
};

const bladeEase = bezier(0.45, 0.1, 0.35, 0.95);
const bladeAt = (t: number) => BLADE_LENGTH * bladeEase((t - BLADE.from) / (BLADE.to - BLADE.from - BLADE_LAG));

/** The blade between its tail and its head, in cells: a sharp head and a long thin tail. */
function blade(t: number): Poly | null {
  if (t <= BLADE.from || t >= BLADE.to) return null;
  const head = bladeAt(t);
  const tail = bladeAt(t - BLADE_LAG);
  if (head - tail < 0.05) return null;
  const left: Poly = [];
  const right: Poly = [];
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    const at = tail + (head - tail) * u;
    const [x, y] = along(at);
    const [ax, ay] = along(at - 0.04);
    const [bx, by] = along(at + 0.04);
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const width = (BLADE_WIDTH / 2) * Math.min(1, u * 1.6) * Math.min(1, (1 - u) * 9);
    const [nx, ny] = [(-(by - ay) / length) * width, ((bx - ax) / length) * width];
    left.push([x + nx, y + ny]);
    right.unshift([x - nx, y - ny]);
  }
  return [...left, ...right];
}

// ---- the corners the blade cuts off

/** The time the blade's head is at `point` of its path. */
const bladePasses = (point: Point) => {
  let best = BLADE.from;
  let nearest = Infinity;
  for (let t = BLADE.from; t <= BLADE.to; t += 0.002) {
    const [x, y] = along(bladeAt(t));
    const distance = Math.hypot(x - point[0], y - point[1]);
    if (distance < nearest) [best, nearest] = [t, distance];
  }
  return best;
};

/** Each cut: the piece, what of its square stays, what flies off, and which way. */
const CUTS = [
  {
    piece: 5,
    at: bladePasses([3.5, 0.5]),
    keep: [
      [3, 0],
      [4, 1],
      [3, 1],
    ] as Poly,
    off: [
      [3, 0],
      [4, 0],
      [4, 1],
    ] as Poly,
    towards: [0.7071, -0.7071] as Point,
    turn: 1.3,
  },
  {
    piece: 1,
    at: bladePasses([0.5, 2.5]),
    keep: [
      [0, 3],
      [1, 2],
      [1, 3],
    ] as Poly,
    off: [
      [0, 2],
      [1, 2],
      [0, 3],
    ] as Poly,
    towards: [-0.7071, -0.7071] as Point,
    turn: -1.3,
  },
];

const cutOf = (index: number, t: number) => CUTS.find((cut) => cut.piece === index && t >= cut.at);

/** Seconds a cut corner takes to fly off and vanish. */
const FLIGHT = 0.28;

/** A cut corner flying off, in cells: fast, turning, and gone by the lock. */
function flying(cut: (typeof CUTS)[number], t: number): Poly | null {
  const x = (t - cut.at) / FLIGHT;
  if (x < 0 || x >= 1) return null;
  const far = 5 * (1 - (1 - x) ** 2);
  const body = resize(cut.off, 1 - x * x);
  return shift(rotate(body, centreOf(body), cut.turn * x), [cut.towards[0] * far, cut.towards[1] * far]);
}

/** Every solid shape at `t`, in cells, White or Red, in the order of the pieces; nothing that has not left yet. */
function solids(t: number, portrait: boolean): { white: Poly[]; red: Poly[]; keys: { white: number[]; red: number[] } } {
  const white: Poly[] = [];
  const red: Poly[] = [];
  const keys = { white: [] as number[], red: [] as number[] };
  PIECES.forEach((_, index) => {
    const at = pose(index, t, portrait);
    if (!at) return;
    const cut = cutOf(index, t);
    if (cut) {
      const [x, y] = centreOf(at.poly);
      const [px, py] = PIECES[index].cell;
      const carried: Point = [x - px - 0.5, y - py - 0.5];
      white.push(shift(cut.keep, carried));
      keys.white.push(index);
      const off = flying(cut, t);
      if (off) {
        red.push(shift(off, carried));
        keys.red.push(PIECES.length + index);
      }
    } else if (at.back) {
      red.push(at.poly);
      keys.red.push(index);
    } else {
      white.push(at.poly);
      keys.white.push(index);
    }
  });
  return { white, red, keys };
}

// ---- the camera

/** How close the camera is: it starts on one large square and pulls back as the logo grows, to its size. */
const zoomTrack = (keys: [number, number][]) => track(keys.map(([time, zoom]) => [time, Math.log(zoom)]));
const ZOOM = {
  landscape: zoomTrack([
    [0, 3.7],
    [SPLIT, 3.3],
    [0.65, 2.3],
    [0.85, 1.75],
    [1.05, 1.45],
    [1.4, 1.05],
    [SETTLED, 1],
  ]),
  portrait: zoomTrack([
    [0, 3],
    [SPLIT, 2.6],
    [0.65, 1.85],
    [0.85, 1.42],
    [1.05, 1.22],
    [1.4, 1.03],
    [SETTLED, 1],
  ]),
};
/** Where the camera looks, in cells: it follows the newest piece up the stem and along the top, and comes to the logo's centre. */
const LOOK_X = track([
  [0, 0.5],
  [SPLIT, 0.6],
  [0.65, 1.3],
  [0.85, 2.25],
  [1.05, 2.4],
  [SETTLED, 2],
]);
const LOOK_Y = track([
  [0, 3.4],
  [SPLIT, 3.3],
  [0.65, 2.8],
  [0.85, 2.2],
  [1.05, 1.85],
  [SETTLED, 2],
]);
const ROLL = track([
  [0, -0.13],
  [SPLIT, -0.085],
  [0.95, -0.03],
  [SETTLED, 0],
]);

/** The camera nudges once at the lock, down and a little aside, in whole device pixels. */
export function nudgeAt(t: number, dpr: number): Point {
  const x = (t - LOCK) / 0.16;
  if (x <= 0 || x >= 1) return [0, 0];
  const bump = 6.75 * x * (1 - x) ** 2;
  return [-Math.round(3 * dpr * bump) || 0, Math.round(6 * dpr * bump)];
}

/** How fast the camera pushes in while the logo holds, a share of its size a second. */
export const PUSH_RATE = 0.018 / (FILM_LENGTH - LOCK);
/** The camera's push at `t`: 1 until the lock, 1.018 at the film's end, then ever slower, never past 1.04. */
export function pushAt(t: number) {
  if (t <= LOCK) return 1;
  if (t <= FILM_LENGTH) return 1 + PUSH_RATE * (t - LOCK);
  return 1.018 + 0.02 * (1 - Math.exp((-PUSH_RATE * (t - FILM_LENGTH)) / 0.02));
}

/** Cells to device pixels, as the camera stands at `t`. */
function camera(layout: Layout, t: number) {
  const zoom = layout.C * Math.exp(ZOOM[layout.portrait ? "portrait" : "landscape"](t));
  const x = LOOK_X(t);
  const y = LOOK_Y(t);
  const roll = ROLL(t);
  const [cos, sin] = [Math.cos(roll) * zoom, Math.sin(roll) * zoom];
  const [nx, ny] = nudgeAt(t, layout.dpr);
  return (poly: Poly): Poly =>
    poly.map((p) => [layout.cx + nx + (p[0] - x) * cos - (p[1] - y) * sin, layout.cy + ny + (p[0] - x) * sin + (p[1] - y) * cos]);
}

// ---- the finished logo

/** The finished logo as cells: seven squares and the two corners that the blade leaves. */
export const LOGO: Poly[] = PIECES.map((piece, index) => CUTS.find((cut) => cut.piece === index)?.keep ?? square(piece.cell));

/** Rounds away from zero the same on both sides, so the logo grows evenly from its centre. */
const even = (value: number) => Math.sign(value) * Math.round(Math.abs(value)) || 0;

/**
 * The finished logo, `push` times its size about the window's centre, every corner on a whole device
 * pixel: each line of the grid is rounded once, and the cells on both sides of it share it.
 */
export function logoPolys(layout: Layout, push: number, [dx, dy]: Point = [0, 0]): Poly[] {
  const size = layout.C * push;
  return LOGO.map((poly) => poly.map(([x, y]) => [layout.cx + dx + even((x - 2) * size), layout.cy + dy + even((y - 2) * size)]));
}

// ---- the thin shards the hit sends out

const SHARD_TIME = 0.34;
const SHARDS: { from: Point; towards: Point; length: number; red: boolean }[] = [
  { from: [0.85, -0.18], towards: [-0.5, -0.87], length: 1.1, red: false },
  { from: [4.2, 0.85], towards: [0.97, -0.26], length: 1.6, red: true },
  { from: [4.16, 2.08], towards: [0.8, 0.6], length: 1, red: false },
  { from: [2.57, 3.2], towards: [0.26, 0.97], length: 1.35, red: true },
  { from: [1.14, 4.14], towards: [0.71, 0.71], length: 0.9, red: false },
  { from: [-0.18, 2.63], towards: [-0.97, 0.26], length: 1.5, red: true },
  { from: [-0.16, 0.86], towards: [-0.87, -0.5], length: 1, red: false },
];

export type Shard = { poly: Poly; colour: "red" | "redLight" };

/** Slivers that shoot out from the logo and swallow their own tails. */
function shards(t: number): Shard[] {
  const x = (t - LOCK) / SHARD_TIME;
  if (x <= 0 || x >= 1) return [];
  const head = 1 - (1 - x) ** 4;
  const tail = x * x;
  return SHARDS.map(({ from, towards: [dx, dy], length, red }) => {
    const at = (share: number): Point => [from[0] + dx * length * share, from[1] + dy * length * share];
    const [a, b] = [at(tail), at(head)];
    const neck = at(lerp(tail, head, 0.75));
    const width = 0.055 * (1 - x * x);
    return {
      poly: [a, [neck[0] - dy * width, neck[1] + dx * width], b, [neck[0] + dy * width, neck[1] - dx * width]] as Poly,
      colour: red ? "red" : "redLight",
    };
  });
}

// ---- a frame

/** The three trailing layers are this far apart in time. */
const TRAIL = 0.04;
/** A copy this close to its shape (a share of a cell) would only fringe it, and is not drawn. */
const HIDDEN = 0.14;
/** A copy with less area than this (in cells) is a flap seen nearly edge-on: it would be a needle, not a layer. */
const SLIVER = 0.4;

export type Frame = {
  white: Poly[];
  /** Red shapes that move: the backs of the folding pieces and the corners cut off. */
  red: Poly[];
  /** Copies of the moving shapes a moment ago: Red light, Red, and Red dim, front to back. */
  trails: [Poly[], Poly[], Poly[]];
  blade: Poly | null;
  shards: Shard[];
};

const area = (poly: Poly) =>
  Math.abs(poly.reduce((sum, [x, y], i) => sum + x * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * y, 0)) / 2;

const apart = (a: Poly, b: Poly) => a.length !== b.length || a.some((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]) > HIDDEN);

/** The shapes that smear with movement, in device pixels: the White ones and the Red ones. */
export function solidsAt(layout: Layout, t: number): { white: Poly[]; red: Poly[] } {
  if (t >= LOCK) return { white: logoPolys(layout, pushAt(t), nudgeAt(t, layout.dpr)), red: [] };
  const view = camera(layout, t);
  const { white, red } = solids(t, layout.portrait);
  return { white: white.map(view), red: red.map(view) };
}

/** Everything on the screen at `t`. */
export function frameAt(layout: Layout, t: number): Frame {
  const view = camera(layout, t);
  const trails: Frame["trails"] = [[], [], []];
  // Nothing trails once the gaps close: the pieces then move as one.
  if (t < CLOSE.from) {
    const now = solids(t, layout.portrait);
    const current = new Map<number, Poly>();
    now.keys.white.forEach((key, i) => current.set(key, now.white[i]));
    now.keys.red.forEach((key, i) => current.set(key, now.red[i]));
    trails.forEach((layer, k) => {
      const before = solids(t - TRAIL * (k + 1), layout.portrait);
      const add = (key: number, cells: Poly) => {
        const at = current.get(key);
        // The corners that the blade sends off fly alone: a trail would make a flock of them.
        if (at && key < PIECES.length && apart(at, cells) && area(cells) > SLIVER) layer.push(view(cells));
      };
      before.keys.white.forEach((key, i) => add(key, before.white[i]));
      before.keys.red.forEach((key, i) => add(key, before.red[i]));
    });
  }
  const cut = blade(t);
  return {
    ...solidsAt(layout, t),
    trails,
    blade: cut && view(cut),
    shards: shards(t).map((shard) => ({ ...shard, poly: view(shard.poly) })),
  };
}

import { frameAt, LOCK, solidsAt, type Layout, type Poly } from "./loader-film";
import { diveAt, faceAt, shadow, type DiveStart } from "./logo-dive";
import { channels, loadPalette } from "./palette";

// The one canvas of the film and the dive (`DESIGN.md`, Effects). It draws the polygons of
// `loader-film.ts` and the geometry of `logo-dive.ts`, with the motion blur of a real shutter: a
// moving shape is drawn at several moments of half a frame and the moments are averaged, so it
// smears along its own path and is sharp at rest. The colour is averaged through its coverage,
// which is added up in steps that divide 255 exactly, and coloured once, so no colour darkens.

/** A 180 degree shutter at 60 frames a second, in seconds. */
const SHUTTER = 1 / 120;
/**
 * The moments a shape takes at full size. A faster one takes more, and is averaged at half the size:
 * its smear hides that, and it costs a quarter.
 */
const FINE_COUNT = 5;
/** A shape that moves less than this many device pixels during the shutter is at rest. */
const STILL = 0.75;
/** The counts of moments that divide 255. */
const COUNTS = [1, 3, 5, 15, 17, 51];
/** The face is wide, and so costs the most to average; it takes this many moments at most. */
const FACE_COUNT = 17;

/** How many moments a shape that moves `moved` device pixels during the shutter takes, `max` at most. */
export function samplesFor(moved: number, max: number) {
  if (moved < STILL) return 1;
  const allowed = COUNTS.filter((count) => count <= max);
  return allowed.find((count) => count >= 3 && moved / count <= 2) ?? allowed.at(-1)!;
}

/** The `count` moments of the shutter around `t`. */
export const shutterTimes = (t: number, count: number) =>
  count === 1 ? [t] : Array.from({ length: count }, (_, i) => t + SHUTTER * ((i + 0.5) / count - 0.5));

type Rgb = readonly [number, number, number];

const mix = (from: Rgb, to: Rgb, share: number): Rgb => [0, 1, 2].map((i) => from[i] + (to[i] - from[i]) * share) as unknown as Rgb;
const css = ([r, g, b]: Rgb) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;

export type Band = {
  /** The half widths of the band's outer and inner edges; a hole is half as high as it is wide. */
  outer: number;
  inner: number;
  /** The share of the shutter it was outside the face's hole: what is drawn there already stays by this much. */
  keep: number;
  /** What is added: its colour, and the share of the shutter it stood there. */
  colour: Rgb;
  alpha: number;
};

/**
 * The tunnel between the holes, averaged over the moments of a shutter. Every edge is a rectangle
 * about one centre, so the window falls into bands between them, and in each band every moment is
 * one of five things: outside the face's hole, in one of three layers, or in the page's hole. The
 * average is exact, and its bands tile the window once, whatever the number of moments.
 */
export function bandsOf(
  moments: { holes: readonly number[]; clear: number }[],
  { black, layers }: { black: Rgb; layers: readonly Rgb[] },
): Band[] {
  const edges = [...new Set(moments.flatMap((moment) => moment.holes))].sort((a, b) => b - a);
  return edges.map((outer, i) => {
    const inner = edges[i + 1] ?? 0;
    const middle = (outer + inner) / 2;
    let keep = 0;
    let alpha = 0;
    const sum = [0, 0, 0];
    const add = (colour: Rgb, share: number) => {
      alpha += share;
      for (let c = 0; c < 3; c++) sum[c] += colour[c] * share;
    };
    for (const { holes, clear } of moments) {
      const within = holes.filter((half) => middle < half).length;
      const share = 1 / moments.length;
      if (within === 0) keep += share;
      else if (within < holes.length) add(layers[within - 1], share);
      // The page's hole is Black until it has cleared.
      else if (clear < 1) add(black, share * (1 - clear));
    }
    const colour = alpha > 0 ? (sum.map((value) => value / alpha) as unknown as Rgb) : black;
    return { outer, inner, keep: Math.round(keep * 1e6) / 1e6, colour, alpha: Math.round(alpha * 1e6) / 1e6 };
  });
}

/** Adds a polygon to a path, wound one way whatever its shape, so a path of many is their union. */
function trace(path: Path2D, poly: Poly) {
  const turn = poly.reduce((sum, [x, y], i) => sum + x * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * y, 0);
  const points = turn < 0 ? [...poly].reverse() : poly;
  points.forEach(([x, y], i) => (i === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
  path.closePath();
}

const pathOf = (polys: Poly[]) => {
  const path = new Path2D();
  polys.forEach((poly) => trace(path, poly));
  return path;
};

/** The furthest any corner of a shape moved between two moments, over the shapes both have. */
const movedBetween = (before: Poly[], after: Poly[]) =>
  before.reduce(
    (most, poly, i) =>
      after[i]?.length === poly.length
        ? poly.reduce((far, [x, y], k) => Math.max(far, Math.hypot(after[i][k][0] - x, after[i][k][1] - y)), most)
        : most,
    0,
  );

/** `movedBetween` over what the window shows of the shapes: a corner far outside it counts at the window's edge. */
export function movedInWindow(before: Poly[], after: Poly[], width: number, height: number) {
  const seen = (polys: Poly[]): Poly[] =>
    polys.map((poly) => poly.map(([x, y]) => [Math.min(Math.max(x, 0), width), Math.min(Math.max(y, 0), height)]));
  return movedBetween(seen(before), seen(after));
}

/**
 * The shapes of the moments of one shutter, by how far each moves in it: those that stay put, to be
 * drawn once and sharp, those that move a few pixels, and the fast ones. A shape is the one at the
 * same place in every moment's list; when one appears or goes meanwhile, every shape counts as fast.
 */
export function splitByMovement(moments: Poly[][]): { still: Poly[]; slow: Poly[][]; fast: Poly[][] } {
  const [first] = moments;
  if (moments.some((moment) => moment.length !== first.length)) return { still: [], slow: [], fast: moments };
  const moved = first.map((poly, i) => movedBetween([poly], [moments[moments.length - 1][i]]));
  const those = (test: (distance: number) => boolean) => {
    const picked = moved.flatMap((distance, i) => (test(distance) ? [i] : []));
    return picked.length === 0 ? [] : moments.map((moment) => picked.map((i) => moment[i]));
  };
  return {
    still: first.filter((_, i) => moved[i] < STILL),
    slow: those((distance) => distance >= STILL && distance <= 2 * FINE_COUNT),
    fast: those((distance) => distance > 2 * FINE_COUNT),
  };
}

export type Painter = {
  /** The film's frame at `t`, on opaque Black. */
  film(layout: Layout, t: number, most: number): void;
  /** The dive's frame `u` seconds in: the page shows wherever the canvas is left empty. */
  dive(layout: Layout, u: number, start: DiveStart, most: number): void;
};

/** Reads the colours from `style`, the root's, and draws on `canvas`, already sized to the layout. */
export function createPainter(canvas: HTMLCanvasElement, style: CSSStyleDeclaration): Painter {
  loadPalette(style);
  const black = channels("black");
  const white = channels("white");
  const red = channels("red");
  /** The three layers, front to back: behind the White in the film's trails, and behind the face in the dive. */
  const layers = [channels("redLight"), red, channels("redDim")] as const;

  const context = canvas.getContext("2d")!;
  const scratch = document.createElement("canvas");
  const pad = scratch.getContext("2d")!;

  const fill = (polys: Poly[], colour: Rgb) => {
    if (polys.length === 0) return;
    context.fillStyle = css(colour);
    context.fill(pathOf(polys));
  };

  /** Adds up the coverage of the moments' shapes on the scratch canvas at `size`, colours it, and draws it. */
  const average = (moments: Poly[][], paint: string | CanvasGradient, size: 0.5 | 1) => {
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const moment of moments) {
      for (const poly of moment) {
        for (const [x, y] of poly) {
          left = Math.min(left, x);
          top = Math.min(top, y);
          right = Math.max(right, x);
          bottom = Math.max(bottom, y);
        }
      }
    }
    // Whole pixels of the scratch canvas, with a margin that stays empty around the shapes.
    const step = 1 / size;
    left = Math.max(0, Math.floor(left / step) - 1) * step;
    top = Math.max(0, Math.floor(top / step) - 1) * step;
    right = Math.min(canvas.width, (Math.ceil(right / step) + 1) * step);
    bottom = Math.min(canvas.height, (Math.ceil(bottom / step) + 1) * step);
    if (right <= left || bottom <= top) return;
    const box = [left, top, right - left, bottom - top] as const;

    if (scratch.width !== canvas.width || scratch.height !== canvas.height) {
      scratch.width = canvas.width;
      scratch.height = canvas.height;
    }
    pad.setTransform(size, 0, 0, size, 0, 0);
    pad.globalCompositeOperation = "source-over";
    pad.globalAlpha = 1;
    // Beyond the box too: enlarging a half size box reads its neighbours, which a frame before may have filled.
    pad.clearRect(left - 2 * step, top - 2 * step, box[2] + 4 * step, box[3] + 4 * step);
    // The coverage of each moment, added up.
    pad.globalCompositeOperation = "lighter";
    pad.globalAlpha = 1 / moments.length;
    pad.fillStyle = "#fff";
    for (const moment of moments) pad.fill(pathOf(moment));
    // The colour, on what is covered and as much as it is covered.
    pad.globalCompositeOperation = "source-atop";
    pad.globalAlpha = 1;
    pad.fillStyle = paint;
    pad.fillRect(...box);
    context.drawImage(scratch, left * size, top * size, box[2] * size, box[3] * size, ...box);
  };

  /**
   * Fills the average of the shapes of several moments, in one colour or gradient. Shapes that are
   * `apart` from one another are averaged by how fast each moves; shapes that share edges are
   * averaged as one, or a seam would show between them.
   */
  const smear = (moments: Poly[][], colour: Rgb | CanvasGradient, apart = false) => {
    const paint = colour instanceof CanvasGradient ? colour : css(colour);
    const once = (shapes: Poly[]) => {
      if (shapes.length === 0) return;
      context.fillStyle = paint;
      context.fill(pathOf(shapes));
    };
    const size = (count: number) => (count > FINE_COUNT ? 0.5 : 1);
    if (moments.length === 1) once(moments[0]);
    else if (!apart) average(moments, paint, size(moments.length));
    else {
      const { still, slow, fast } = splitByMovement(moments);
      once(still);
      if (slow.length > 0) {
        const count = Math.min(FINE_COUNT, slow.length);
        average(
          Array.from({ length: count }, (_, i) => slow[Math.floor(((i + 0.5) * slow.length) / count)]),
          paint,
          1,
        );
      }
      if (fast.length > 0) average(fast, paint, size(fast.length));
    }
  };

  const reset = () => {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalCompositeOperation = "source-over";
    context.globalAlpha = 1;
  };

  return {
    film(layout, t, most) {
      reset();
      context.fillStyle = css(black);
      context.fillRect(0, 0, canvas.width, canvas.height);
      const frame = frameAt(layout, t);
      for (let k = layers.length - 1; k >= 0; k--) fill(frame.trails[k], layers[k]);

      let count = 1;
      if (t < LOCK) {
        const [before, after] = [solidsAt(layout, t - SHUTTER / 2), solidsAt(layout, t + SHUTTER / 2)];
        count = samplesFor(Math.max(movedBetween(before.white, after.white), movedBetween(before.red, after.red)), most);
      }
      const moments = count === 1 ? [frame] : shutterTimes(t, count).map((at) => solidsAt(layout, at));
      // Red over White: the back of a folding flap covers the piece it folds away from.
      // Before the lock no two pieces share an edge.
      smear(moments.map((moment) => moment.white), white, t < LOCK);
      smear(moments.map((moment) => moment.red), red, t < LOCK);

      for (const shard of frame.shards) fill([shard.poly], shard.colour === "red" ? red : layers[0]);
      if (frame.blade) fill([frame.blade], red);
    },

    dive(layout, u, start, most) {
      reset();
      context.clearRect(0, 0, canvas.width, canvas.height);
      const now = diveAt(layout, u, start);

      // How far the edges in the window move during the shutter.
      const reach = Math.max(canvas.width, 2 * canvas.height);
      const [before, after] = [diveAt(layout, Math.max(0, u - SHUTTER / 2), start), diveAt(layout, u + SHUTTER / 2, start)];
      const moved = Math.max(...now.holes.map((_, k) => Math.abs(Math.min(after.holes[k], reach) - Math.min(before.holes[k], reach))));
      const count = samplesFor(moved, most);

      // Outside the face's hole: the cover's Black and the White face, falling into shadow.
      context.fillStyle = css(black);
      context.fillRect(0, 0, canvas.width, canvas.height);
      if (now.shade < 1) {
        // The face's outer edges move faster than the holes, so the face is counted by what the window shows of it.
        const [then, next] = [u - SHUTTER / 2, u + SHUTTER / 2].map((at) => faceAt(layout, Math.max(0, at), start));
        const faceCount = samplesFor(movedInWindow(then, next, canvas.width, canvas.height), Math.min(most, FACE_COUNT));
        const faces = shutterTimes(u, faceCount).map((at) => {
          const moment = diveAt(layout, Math.max(0, at), start);
          const [x, y] = moment.centre;
          const half = moment.holes[0];
          // The hole is filled here and opened below, moment by moment, so its edge is averaged once.
          const hole: Poly = [
            [x - half, y - half / 2],
            [x + half, y - half / 2],
            [x + half, y + half / 2],
            [x - half, y + half / 2],
          ];
          return [...faceAt(layout, Math.max(0, at), start), hole];
        });
        // The light on the face comes from the tunnel: the further from the hole, the sooner it is in shadow.
        const [x, y] = now.centre;
        const light = context.createRadialGradient(x, y, 1.15 * now.scale * layout.C, x, y, 3.2 * now.scale * layout.C);
        light.addColorStop(0, css(mix(white, black, now.shade ** 2.2)));
        light.addColorStop(1, css(mix(white, black, Math.min(1, 1.9 * now.shade))));
        smear(faces, light);
      }

      const moments = shutterTimes(u, count).map((at) => {
        const moment = diveAt(layout, Math.max(0, at), start);
        return { holes: moment.holes.map(Math.round), clear: moment.clear };
      });
      // A layer that comes close falls into shadow along the reds, so none of them turns to mud or flashes.
      const shaded = layers.map((colour, k) =>
        mix(colour, k < 2 ? layers[2] : black, (k < 2 ? 0.8 : 0.4) * shadow(now.scale * (now.holes[k] / now.holes[0]), 3.6, 13)),
      );
      const [px, py] = now.centre.map(Math.round);
      const rect = (path: Path2D, half: number) => path.rect(px - half, py - Math.round(half / 2), 2 * half, 2 * Math.round(half / 2));
      for (const band of bandsOf(moments, { black, layers: shaded })) {
        const path = new Path2D();
        rect(path, band.outer);
        if (band.inner > 0) rect(path, band.inner);
        if (band.keep < 1) {
          context.globalCompositeOperation = "destination-out";
          context.globalAlpha = 1 - band.keep;
          context.fillStyle = "#000";
          context.fill(path, "evenodd");
        }
        if (band.alpha > 0) {
          context.globalCompositeOperation = "lighter";
          context.globalAlpha = band.alpha;
          context.fillStyle = css(band.colour);
          context.fill(path, "evenodd");
        }
      }
      reset();
    },
  };
}

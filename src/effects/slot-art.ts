import { gsap } from "./motion-engine";
import { snap } from "./device-pixels";

// The empty slots' living ASCII number (`DESIGN.md`, Effects, Ring Carousel 3D). The slot's number
// is drawn as a mask in Pixelify Sans and sampled into a grid of glyph cells: inside the digits a
// flowing noise picks the glyph's density, outside it a faint dust drifts. Entrance Choreography
// types it on: while `reveal` is below 1, a cell is drawn once `reveal` has passed its own order,
// left to right with a little scatter.

const RAMP = " .:-=+*#%@";
/** A glyph cell, in CSS pixels. */
const CELL_W = 9;
const CELL_H = 16;
/** Redraws a second: the card at the front, and every other card that is drawn (a slow flow, so 12 reads the same and costs a quarter less). */
export const FRONT_RATE = 16;
export const OTHER_RATE = 12;
/** The moment of the still frame that motion off draws. */
const STILL_AT = 3.2;
/** The canvas's pixel ratio is at most this, as the glyph sheets are. */
const MAX_DPR = 2;
/** A frame longer than this is taken as this long. */
const LONGEST_FRAME = 0.05;
/** The most cards drawn in one frame: a card due after that waits for the next, so no frame carries every draw. */
const DRAWS_PER_FRAME = 2;

export type Clock = { acc: number };

/** The clock of card `index` of `count`: they start apart, so the draws of all the cards never land in one frame. */
export const startClock = (index: number, count: number): Clock => ({ acc: index / count / OTHER_RATE });

/**
 * Moves a card's clock on by `dt` seconds. Returns whether its digits are drawn now: when a period
 * has passed, and the card is on screen and not held back by the ring.
 */
export function tickClock(clock: Clock, dt: number, state: { front: boolean; visible: boolean; held: boolean }) {
  clock.acc += dt;
  const period = 1 / (state.front ? FRONT_RATE : OTHER_RATE);
  if (clock.acc < period) return false;
  clock.acc %= period;
  return state.visible && !state.held;
}

/**
 * Which of the cards that want a draw are drawn in this frame: at most `limit`, taken in order from
 * `from` and wrapping round. The others stay wanted and come first in a later frame.
 */
export function takeDraws(wanted: boolean[], limit: number, from: number) {
  const taken: number[] = [];
  for (let k = 0; k < wanted.length && taken.length < limit; k++) {
    const i = (from + k) % wanted.length;
    if (wanted[i]) taken.push(i);
  }
  return taken;
}

export type SlotArt = {
  readonly canvas: HTMLCanvasElement;
  /** How much of the number is typed on, 0 to 1. The entrance tweens it. */
  reveal: number;
  /** Whether the card is at the front, which redraws it faster. */
  front: boolean;
  /** Whether the ring holds the card back (a slot of the plain row that is not on show): it draws nothing. */
  held: boolean;
  /** Draws it again now, as it stands. */
  redraw(): void;
};

type Cell = { cols: number; rows: number; mask: Float32Array; left: number; top: number };
type Sheet = { canvas: HTMLCanvasElement; width: number; height: number };

const hash = (x: number, y: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Smooth value noise at (x, y). */
const noise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return (
    (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) +
    (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v
  );
};

/**
 * Sets up the living number of each empty slot: one canvas each. `held` of a card is set by the
 * ring, `front` too. With `still` (motion off) each card is drawn once, as a still frame, and again
 * only when its size changes. Returns the cards and the cleanup.
 */
export function setupSlotArt(canvases: HTMLCanvasElement[], { still }: { still: boolean }) {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  const colours = {
    ink: token("--color-white"),
    dim: token("--color-ink-mute"),
    red: token("--color-red"),
    orange: token("--color-orange"),
  };
  const monoFace = token("--font-jetbrains");
  const pixelFace = token("--font-pixelify");

  // One glyph sprite sheet per colour keeps the per-frame cost to drawImage calls.
  const sheets = new Map<string, Sheet>();
  const sheet = (colour: string, dpr: number) => {
    const key = `${colour}|${dpr}`;
    let found = sheets.get(key);
    if (!found) {
      const width = Math.round(CELL_W * dpr);
      const canvas = document.createElement("canvas");
      canvas.width = width * RAMP.length;
      canvas.height = Math.round(CELL_H * dpr);
      const g = canvas.getContext("2d")!;
      g.fillStyle = colour;
      g.font = `500 ${Math.round(13 * dpr)}px ${monoFace}`;
      g.textBaseline = "alphabetic";
      g.textAlign = "center";
      [...RAMP].forEach((glyph, i) => {
        if (glyph !== " ") g.fillText(glyph, width * i + width / 2, Math.round(12 * dpr));
      });
      found = { canvas, width, height: canvas.height };
      sheets.set(key, found);
    }
    return found;
  };

  type State = {
    art: SlotArt;
    label: string;
    context: CanvasRenderingContext2D;
    clock: Clock;
    visible: boolean;
    dirty: boolean;
    dpr: number;
    cell: Cell | null;
  };

  /** The digits' mask, drawn at real size and averaged per glyph cell. False while the canvas has no size. */
  const build = (s: State) => {
    const { canvas } = s.art;
    // The layout size: a slot that stands turned in depth has a projected box of another size.
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 10) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    s.dpr = dpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const cols = Math.floor(width / CELL_W);
    const rows = Math.floor(height / CELL_H);
    const probe = document.createElement("canvas");
    probe.width = cols * CELL_W;
    probe.height = rows * CELL_H;
    const g = probe.getContext("2d", { willReadFrequently: true })!;
    g.fillStyle = "rgb(255 255 255)";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `700 ${Math.min(probe.height * 0.98, probe.width * 0.5)}px ${pixelFace}`;
    g.fillText(s.label, probe.width / 2, probe.height * 0.53);
    const pixels = g.getImageData(0, 0, probe.width, probe.height).data;
    const mask = new Float32Array(cols * rows);
    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        let sum = 0;
        for (let y = 0; y < CELL_H; y += 4) {
          for (let x = 0; x < CELL_W; x += 3) sum += pixels[((cy * CELL_H + y) * probe.width + cx * CELL_W + x) * 4 + 3];
        }
        mask[cy * cols + cx] = sum / 255 / (4 * 3);
      }
    }
    s.cell = {
      cols,
      rows,
      mask,
      left: Math.round((width - cols * CELL_W) / 2),
      top: Math.round((height - rows * CELL_H) / 2),
    };
    s.dirty = true;
    return true;
  };

  const draw = (s: State, time: number) => {
    const { context: g, cell, dpr } = s;
    if (!cell) return;
    const { cols, rows, mask } = cell;
    g.clearRect(0, 0, s.art.canvas.width, s.art.canvas.height);
    const ink = sheet(colours.ink, dpr);
    const dim = sheet(colours.dim, dpr);
    const red = sheet(colours.red, dpr);
    const orange = sheet(colours.orange, dpr);
    const reveal = s.art.reveal;
    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        if (reveal < 1 && (cx / cols) * 0.82 + hash(cx + 5, cy + 9) * 0.18 > reveal) continue;
        const m = mask[cy * cols + cx];
        const flow =
          noise(cx * 0.16 + time * 0.35, cy * 0.24 - time * 0.5) * 0.65 +
          noise(cx * 0.4 - time * 0.6, cy * 0.5 + time * 0.4) * 0.35;
        let index: number;
        let sprite = dim;
        if (m > 0.12) {
          const value = Math.min(1, m * (0.55 + flow * 0.75) + 0.1);
          index = Math.min(9, Math.max(1, Math.floor(value * 9.99)));
          sprite = m > 0.8 ? (index > 7 ? red : index > 5 ? orange : ink) : flow > 0.62 ? orange : red;
          if (m < 0.45 && flow < 0.4) sprite = dim;
        } else {
          const dust = flow + hash(cx, cy) * 0.35 - 0.2;
          if (dust < 0.72) continue;
          index = dust > 0.95 ? 3 : dust > 0.82 ? 2 : 1;
        }
        g.globalAlpha = m > 0.12 ? 1 : 0.55;
        g.drawImage(
          sprite.canvas,
          sprite.width * index,
          0,
          sprite.width,
          sprite.height,
          snap(cell.left + cx * CELL_W, dpr),
          snap(cell.top + cy * CELL_H, dpr),
          sprite.width,
          sprite.height,
        );
      }
    }
    g.globalAlpha = 1;
  };

  const states: State[] = canvases.map((canvas, index) => {
    const s: State = {
      art: {
        canvas,
        reveal: 1,
        front: false,
        held: false,
        redraw: () => {
          s.dirty = true;
        },
      },
      label: canvas.dataset.n!,
      context: canvas.getContext("2d")!,
      clock: startClock(index, canvases.length),
      visible: false,
      dirty: true,
      dpr: 1,
      cell: null,
    };
    return s;
  });

  // A card is drawn only while it is on screen.
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const s = states.find((state) => state.art.canvas.closest("[data-slot]") === entry.target)!;
      s.visible = entry.isIntersecting;
      if (s.visible && !s.cell) build(s);
    }
  });
  states.forEach((s) => observer.observe(s.art.canvas.closest("[data-slot]")!));

  const rebuild = () =>
    states.forEach((s) => {
      s.cell = null;
      if (s.visible) build(s);
    });
  addEventListener("resize", rebuild);
  // The faces the digits and the glyphs are drawn in: the masks are made again once they are there.
  let gone = false;
  void Promise.all([
    document.fonts.load(`700 32px ${pixelFace}`),
    document.fonts.load(`500 13px ${monoFace}`),
  ]).then(() => {
    if (gone) return;
    sheets.clear();
    rebuild();
  });

  // The masks of the cards not yet on screen are made while the page is idle, one per idle slice and
  // none in the middle of a drag, so the frame that brings a card into view carries none of that work.
  let warmed = 0;
  let warmTimer = 0;
  const idle = (run: () => void) =>
    "requestIdleCallback" in window ? void requestIdleCallback(run, { timeout: 800 }) : void setTimeout(run, 80);
  const warm = () => {
    if (gone || warmed >= states.length) return;
    const s = states[warmed++];
    if (!s.cell) build(s);
    idle(warm);
  };
  void document.fonts.ready.then(() => {
    warmTimer = window.setTimeout(() => idle(warm), 3000);
  });

  // Each card has its own clock, so their frames fall in different ticks and the cost is spread. A card
  // whose number was asked for again (`redraw`, the entrance) is drawn on the next tick whatever its clock.
  let cursor = 0;
  const tick = (time: number, deltaTime: number) => {
    const dt = Math.min(LONGEST_FRAME, deltaTime / 1000);
    const wanted = states.map((s) => {
      const due = tickClock(s.clock, dt, { front: s.art.front, visible: s.visible, held: s.art.held });
      return (still ? s.dirty : due || s.dirty) && s.visible && !s.art.held;
    });
    const taken = takeDraws(wanted, DRAWS_PER_FRAME, cursor);
    // What is not drawn now stays wanted for the next frame.
    states.forEach((s, i) => {
      if (wanted[i] && !taken.includes(i)) s.dirty = true;
    });
    for (const i of taken) {
      const s = states[i];
      if (!s.cell && !build(s)) continue;
      s.dirty = false;
      draw(s, still ? STILL_AT : time);
    }
    if (taken.length) cursor = (taken[taken.length - 1] + 1) % states.length;
  };
  gsap.ticker.add(tick);

  return {
    arts: states.map((s) => s.art),
    cleanup() {
      gone = true;
      clearTimeout(warmTimer);
      gsap.ticker.remove(tick);
      observer.disconnect();
      removeEventListener("resize", rebuild);
    },
  };
}

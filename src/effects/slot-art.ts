import type { Plan } from "@/background/frame-plan";
import { snap } from "./device-pixels";
import { gsap } from "./motion-engine";
import { createTickerLoop } from "./ticker-host";

// The empty slots' living ASCII number (`DESIGN.md`, Effects, Ring Carousel 3D). The slot's number
// is drawn as a mask in Pixelify Sans and sampled into a grid of glyph cells: inside the digits a
// flowing noise picks the glyph's density, outside it a faint dust drifts. Entrance Choreography
// types it on: while `reveal` is below 1, a cell is drawn once `reveal` has passed its own order,
// left to right with a little scatter. The cards are drawn on the page's ticker only while one of
// them has something to draw (`createTickerLoop`): with motion on, while a card is on screen; with
// motion off, until each card has had its one still frame.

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
/** The most cards drawn in one frame: a card due after that waits for the next, so no frame carries every draw. */
const DRAWS_PER_FRAME = 2;

export type Clock = { acc: number };

/** The clock of card `index` of `count`: they start apart, so the draws of all the cards never land in one frame. */
export const startClock = (index: number, count: number): Clock => ({ acc: index / count / OTHER_RATE });

/**
 * Moves a card's clock on by `dt` seconds. Returns whether a period has passed: the card's digits
 * are due, and are drawn if the card can be drawn (`drawable`).
 */
export function tickClock(clock: Clock, dt: number, front: boolean) {
  clock.acc += dt;
  const period = 1 / (front ? FRONT_RATE : OTHER_RATE);
  if (clock.acc < period) return false;
  clock.acc %= period;
  return true;
}

/**
 * Which of the cards that want a draw are drawn in this frame: at most `limit`, taken in order from
 * `from` and wrapping round, written into `taken` (emptied first, so a loop keeps one array and a
 * frame makes none). The others stay wanted and come first in a later frame.
 */
export function takeDraws(wanted: readonly boolean[], limit: number, from: number, taken: number[] = []) {
  taken.length = 0;
  for (let k = 0; k < wanted.length && taken.length < limit; k++) {
    const i = (from + k) % wanted.length;
    if (wanted[i]) taken.push(i);
  }
  return taken;
}

/** What a card says about itself to the loop. */
export type Card = {
  /** Its slot is on screen. */
  visible: boolean;
  /** The ring holds it back. */
  held: boolean;
  /** Its number is to be drawn again now, whatever its clock says. */
  dirty: boolean;
  /** Its glyph grid, once the canvas has a size to make it from. */
  cell: unknown;
};

/** Whether the card can be drawn now: on screen, not held back, and sized. */
export const drawable = (card: Card) => card.visible && !card.held && card.cell !== null;

/** Whether a card is drawn in this frame: its digits are due, or it was asked for, and it can be drawn. */
export const wants = (due: boolean, card: Card) => (due || card.dirty) && drawable(card);

/**
 * What the loop does. With motion on, it runs while any card can be drawn, since the digits live.
 * With motion off, it redraws while a card that can be drawn has not had its still frame, then
 * rests. With nothing to draw it rests, and asks the browser for no frame.
 */
export function planCards(cards: readonly Card[], still: boolean): Plan {
  for (let i = 0; i < cards.length; i++) {
    if (drawable(cards[i]) && (!still || cards[i].dirty)) return still ? "redraw" : "run";
  }
  return "rest";
}

/** A card as the frame's choice sees it: its clock and whether it is at the front, besides what the loop reads. */
export type Drawn = Card & { clock: Clock; front: boolean };

/**
 * The choice of one frame, made in place: moves every clock on (with motion on), marks in `wanted`
 * the cards to draw, and writes into `taken` the ones this frame draws, at most `DRAWS_PER_FRAME`
 * from `cursor` on. A card wanted but not taken stays `dirty`, so it is drawn first in a later
 * frame. Returns the next `cursor`. `wanted` and `taken` are the loop's own arrays, so the frame
 * makes no object.
 */
export function chooseDraws(cards: Drawn[], dt: number, run: boolean, cursor: number, wanted: boolean[], taken: number[]) {
  for (let i = 0; i < cards.length; i++) {
    // Motion off has no clock: a card is drawn once, and again when it is asked for.
    const due = run && tickClock(cards[i].clock, dt, cards[i].front);
    wanted[i] = wants(due, cards[i]);
  }
  takeDraws(wanted, DRAWS_PER_FRAME, cursor, taken);
  for (let i = 0; i < cards.length; i++) {
    if (wanted[i] && !taken.includes(i)) cards[i].dirty = true;
  }
  return taken.length ? (taken[taken.length - 1] + 1) % cards.length : cursor;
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
    redLight: token("--color-red-light"),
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

  type Sprites = { ink: Sheet; dim: Sheet; red: Sheet; redLight: Sheet };
  type State = Card & {
    art: SlotArt;
    label: string;
    context: CanvasRenderingContext2D;
    clock: Clock;
    front: boolean;
    held: boolean;
    visible: boolean;
    dirty: boolean;
    dpr: number;
    cell: Cell | null;
    /** The glyph sheets of the card's pixel ratio, taken when it is built so a draw looks nothing up. */
    sprites: Sprites | null;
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
    s.sprites = {
      ink: sheet(colours.ink, dpr),
      dim: sheet(colours.dim, dpr),
      red: sheet(colours.red, dpr),
      redLight: sheet(colours.redLight, dpr),
    };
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
    const { context: g, cell, dpr, sprites } = s;
    if (!cell || !sprites) return;
    const { cols, rows, mask } = cell;
    g.clearRect(0, 0, s.art.canvas.width, s.art.canvas.height);
    const { ink, dim, red, redLight } = sprites;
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
          sprite = m > 0.8 ? (index > 7 ? red : index > 5 ? redLight : ink) : flow > 0.62 ? redLight : red;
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
        // The ring sets these on each of its updates; a card that is let go wakes the loop.
        get front() {
          return s.front;
        },
        set front(value) {
          s.front = value;
        },
        get held() {
          return s.held;
        },
        set held(value) {
          if (value === s.held) return;
          s.held = value;
          if (!value) wake();
        },
        redraw: () => {
          s.dirty = true;
          wake();
        },
      },
      label: canvas.dataset.n!,
      context: canvas.getContext("2d")!,
      clock: startClock(index, canvases.length),
      front: false,
      held: false,
      visible: false,
      dirty: true,
      dpr: 1,
      cell: null,
      sprites: null,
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
    wake();
  });
  states.forEach((s) => observer.observe(s.art.canvas.closest("[data-slot]")!));

  const rebuild = () => {
    states.forEach((s) => {
      s.cell = null;
      if (s.visible) build(s);
    });
    wake();
  };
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
  // whose number was asked for again (`redraw`, a resize) is drawn on the next tick whatever its clock.
  // The loop keeps these and makes nothing in a frame.
  const wanted: boolean[] = states.map(() => false);
  const taken: number[] = [];
  let cursor = 0;
  const frame = (dt: number, run: boolean) => {
    cursor = chooseDraws(states, dt, run, cursor, wanted, taken);
    for (let k = 0; k < taken.length; k++) {
      const s = states[taken[k]];
      s.dirty = false;
      draw(s, still ? STILL_AT : gsap.ticker.time);
    }
  };
  const loop = createTickerLoop("slot-art", () => planCards(states, still), frame);
  /** Something changed that a frame may have to draw: starts the loop if it rests and there is something to draw. */
  function wake() {
    if (gone) return;
    // A card that is on screen and let go but has no grid yet (its canvas had no size) is tried again.
    for (const s of states) if (s.visible && !s.held && !s.cell) build(s);
    if (planCards(states, still) !== "rest") loop.wake();
  }

  return {
    arts: states.map((s) => s.art),
    cleanup() {
      gone = true;
      clearTimeout(warmTimer);
      loop.pause();
      observer.disconnect();
      removeEventListener("resize", rebuild);
    },
  };
}

import { snap, stroke } from "./device-pixels";
import { ROW, boxGlyph, lineStroke, type Layout } from "./boot-layout";
import {
  ANSWER_CPS,
  BANNER,
  BANNER_COLUMNS,
  COMMAND_CPS,
  DIVIDER_DRAW,
  DIVIDER_FADE,
  FADE,
  FLICKER,
  FRAME_DRAW,
  FRAME_FADE,
  FRAME_ROWS,
  GLYPHS,
  GLYPH_SWAP,
  LETTERS,
  LETTER_STEP,
  LOADING_CPS,
  LOCK,
  LOCK_FADE,
  PORTFOLIO,
  PROMPT_CPS,
  PROMPT_PARTS,
  READY,
  READY_CPS,
  ROW_BANNER,
  ROW_DIVIDER,
  ROW_WORD,
  SHADOW,
  START_COMMAND,
  VERSION_COMMAND,
  WORD_CPS,
  WORD_STEP,
  charAt,
  clamp,
  smooth,
  type Schedule,
} from "./boot-timeline";

// Draws the Terminal Boot Loader's panel (`DESIGN.md`, Effects) whole, as a function of the seconds
// since its run began: a canvas 2D in device pixels, every edge on the grid of `boot-layout.ts`.

/** The colours, read from the page's tokens once, as CSS colour strings. Red is the only accent. */
export type Palette = {
  panel: string;
  panel2: string;
  line: string;
  lineDim: string;
  white: string;
  dim: string;
  mute: string;
  red: string;
  redText: string;
};

export type Art = {
  palette: Palette;
  /** The font families, as CSS gives them. */
  mono: string;
  wordmark: string;
  logo: CanvasImageSource | null;
  schedule: Schedule;
  /** What `./piloo.sh --version` prints. */
  answer: string;
};

export type PanelState = {
  /** Seconds since the run began. */
  time: number;
  /** The progress, 0 to 1. */
  progress: number;
  /** When the launch line starts to type; `Infinity` until the progress is done. */
  readyAt: number;
  /** The launch line's underline: how much of it is drawn, and its focus and hover states, each 0 to 1. */
  underline: { drawn: number; focus: number; hover: number };
};

/** Antonio's capitals are this share of its size. */
const WORDMARK_CAP = 0.86;
/** The wordmark's cap height beside the logo (`DESIGN.md`, Brand Identity). */
const WORDMARK_SHARE = 0.6;
const FRAME_ALPHA = 0.62;
const SHADOW_ALPHA = 0.8;
const GLYPH_ALPHA = 0.78;
const GLYPH_ONSET = 0.07;
/** The cell of a progress bar is this share of the font size tall, and its empty square this inset from the cell's sides. */
const BAR_HEIGHT = 0.5;
const BAR_CENTRE = 0.3;
const BAR_INSET = 0.14;

const hash = (a: number, b: number, c: number) =>
  (Math.imul(Math.imul(a + 1, 73856093) ^ Math.imul(b + 1, 19349663) ^ Math.imul(c + 1, 83492791), 2654435761) >>> 0) /
  4294967296;

type Part = { segs: readonly (readonly [text: string, color: string])[]; at: number; cps: number };

export function drawPanel(g: CanvasRenderingContext2D, layout: Layout, art: Art, state: PanelState) {
  const { dpr, fs, columns, cells } = layout;
  const { palette: C, schedule: S } = art;
  const t = state.time;
  const progress = clamp(state.progress, 0, 1);
  const px = (cssPixels: number) => stroke(cssPixels, dpr);
  const fill = (color: string, alpha: number, x: number, y: number, w: number, h: number) => {
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };

  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;

  // The window: the panel, its title bar and rule, and its border.
  const { width, height } = layout;
  const bar = snap(layout.bar, dpr);
  const rule = px(1);
  const border = px(2);
  fill(C.panel, 1, 0, 0, width, height);
  fill(C.panel2, 1, 0, 0, width, bar);
  fill(C.lineDim, 1, 0, bar - rule, width, rule);
  fill(C.line, 1, 0, 0, width, border);
  fill(C.line, 1, 0, height - border, width, border);
  fill(C.line, 1, 0, border, border, height - 2 * border);
  fill(C.line, 1, width - border, border, border, height - 2 * border);

  // The title bar: the logo, never animated, with the wordmark beside it, and the three window glyphs.
  const padX = snap(layout.padX, dpr);
  const middle = (bar - rule) / 2;
  const logo = snap(layout.logo, dpr);
  if (art.logo) g.drawImage(art.logo, padX, Math.round(middle - logo / 2), logo, logo);
  const cap = logo * WORDMARK_SHARE;
  g.font = `700 ${cap / WORDMARK_CAP}px ${art.wordmark}`;
  g.textBaseline = "alphabetic";
  g.textAlign = "left";
  if ("letterSpacing" in g) g.letterSpacing = `${(0.08 * cap) / WORDMARK_CAP}px`;
  g.globalAlpha = 1;
  g.fillStyle = C.white;
  g.fillText("PILOO", padX + logo + Math.round(logo / 2), Math.round(middle + cap / 2));
  if ("letterSpacing" in g) g.letterSpacing = "0px";
  const unit = px(2);
  const glyphTop = Math.round(middle - (5 * unit) / 2);
  const glyphGap = px(14);
  let glyphX = width - padX - 3 * 5 * unit - 2 * glyphGap;
  g.fillStyle = C.mute;
  // Minimise, maximise, close: `_`, a square, a cross.
  g.fillRect(glyphX, glyphTop + 4 * unit, 5 * unit, unit);
  glyphX += 5 * unit + glyphGap;
  g.fillRect(glyphX, glyphTop, 5 * unit, unit);
  g.fillRect(glyphX, glyphTop + 4 * unit, 5 * unit, unit);
  g.fillRect(glyphX, glyphTop + unit, unit, 3 * unit);
  g.fillRect(glyphX + 4 * unit, glyphTop + unit, unit, 3 * unit);
  glyphX += 5 * unit + glyphGap;
  for (let i = 0; i < 5; i++) {
    g.fillRect(glyphX + i * unit, glyphTop + i * unit, unit, unit);
    if (i !== 2) g.fillRect(glyphX + (4 - i) * unit, glyphTop + i * unit, unit, unit);
  }

  // The text: every character on the grid of the font's cell.
  g.font = `400 ${fs * dpr}px ${art.mono}`;
  const line = lineStroke(dpr);
  const x = layout.x;
  const y = layout.y;

  // The cursor follows the last character that has started, and drops to the next row at each Enter.
  const cursor = { column: 0, row: ROW.prompt, at: 0 };
  const note = (at: number, column: number, row: number) => {
    if (t >= at && at >= cursor.at) Object.assign(cursor, { column, row, at });
  };

  const glyph = (char: string, column: number, row: number, color: string, alpha: number) => {
    if (alpha <= 0) return;
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.fillText(char, x(column), layout.baseline(row));
  };
  const box = (char: string, column: number, row: number, color: string, alpha: number) => {
    if (alpha <= 0) return;
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.beginPath();
    for (const [rx, ry, rw, rh] of boxGlyph(char, x(column), y(row), x(column + 1), y(row + 1), line)) g.rect(rx, ry, rw, rh);
    g.fill();
  };

  // A line is a list of parts, each starting at its own moment; character n of a part starts at
  // `at + n / cps` and fades in over `FADE`.
  const typeParts = (parts: readonly Part[], row: number) => {
    let column = 0;
    let lastStart = -1;
    outer: for (const { segs, at, cps } of parts) {
      let n = 0;
      for (const [text, color] of segs) {
        for (const char of text) {
          const start = charAt(at, cps, n++);
          if (t < start) break outer;
          if (char !== " ") glyph(char, column, row, color, smooth((t - start) / FADE));
          column++;
          lastStart = start;
        }
      }
    }
    if (column > 0) note(lastStart, column, row);
  };

  const prompt = PROMPT_PARTS.map(([text, color]) => [text, C[color === "red" ? "redText" : color]] as const);

  // The two commands, each after its own prompt: `--version` prints the version, `--start` the rest.
  typeParts(
    [
      { segs: prompt, at: S.firstPrompt, cps: PROMPT_CPS },
      { segs: [[VERSION_COMMAND, C.white]], at: S.firstCommand, cps: COMMAND_CPS },
    ],
    ROW.prompt,
  );
  note(S.firstEnter, 0, ROW.answer);
  if (t >= S.answer) typeParts([{ segs: [[art.answer, C.mute]], at: S.answer, cps: ANSWER_CPS }], ROW.answer);
  note(S.answerEnter, 0, ROW.secondPrompt);
  typeParts(
    [
      { segs: prompt, at: S.secondPrompt, cps: PROMPT_CPS },
      { segs: [[START_COMMAND, C.white]], at: S.secondCommand, cps: COMMAND_CPS },
    ],
    ROW.secondPrompt,
  );

  // The frame, a grid of `columns` by `FRAME_ROWS` cells: its edges draw in from the top left corner
  // both ways round at once, a character starting when the front reaches it.
  const last = columns - 1;
  const lastRow = FRAME_ROWS - 1;
  const perimeter = 2 * (last + lastRow);
  const half = perimeter / 2;
  const frameChar = (c: number, r: number) => {
    if (r === 0 || r === lastRow) {
      if (c === 0) return r === 0 ? "┌" : "└";
      if (c === last) return r === 0 ? "┐" : "┘";
      return "─";
    }
    if (c === 0) return r === ROW_DIVIDER ? "├" : "│";
    if (c === last) return r === ROW_DIVIDER ? "┤" : "│";
    return "";
  };
  /** The distance along the border from the top left corner, the shorter way round. */
  const along = (c: number, r: number) => {
    const clockwise = r === 0 ? c : c === last ? last + r : r === lastRow ? last + lastRow + (last - c) : perimeter - r;
    return Math.min(clockwise, perimeter - clockwise);
  };
  if (t >= S.frame) {
    for (let r = 0; r < FRAME_ROWS; r++) {
      for (let c = 0; c < columns; c++) {
        const char = frameChar(c, r);
        if (!char) continue;
        const start = S.frame + (along(c, r) / half) * FRAME_DRAW;
        box(char, c, ROW.frame + r, C.mute, smooth((t - start) / FRAME_FADE) * FRAME_ALPHA);
      }
    }
    // The divider, drawn from left to right between its two joints.
    for (let c = 1; c < last; c++) {
      const start = S.divider + ((c - 1) / (last - 2)) * DIVIDER_DRAW;
      box("─", c, ROW.frame + ROW_DIVIDER, C.mute, smooth((t - start) / DIVIDER_FADE) * FRAME_ALPHA);
    }
  }

  // The banner, letter by letter inside the frame. A solid cell is a rectangle of the cell and,
  // before it locks, a random glyph of the background's set in Red at two strengths.
  const bannerColumn = (columns - BANNER_COLUMNS) / 2;
  if (t >= S.banner) {
    LETTERS.forEach(([from, to], letter) => {
      const started = S.banner + letter * LETTER_STEP;
      if (t < started) return;
      const shadowAt = started + FLICKER + LOCK + 0.02;
      for (let r = 0; r < BANNER.length; r++) {
        const row = ROW.frame + ROW_BANNER + r;
        for (let i = from; i < to; i++) {
          const char = BANNER[r][i];
          if (char === " ") continue;
          const column = bannerColumn + i;
          if (char !== "█") {
            box(char, column, row, C.mute, smooth((t - shadowAt) / SHADOW) * SHADOW_ALPHA);
            continue;
          }
          const lockAt = started + FLICKER + ((i - from) / Math.max(1, to - from - 1)) * LOCK + r * 0.008;
          const onset = started + hash(r, i, 0) * GLYPH_ONSET;
          const locked = smooth((t - lockAt) / LOCK_FADE);
          const flicker = smooth((t - onset) / GLYPH_ONSET) * (1 - locked);
          if (flicker > 0.01) {
            // Swapped no faster than every `GLYPH_SWAP`, each cell at its own instants.
            const swap = Math.floor((t - onset + hash(r, i, 1) * GLYPH_SWAP) / GLYPH_SWAP);
            const strong = hash(r, i, swap + 2) >= 0.5;
            const char = GLYPHS[Math.floor(hash(r, i, swap + 9) * GLYPHS.length)];
            glyph(char, column, row, C.red, flicker * GLYPH_ALPHA * (strong ? 1 : 0.5));
          }
          if (locked > 0) fill(C.white, locked, x(column), y(row), x(column + 1) - x(column), y(row + 1) - y(row));
        }
      }
    });
    g.globalAlpha = 1;
  }

  // `Portfolio`, letter-spaced on every other cell, centred on the frame's middle column.
  if (t >= S.word) {
    const first = (columns - 1) / 2 - ((PORTFOLIO.length - 1) * WORD_STEP) / 2;
    for (let i = 0; i < PORTFOLIO.length; i++) {
      const alpha = smooth((t - charAt(S.word, WORD_CPS, i)) / FADE);
      if (alpha <= 0) break;
      glyph(PORTFOLIO[i], first + i * WORD_STEP, ROW.frame + ROW_WORD, C.dim, alpha);
    }
  }

  // The loading line: as wide as the frame, on its grid. `loading [`, the bar's cells, `] `, and the
  // percentage right-aligned in four columns, so it never shifts. The cell being filled fades from
  // the empty square to the filled one in Red. A filled cell is the full width of its cell, so
  // neighbours meet with no gap.
  const barBottom = layout.baseline(ROW.loading) - Math.round(BAR_CENTRE * fs * dpr) + Math.round((BAR_HEIGHT * fs * dpr) / 2);
  const barTop = barBottom - Math.round(BAR_HEIGHT * fs * dpr);
  const revealed = (column: number) => smooth((t - charAt(S.loading, LOADING_CPS, column)) / FADE);
  if (t >= S.loading) {
    "loading ".split("").forEach((char, column) => char !== " " && glyph(char, column, ROW.loading, C.dim, revealed(column)));
    glyph("[", 8, ROW.loading, C.mute, revealed(8));
    for (let i = 0; i < cells; i++) {
      const column = 9 + i;
      const alpha = revealed(column);
      if (alpha <= 0) continue;
      const filled = clamp(progress * cells - i, 0, 1);
      const x0 = x(column);
      const x1 = x(column + 1);
      if (filled < 1) {
        // The empty square: an outline a little narrower than its cell.
        const inset = Math.max(1, Math.round((x1 - x0) * BAR_INSET));
        const left = x0 + inset;
        const right = x1 - inset;
        g.globalAlpha = alpha * (1 - filled) * 0.7;
        g.fillStyle = C.mute;
        g.beginPath();
        g.rect(left, barTop, right - left, line);
        g.rect(left, barBottom - line, right - left, line);
        g.rect(left, barTop + line, line, barBottom - barTop - 2 * line);
        g.rect(right - line, barTop + line, line, barBottom - barTop - 2 * line);
        g.fill();
      }
      if (filled > 0) fill(filled >= 1 ? C.white : C.red, alpha * filled, x0, barTop, x1 - x0, barBottom - barTop);
    }
    glyph("]", 9 + cells, ROW.loading, C.mute, revealed(9 + cells));
    const percent = `${Math.round(progress * 100)}%`.padStart(4);
    const done = progress >= 0.9999;
    for (let i = 0; i < percent.length; i++) {
      if (percent[i] !== " ") glyph(percent[i], 11 + cells + i, ROW.loading, done ? C.white : C.dim, revealed(11 + cells + i));
    }
  }

  // The launch line, typed in White. Once typed, a thin underline draws under it from the left:
  // dim at rest, so it reads as a control; White on keyboard focus; Red on hover, with the text.
  if (t >= state.readyAt) {
    typeParts([{ segs: [[READY, C.white]], at: state.readyAt, cps: READY_CPS }], ROW.ready);
    const { drawn, focus, hover } = state.underline;
    if (drawn > 0) {
      const baseline = layout.baseline(ROW.ready);
      if (hover > 0.01) {
        for (let n = 0; n < READY.length; n++) if (READY[n] !== " ") glyph(READY[n], n, ROW.ready, C.redText, hover);
      }
      const thick = px(hover > 0.5 || focus > 0.5 ? Math.max(2, Math.round(fs / 8)) : Math.max(1, Math.round(fs / 12)));
      const top = baseline + Math.round(fs * 0.24 * dpr);
      const wide = Math.round((x(READY.length) - x(0)) * drawn);
      fill(C.mute, 0.5, x(0), top, wide, thick);
      if (focus > 0.01) fill(C.white, focus, x(0), top, wide, thick);
      if (hover > 0.01) fill(C.red, hover, x(0), top, wide, thick);
    }
  }

  // The block cursor, at the end of the last line that has started: steady while characters arrive,
  // then it blinks in a soft fade. It is out of sight while the frame builds and while the loading
  // line is the last line, until the launch line starts.
  const hidden = t >= S.frame && t < state.readyAt;
  const idle = t - cursor.at;
  const alpha = hidden ? 0 : idle < 0.3 ? 1 : clamp((Math.cos(((idle - 0.3) / 1.1) * Math.PI * 2) + 0.45) * 2.4, 0, 1) * 0.92;
  if (alpha > 0.01) {
    const baseline = layout.baseline(cursor.row);
    const left = x(cursor.column);
    fill(C.white, alpha, left, baseline - Math.round(0.78 * fs * dpr), x(cursor.column + 1) - left - line, Math.round(1.05 * fs * dpr));
  }
  g.globalAlpha = 1;
}

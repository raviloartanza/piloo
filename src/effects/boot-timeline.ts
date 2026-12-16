// The clock of the Terminal Boot Loader (`DESIGN.md`, Effects): when each line types, when the frame
// and the banner build, and how the progress glides. Every state of the loader is a function of the
// seconds since its run began, so this module reads no page and a unit test can hold every moment.

/** The prompt, in the colours it is drawn in: `red` is the loader's one accent. */
export const PROMPT_PARTS = [
  ["guest", "red"],
  ["@", "mute"],
  ["piloo", "white"],
  [":", "mute"],
  ["~", "red"],
  ["$", "white"],
  [" ", "white"],
] as const;
export const PROMPT = PROMPT_PARTS.map(([text]) => text).join("");
export const VERSION_COMMAND = "./piloo.sh --version";
export const START_COMMAND = "./piloo.sh --start";
export const PORTFOLIO = "Portfolio";
export const READY = "ready to launch.";

/** The banner, in the frame's character grid: `█` is a solid cell, the box lines are its shadow. */
export const BANNER = [
  "██████╗ ██╗██╗      ██████╗  ██████╗ ",
  "██╔══██╗██║██║     ██╔═══██╗██╔═══██╗",
  "██████╔╝██║██║     ██║   ██║██║   ██║",
  "██╔═══╝ ██║██║     ██║   ██║██║   ██║",
  "██║     ██║███████╗╚██████╔╝╚██████╔╝",
  "╚═╝     ╚═╝╚══════╝ ╚═════╝  ╚═════╝ ",
] as const;
export const BANNER_COLUMNS = BANNER[0].length;
/** P, I, L, O, O: each one's columns in the banner, from and up to. */
export const LETTERS = [
  [0, 8],
  [8, 11],
  [11, 19],
  [19, 28],
  [28, 37],
] as const;

/** The frame's rows: the top edge, a blank, the banner, a blank, the divider, the word, the bottom edge. */
export const FRAME_ROWS = 12;
export const ROW_BANNER = 2;
export const ROW_DIVIDER = 9;
export const ROW_WORD = 10;
export const ROW_BOTTOM = 11;
/** The word under the divider sits on every other cell. */
export const WORD_STEP = 2;

/**
 * Seconds, as in `DESIGN.md` (Effects). A character takes `FADE` to fade in; a line types at its
 * characters per second.
 */
export const FADE = 0.07;
export const PROMPT_AT = 0.12;
export const PROMPT_CPS = 110;
export const COMMAND_CPS = 65;
export const ANSWER_CPS = 70;
/** The frame's edges draw from the top left corner both ways round, the last character starting this late. */
export const FRAME_DRAW = 0.6;
export const FRAME_FADE = 0.17;
/** Banner: each letter flickers, locks from left to right, then its shadow fades in; the next one starts at 60% of it. */
export const GLYPHS = "#%@*+=";
export const GLYPH_SWAP = 0.056;
export const FLICKER = 0.22;
export const LOCK = 0.16;
export const LOCK_FADE = 0.1;
export const SHADOW = 0.11;
export const NEXT_LETTER = 0.6;
export const DIVIDER_DRAW = 0.4;
export const DIVIDER_FADE = 0.12;
export const WORD_CPS = 13;
/** A beat after the frame and all it holds are whole, before the loading line starts. */
export const BEAT = 0.25;
export const LOADING_CPS = 120;
/**
 * The progress runs this long from its first percent to 100%; it shows its first percent 0.05 s
 * after it starts, because its ease is slow at the very start.
 */
export const PROGRESS = 5.05;
export const READY_GAP = 0.12;
export const READY_CPS = 45;

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
/** Smoothstep, 0 to 1. */
export const smooth = (value: number) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

/** How many characters of a line have started by `time`, for a line that starts at `at` and types `cps` a second. */
export function typedCount(time: number, at: number, cps: number, length: number) {
  if (time < at) return 0;
  return Math.min(length, Math.floor((time - at) * cps) + 1);
}

/** When character `index` of a line that starts at `at` begins to fade in. */
export const charAt = (at: number, cps: number, index: number) => at + index / cps;

/** The frame's width in cells, wide or narrow, and the cells of the loading line's bar. */
export const FRAME_WIDE = BANNER_COLUMNS + 2 * 2 + 2;
export const FRAME_NARROW = BANNER_COLUMNS + 2 * 1 + 2;
/** `loading [` and `] ` and the percentage in four columns: the rest of the line is the bar's cells. */
export const LOADING_FIXED = "loading [".length + "] ".length + 4;
export const barCells = (frameColumns: number) => frameColumns - LOADING_FIXED;

export type Schedule = {
  firstPrompt: number;
  firstCommand: number;
  /** The Enter that sends the first command: the cursor drops to the next row. */
  firstEnter: number;
  answer: number;
  answerEnter: number;
  secondPrompt: number;
  secondCommand: number;
  secondEnter: number;
  frame: number;
  banner: number;
  /** The divider draws and the word types; the loading line starts once all is whole. */
  divider: number;
  word: number;
  loading: number;
  /** The progress starts to run, once the loading line has typed. */
  run: number;
};

/** The letter-by-letter timing of the banner. */
export const LETTER_LENGTH = FLICKER + LOCK + SHADOW;
export const LETTER_STEP = Math.round(NEXT_LETTER * LETTER_LENGTH * 1000) / 1000;
/** A letter is entirely done this long after it started: its last cell has locked and its shadow shown. */
const LETTER_DONE = FLICKER + LOCK + Math.max(5 * 0.008 + LOCK_FADE, 0.02 + SHADOW);

const typing = (length: number, cps: number) => length / cps;

/**
 * The nominal run, as seconds from its first moment, for a frame `frameColumns` wide and the
 * `answer` the version command prints. The progress waits for the real work where it must.
 */
export function schedule(frameColumns: number, answer: string): Schedule {
  const firstPrompt = PROMPT_AT;
  const firstCommand = firstPrompt + typing(PROMPT.length, PROMPT_CPS) + 0.08;
  const firstEnter = firstCommand + typing(VERSION_COMMAND.length, COMMAND_CPS) + 0.1;
  const answerAt = firstEnter + 0.04;
  const answerEnter = answerAt + typing(answer.length, ANSWER_CPS) + 0.09;
  const secondPrompt = answerEnter + 0.04;
  const secondCommand = secondPrompt + typing(PROMPT.length, PROMPT_CPS) + 0.07;
  const secondEnter = secondCommand + typing(START_COMMAND.length, COMMAND_CPS) + 0.11;
  const frame = secondEnter + 0.02;
  const banner = frame + 0.2;
  const bannerEnd = banner + (LETTERS.length - 1) * LETTER_STEP + LETTER_LENGTH;
  const bannerDone = banner + (LETTERS.length - 1) * LETTER_STEP + LETTER_DONE;
  // The divider draws as the last letter locks, and the word types in under it.
  const divider = bannerEnd - 0.2;
  const word = divider + 0.18;
  const whole = Math.max(
    frame + FRAME_DRAW + FRAME_FADE,
    bannerDone,
    divider + DIVIDER_DRAW + DIVIDER_FADE,
    word + typing(PORTFOLIO.length - 1, WORD_CPS) + FADE,
  );
  const loading = whole + BEAT;
  return {
    firstPrompt,
    firstCommand,
    firstEnter,
    answer: answerAt,
    answerEnter,
    secondPrompt,
    secondCommand,
    secondEnter,
    frame,
    banner,
    divider,
    word,
    loading,
    run: loading + typing(frameColumns - 1, LOADING_CPS) + FADE + 0.04,
  };
}

/** The minimum-duration clock of the progress, 0 to 1: half linear and half smoothstep, so it never stalls or bursts. */
export function clockProgress(sinceRun: number) {
  const u = clamp(sinceRun / PROGRESS, 0, 1);
  return 0.5 * u + 0.5 * smooth(u);
}

/**
 * One frame of the progress. `target` is the lesser of the work really done and the clock. The
 * value glides toward it, with a small floor so it always arrives, and never faster than a calm
 * top speed, never back, and never past the target.
 */
export function stepProgress(progress: number, target: number, dt: number) {
  const glide = Math.max((target - progress) * (1 - Math.exp(-5 * dt)), 0.45 * dt);
  return Math.max(progress, Math.min(target, progress + Math.min(glide, 1.5 * dt)));
}

/** When the launch line starts to type, and when its last character has, for a progress that finished at `doneAt`. */
export const readyAt = (doneAt: number) => doneAt + READY_GAP;
export const typedAt = (doneAt: number) => readyAt(doneAt) + READY.length / READY_CPS;

import { clamp } from "./loader-layout";

// The colours of the film are the tokens of `DESIGN.md` (Color), read through the browser from the
// page's own custom properties, so `oklch()` resolves exactly as it does on the page. They are read
// once per run (`loadPalette`) and drawn as `rgb()` strings or as packed pixels.

/** The token each colour name reads, in `globals.css`. */
const TOKENS = {
  black: "--color-black",
  white: "--color-white",
  red: "--color-red",
  redDim: "--color-red-dim",
  redLight: "--color-red-light",
  panel: "--color-panel",
  panel2: "--color-panel-2",
  line: "--color-line",
  inkDim: "--color-ink-dim",
  inkMute: "--color-ink-mute",
  ditherA: "--color-dither-a",
  ditherB: "--color-dither-b",
} as const;

export type ColorName = keyof typeof TOKENS;
type Rgb = readonly [number, number, number];

let palette: Record<ColorName, Rgb> | null = null;

/** Reads the tokens from the root's computed style; call it once before the film draws. */
export function loadPalette(style: CSSStyleDeclaration) {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const resolve = (token: string): Rgb => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "#000";
    context.fillStyle = style.getPropertyValue(token).trim();
    context.fillRect(0, 0, 1, 1);
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  };
  palette = Object.fromEntries(
    Object.entries(TOKENS).map(([name, token]) => [name, resolve(token)]),
  ) as Record<ColorName, Rgb>;
}

const rgb = (name: ColorName) => palette![name];

/** A colour's red, green, and blue, each 0 to 255, as `loadPalette` read them. */
export const channels = (name: ColorName): Rgb => rgb(name);

/** A colour as a canvas fill, at an opacity of 0 to 1. */
export function col(name: ColorName, alpha = 1) {
  const [r, g, b] = rgb(name);
  return alpha >= 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${Math.max(0, alpha)})`;
}

/** The colour `t` of the way from one to another. */
export function mixc(from: ColorName, to: ColorName, t: number) {
  const [a, b] = [rgb(from), rgb(to)];
  const channel = (i: number) => Math.round(a[i] + (b[i] - a[i]) * clamp(t, 0, 1));
  return `rgb(${channel(0)} ${channel(1)} ${channel(2)})`;
}

/** A colour packed as one pixel of an `ImageData` (little endian: alpha, blue, green, red). */
export function u32(name: ColorName) {
  const [r, g, b] = rgb(name);
  return (255 << 24) | (b << 16) | (g << 8) | r;
}

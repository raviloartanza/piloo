// The tokens of DESIGN.md (Color) the scene needs, read from the page's own CSS so they stay in the
// token system. A canvas turns any CSS colour, `oklch()` included, into sRGB.

/** Reads a CSS colour as red, green, and blue in 0 to 1. */
export function toRgb(cssColour: string): [number, number, number] {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = "#000";
  context.fillStyle = cssColour;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** The scene's colours: the ink (White), Red, and the three tones of the particles. */
export function readColours() {
  const read = (name: string) => toRgb(token(name));
  return {
    ink: read("--color-white"),
    red: read("--color-red"),
    redLight: read("--color-red-light"),
    inkDim: read("--color-ink-dim"),
    inkMute: read("--color-ink-mute"),
  };
}

/** The face of the glyph atlas, from the page's own variable (`fonts.ts`): JetBrains Mono. */
export const atlasFont = () => `500 30px ${token("--font-jetbrains") || "monospace"}`;

// The glyphs of the middle layer, drawn once with canvas 2D into a strip with one cell for each glyph
// of the ramp. The cell is as many texels as the shader's cell is device pixels, so every texel lands
// on one device pixel and the glyphs stay sharp.

import { RAMP } from "./grid";

/** The glyph's size as a share of its cell's height, and where its baseline sits in the cell. */
const FONT_SHARE = 0.83;
const BASELINE_SHARE = 0.78;

export function drawGlyphAtlas(cell: { width: number; height: number }, fontFamily: string) {
  const canvas = document.createElement("canvas");
  canvas.width = cell.width * RAMP.length;
  canvas.height = cell.height;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.font = `500 ${cell.height * FONT_SHARE}px ${fontFamily}`;
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  [...RAMP].forEach((glyph, index) => {
    if (glyph !== " ") context.fillText(glyph, index * cell.width + cell.width / 2, cell.height * BASELINE_SHARE);
  });
  return canvas;
}

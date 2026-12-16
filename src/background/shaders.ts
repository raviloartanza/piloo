// The passes of the background (`DESIGN.md`, Effects). The noise of both layers changes slowly and
// is the same for every pixel of a cell, so it is not computed for every pixel: two small passes
// write it into small textures, one texel to a cell of the middle layer and one to a few pixels of
// the far layer, and the last pass, which covers the whole screen, only looks it up. That keeps the
// work for each pixel small, which is what a phone, or a machine with no graphics card, has to spare.
//
// In the last pass every pixel is placed in device pixels, and every cell and every offset is a whole
// number of them, so a cell is never cut by half a pixel. The centre of a pixel is a half integer, so
// dividing it by a cell never lands on a cell's edge and a rounding error cannot move it to the next.

/** A triangle larger than the screen covers it with one primitive and no diagonal seam. */
export const vertexShader = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const noise = /* glsl */ `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amplitude = 0.5;
  for (int octave = 0; octave < 3; octave++) {
    sum += amplitude * valueNoise(p);
    p = p * 2.03 + vec2(17.1, 9.7);
    amplitude *= 0.5;
  }
  return sum;
}`;

/** The share of far cells that are lit where the noise is at its highest. */
const DENSITY = "0.55";

/**
 * Far layer, the noise: its density at the centre of each texel, which is `uFieldStep` device pixels
 * wide. The field drifts with time and shifts with the scroll and the pointer.
 */
export const farFieldShader = /* glsl */ `
uniform vec2 uFieldSize;   // the texture, in texels
uniform float uFieldStep;  // device pixels to a texel
uniform float uDpr;
uniform float uTime;
uniform vec2 uFarShift;    // CSS pixels, where the layer is sampled from
${noise}
void main() {
  // The texture's first row is the picture's bottom one; the picture's y is down.
  vec2 texel = vec2(floor(gl_FragCoord.x), uFieldSize.y - 1.0 - floor(gl_FragCoord.y));
  vec2 point = (texel + 0.5) * uFieldStep / uDpr + uFarShift;
  float field = fbm(point * 0.0042 + vec2(uTime * 0.010, uTime * 0.006));
  gl_FragColor = vec4(smoothstep(0.30, 0.82, field), 0.0, 0.0, 1.0);
}`;

/**
 * Middle layer, the glyphs: for each cell, which glyph (as a tenth of its place in the ramp), how
 * much of it shows, and whether it is Red. Texel (i, j) is the cell (i, j) away from `uBase`.
 */
export const midFieldShader = /* glsl */ `
uniform vec2 uFieldSize;   // the texture, in texels
uniform vec2 uBase;        // the cell of the first texel
uniform float uTime;
uniform float uRedShare;
${noise}
void main() {
  vec2 cell = vec2(floor(gl_FragCoord.x), uFieldSize.y - 1.0 - floor(gl_FragCoord.y)) + uBase;
  float level = fbm(cell * vec2(0.034, 0.048) + vec2(uTime * 0.02, -uTime * 0.012));
  float seed = hash(cell * 1.7);
  float shown = smoothstep(0.5, 0.7, level) * step(0.34, seed);
  float glyph = min(floor(clamp((level - 0.5) / 0.42, 0.0, 1.0) * 7.0 + 1.0 + seed * 1.6), 9.0);
  float red = step(1.0 - uRedShare, hash(cell + 3.1));
  gl_FragColor = vec4(glyph / 9.0, shown, red, 1.0);
}`;

/** The screen: the far layer's Bayer dither and the middle layer's glyphs, each over the one below. */
export const compositeShader = /* glsl */ `
uniform vec2 uSize;        // the canvas, in device pixels
uniform float uDitherCell; // the far layer's cell, in device pixels
uniform vec2 uGlyphCell;   // the middle layer's cell, in device pixels
uniform sampler2D uFarField;
uniform vec2 uFarExtent;   // what the far texture covers, in device pixels
uniform sampler2D uMidField;
uniform vec2 uMidFieldSize;
uniform vec2 uBase;
uniform sampler2D uAtlas;
uniform vec2 uAtlasSize;   // in texels: one texel to a device pixel
uniform vec2 uMidShift;    // whole device pixels
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uFarOpacity;
uniform float uMidOpacity;

// An 8 x 8 Bayer threshold from 0 to 1 for a cell, whose coordinates are whole numbers below 8.
float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x * 0.5 + a.y * a.y * 0.75);
}
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  // This pixel's centre in device pixels, with y down.
  vec2 pixel = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);

  // Far layer: the density at the cell's centre against a Bayer threshold, on cells that stay put.
  vec2 ditherCell = floor(pixel / uDitherCell);
  vec2 centre = (ditherCell + 0.5) * uDitherCell;
  float density = texture2D(uFarField, vec2(centre.x / uFarExtent.x, 1.0 - centre.y / uFarExtent.y)).r * ${DENSITY};
  float far = step(bayer8(mod(ditherCell, 8.0)), density) * uFarOpacity;

  // Middle layer: the cell's glyph, each texel of it on one device pixel.
  vec2 glyphPixel = floor(pixel) + uMidShift;
  vec2 glyphCell = floor((glyphPixel + 0.5) / uGlyphCell);
  vec2 inCell = glyphPixel - glyphCell * uGlyphCell;
  vec2 texel = glyphCell - uBase;
  vec4 cell = texture2D(uMidField, vec2((texel.x + 0.5) / uMidFieldSize.x, 1.0 - (texel.y + 0.5) / uMidFieldSize.y));
  vec4 colour = vec4(uInk * far, far);
  // Most cells show no glyph, so most pixels do without its texel.
  if (cell.g > 0.0) {
    float glyph = floor(cell.r * 9.0 + 0.5);
    float ink = texture2D(uAtlas, vec2(glyph * uGlyphCell.x + inCell.x + 0.5, inCell.y + 0.5) / uAtlasSize).a;
    float mid = ink * cell.g * uMidOpacity;
    colour = vec4(mix(uInk, uAccent, cell.b) * mid, mid) + colour * (1.0 - mid);
  }

  // Premultiplied, as the canvas is composited.
  gl_FragColor = colour;
}`;

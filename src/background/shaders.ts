import { COMET_CELL, FAR_CELL, MID_CELL, MID_RED_SHARE, PARTICLE_SIZE, RAMP, TRAIL_CELL } from "./settings";

// The background's two programs. The first is one full-screen quad that draws the far dither, the
// pointer trail's ASCII, the middle ASCII field, and the shooting stars' heads and tails; the second
// draws the near layer's particles as points. Colours come in premultiplied, and the layers are
// composed in that order.

/** A GLSL float literal. */
const f = (value: number) => (Number.isInteger(value) ? `${value}.` : String(value));

const COMMON = /* glsl */ `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 3; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.7); a *= .5; } return v; }
float bayer2(vec2 a){ a = floor(a); return fract(a.x * .5 + a.y * a.y * .75); }
float bayer4(vec2 a){ return bayer2(.5 * a) * .25 + bayer2(a); }
float bayer8(vec2 a){ return bayer4(.5 * a) * .25 + bayer2(a); }
`;

export const QUAD_VERTEX = `void main(){ gl_Position = vec4(position.xy, 0., 1.); }`;

export const QUAD_FRAGMENT = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform vec2 uCss; uniform float uDpr; uniform float uTime; uniform float uScroll; uniform vec2 uPar;
uniform sampler2D uTrail; uniform sampler2D uAtlas;
uniform vec3 uInk; uniform vec3 uAccent; uniform float uFarA; uniform float uMidA; uniform float uTrA;
uniform vec4 uStar[3]; uniform vec4 uStarP[3]; uniform vec3 uStarCol; uniform vec3 uStarCol2;
${COMMON}
float glyph(vec2 cu, float idx){ return texture2D(uAtlas, vec2((idx + cu.x) / ${f(RAMP.length)}, 1. - cu.y)).a; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;          // css px, y down

  // far: fine soft dither. The Bayer cells are anchored to the screen; the noise field underneath drifts and shifts with depth.
  vec2 fc = floor(p / ${f(FAR_CELL)});
  vec2 fp = (fc + .5) * ${f(FAR_CELL)} + vec2(uPar.x * -5., uScroll * .05 + uPar.y * -5.);
  float f = fbm(fp * .0042 + vec2(uTime * .010, uTime * .006));
  float dens = smoothstep(.30, .82, f) * .55;
  float farA = step(bayer8(fc), dens) * uFarA;

  // pointer path: dither under it becomes faint ASCII glyphs
  vec2 gcell = vec2(${f(TRAIL_CELL[0])}, ${f(TRAIL_CELL[1])});
  vec2 gc = floor(p / gcell); vec2 gcen = (gc + .5) * gcell;
  float tr = texture2D(uTrail, vec2(gcen.x / uCss.x, 1. - gcen.y / uCss.y)).a;
  float inTr = smoothstep(.07, .32, tr);
  farA *= 1. - inTr;
  float trA = 0.;
  if (tr > .07) {
    float n = hash(gc + floor(uTime * 2.5));
    float idx = floor(clamp(tr * 1.25 + (n - .5) * .3, .08, 1.) * 8.99) + 1.;
    trA = glyph(fract(p / gcell), idx) * inTr * uTrA;
  }

  // mid: faint ASCII glyph field
  vec2 mc = vec2(${f(MID_CELL[0])}, ${f(MID_CELL[1])});
  vec2 mp = p + vec2(uPar.x * -14., uScroll * .14 + uPar.y * -14.);
  vec2 mcell = floor(mp / mc);
  float mf = fbm(mcell * vec2(.034, .048) + vec2(uTime * .02, -uTime * .012));
  float mh = hash(mcell * 1.7);
  float show = smoothstep(.5, .7, mf) * step(.34, mh);
  float midIdx = min(floor(clamp((mf - .5) / .42, 0., 1.) * 7. + 1. + mh * 1.6), ${f(RAMP.length - 1)});
  float midA = glyph(fract(mp / mc), midIdx) * show * uMidA;
  vec3 mcol = mix(uInk, uAccent, step(${f(1 - MID_RED_SHARE)}, hash(mcell + 3.1)));

  vec4 c = vec4(uInk * farA, farA);
  c = vec4(mcol * midA, midA) + c * (1. - midA);
  c = vec4(uInk * trA, trA) + c * (1. - trA);

  // Comets: up to three at once. Each is whole cells, a short bright head and a tail thinned by a Bayer threshold along its length; its head position
  // and direction (uStar), whether it is on, its tail's current length and its fade (uStarP = on, length, fade) come from the scheduler
  vec2 sc = floor(p / ${f(COMET_CELL)});
  for (int k = 0; k < 3; k++) {
    if (uStarP[k].x > 0.) {
      vec2 v = (sc + .5) * ${f(COMET_CELL)} - uStar[k].xy;
      float along = -dot(v, uStar[k].zw);
      float perp = abs(v.x * uStar[k].w - v.y * uStar[k].z);
      float len = max(uStarP[k].y, 1.);
      if (along > -4. && along < len) {
        float tn = clamp(along / len, 0., 1.);
        float wd = mix(3.0, .4, tn);
        float b = (along < 5. ? 1. : exp(-tn * 2.8)) * uStarP[k].z;
        if (perp < wd && b > bayer4(sc) * .96) {
          float sa = along < 5. ? 1. : .9 * (1. - tn * .5);
          vec3 scol = mix(uStarCol, uStarCol2, smoothstep(0., .45, tn));
          c = vec4(scol * sa, sa) + c * (1. - sa);
        }
      }
    }
  }
  gl_FragColor = c;
}`;

export const POINTS_VERTEX = /* glsl */ `
precision highp float;
attribute vec4 aDyn; attribute vec2 aSeed; attribute float aComet;
uniform vec2 uCss; uniform float uDpr; uniform float uScroll; uniform vec2 uPar;
uniform float uCometK[6]; uniform float uCometVis[6];
uniform vec3 uAmb[4];
varying vec3 vCol; varying float vA;
void main(){
  // the particle's drifting position comes from the flow-field simulation (CPU), plus parallax
  vec2 amb = aDyn.xy;
  amb += uPar * -34.;
  amb.y -= uScroll * .30;
  amb.y = mod(amb.y + 30., uCss.y + 60.) - 30.;
  amb += aDyn.zw;                                  // the pointer's push (and its spring back)
  float size = mix(${f(PARTICLE_SIZE[0])}, ${f(PARTICLE_SIZE[1])}, aSeed.y);

  float cs = fract(aSeed.x * 37.7 + aSeed.y * 91.3); vec3 ambCol = cs < .38 ? uAmb[0] : cs < .7 ? uAmb[3] : cs < .87 ? uAmb[1] : uAmb[2];
  vCol = ambCol;
  vA = .55;

  // the comet's own particle: it brightens and swells before it falls, is gone while the comet flies, and returns by fading in
  if (aComet > .5) {
    int slot = int(aComet + .5) - 1; float ck = uCometK[slot]; float cv = uCometVis[slot];
    size *= 1. + ck * 3.2; vCol = mix(vCol, vec3(.95, .93, .88), ck * .85); vA = mix(vA, 1., ck) * cv;
    if (cv < .01) size = 0.;
  }

  float zc = .6;
  if (size < .6) zc = 2.;
  // a square of whole device pixels: an odd one sits on the pixel centres, an even one on a corner
  float px = size < .01 ? 0. : max(1., floor(size * uDpr + .5));
  vec2 pos = (floor(amb * uDpr + .5) + .5 * mod(px, 2.)) / uDpr;
  gl_Position = vec4(pos.x / uCss.x * 2. - 1., 1. - pos.y / uCss.y * 2., zc, 1.);
  gl_PointSize = px;
}`;

export const POINTS_FRAGMENT = `precision highp float; varying vec3 vCol; varying float vA;
void main(){ gl_FragColor = vec4(vCol * vA, vA); }`;

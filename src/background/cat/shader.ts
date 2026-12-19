import { NB } from "./model";

// The cat's vertex shader: the cat's voxels are drawn as the square points of one `Points` object in
// the background's scene and canvas (`scene.ts`). Each voxel belongs to one bone and is carried by that
// bone's matrix, nothing else; the colour is decided here, from the voxel's turned normal in three
// tones, and the eyes and the inside of the mouth are painted from each voxel's own face coordinates.
// The fragment shader is the particles' (`POINTS_FRAGMENT`).

export const CAT_VERTEX = /* glsl */ `
precision highp float;
attribute vec4 aPos; attribute vec4 aNrm; attribute vec4 aTone; attribute vec4 aFace; attribute float aThr;
uniform vec2 uCss; uniform float uDpr;
uniform vec2 uOrigin; uniform vec2 uSq; uniform float uShow; uniform float uVox;
uniform float uYaw0; uniform float uPitch0; uniform vec3 uL;
uniform vec4 uEye; uniform vec2 uPup; uniform float uDil; uniform float uMouth; uniform float uTongue; uniform float uTongueX; uniform float uPuff;
uniform vec4 uBones[${NB * 3}];
uniform vec3 uPal[15];
varying vec3 vCol; varying float vA;
vec3 ry(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }
vec3 rx(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
void main(){
  float zone = aTone.y;
  // the voxel belongs to one bone and is carried by that bone's matrix
  int bi = int(aPos.w + .5) * 3;
  vec4 r0 = uBones[bi]; vec4 r1 = uBones[bi + 1]; vec4 r2 = uBones[bi + 2];
  vec3 pp = aPos.xyz;
  if (aTone.z > 0.) pp += aNrm.xyz * aTone.z * uPuff * (0.7 + aTone.w * 1.7) * 3.4;            // a puffed tail: its voxels spread, each by its own amount
  if (zone > 3.5 && zone < 4.5) pp.x = mix(uTongueX, pp.x, uTongue);                           // the tongue slides back into the mouth
  vec4 p4 = vec4(pp, 1.);
  vec3 m = vec3(dot(r0, p4), dot(r1, p4), dot(r2, p4));
  float bs = max(length(r0.xyz), 1e-4);
  vec3 nrm = vec3(dot(r0.xyz, aNrm.xyz), dot(r1.xyz, aNrm.xyz), dot(r2.xyz, aNrm.xyz)) / bs;
  float present = bs > .05 ? 1. : 0.;
  vec3 r = rx(ry(m, uYaw0), uPitch0);
  // the cat's place on screen (uOrigin is the hero's own box, read every frame) and its squash (uSq: scaled about the floor point, the origin)
  vec2 pos = uOrigin + vec2(r.x * uSq.x, -r.y * uSq.y) * uVox;

  // a voxel is drawn once the cat's entrance has reached its own threshold (uShow 0 to 1: the cat dissolves in, voxel by voxel, as it starts to fall)
  float size = (aThr < uShow ? 1. : 0.) * present * uVox * 1.06 * bs * max(uSq.x, 1.);
  if (aTone.z > 0.) size *= 1. + .3 * uPuff;
  if (zone > 3.5 && zone < 4.5) size *= smoothstep(.03, .3, uTongue);
  pos = floor(pos * uDpr + .5) / uDpr;

  // colour: lit from the voxel's turned normal in three tones. The eyes are painted here from each voxel's own eye coordinates (u across,
  // outward positive; v up; in eye radii): a flat lid that closes the eye from the top, the ^ ^ arcs of a happy cat, the down-curved lenses of a sleeping one, a round pupil that widens,
  // a round wide-eyed look, two catch-lights. The inside of the mouth shows only while the jaw is open.
  float code = aTone.x;
  if (zone > .5 && zone < 1.5) {
    float side = aFace.z; float open = side < 0. ? uEye.x : uEye.y;
    vec2 e = aFace.xy; float sc = 1. + uEye.w * .22; float ring = length(e);
    float lid = mix(-.25, 1.3, open);
    if (ring < sc) {
      float lower = max(-.15 - .9 * open * open, -1.3);                     // the lower lid rises as the eye closes: a relaxed lens, not a droop
      if (uEye.z > .5) {
        code = (abs(e.y - (.36 - .6 * e.x * e.x)) < .21 && abs(e.x) < 1.02 * sc) ? 6. : code;
      } else if (uEye.z < -.5) {                                             // a sleeping cat: the closed eye is a relaxed lens, curved down like a smile (a yawn's squeezed eye is a flat line)
        code = (abs(e.y - (-.45 + .55 * e.x * e.x)) < .19 && abs(e.x) < .95 * sc) ? 6. : code;
      } else if (e.y > lid) {
      } else if (e.y > lid - .3 && open < .94) {
        code = open < .12 ? 6. : 0.;                    // a closed eye is a dark line, a half-open one has a soft lid edge
      } else if (e.y < lower) {
      } else {
        vec2 pq = e - vec2(side * uPup.x, uPup.y);
        float pr = mix(.38, .6, uDil) * mix(1., sc, .5);
        code = ring > sc * .8 ? 8. : 7.;
        if (length(pq) < pr) code = 6.;
        if (length(e - vec2(-.3, .4) * sc) < .27 * sc) code = 9.;
        else if (length(e - vec2(.34, -.38) * sc) < .16 * sc) code = 9.;
      }
    }
  } else if (zone > 1.5 && zone < 3.5 || zone > 5.5) {
    if (uMouth > .12) code = (zone > 2.5 && zone < 3.5) ? 13. : 14.;
  }
  float lam = dot(nrm, uL) + (aTone.w - .5) * .26;
  float lvl = lam > .4 ? 2. : lam > -.1 ? 1. : 0.;
  float tix = code;
  if (code > 19.5) { tix = (code > 20.5 ? 3. : 0.) + lvl; if (aNrm.w > .5 && code < 20.5) tix = max(0., tix - 1.); }
  vCol = uPal[int(tix + .5)];
  vA = 1.;

  float zc = clamp(-r.z * .01, -.5, .5);
  if (size < .6) zc = 2.;
  gl_Position = vec4(pos.x / uCss.x * 2. - 1., 1. - pos.y / uCss.y * 2., zc, 1.);
  gl_PointSize = size * uDpr;
}`;

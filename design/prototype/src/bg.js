// The one fixed background, from the loader to the footer, drawn with Three.js on one canvas in three depth layers:
//   far  = fine, soft 1-bit dither (Interactive Shader Background + 1-Bit Dithering): a drifting noise field thresholded
//          by a screen-anchored Bayer matrix; under the pointer (radius about 56 px) the dither of its recent path turns
//          into faint ASCII glyphs. A comet (Shooting Star) is born from one floating particle now and then: that particle
//          brightens, then falls toward the bottom left growing a fading tail; the tail is drawn by this same shader.
//   mid  = faint ASCII glyphs on a coarse grid (ASCII Effect), glyph atlas drawn from JetBrains Mono
//   near = sparse small particles (Interactive Particle Field, behaving like prototype A's): every particle drifts
//          along a flow field and is pushed away from the pointer, then a spring brings it home. The voxel cat is drawn by the same
//          Points object, but it is its own set of voxels (never particles of the field) and only at viewport widths of 1024 px and up:
//          its poses and behaviours are bone animation of rigid voxel groups (rig.js), never a morph of particles. The cat belongs to
//          the hero: its place on the fixed canvas is the hero's own box, read every frame, so it scrolls with the hero like any other
//          content, leaves the view when the hero does and is there again when the visitor scrolls back. It never scatters or dissolves.
//          While it is off screen its simulation (the rig, the walk, the ball, the look-at, the blink) is paused. Its entrance (a hop in
//          from just above its place, a squash on landing, then it settles into sit) is driven from enter.js through `cat` below.
// Parallax: every layer shifts with scroll and pointer by its own depth factor.
import {
  WebGLRenderer, Scene, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, BufferGeometry, BufferAttribute, Points,
  CanvasTexture, Vector2, Vector3, Vector4, LinearFilter, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, AddEquation, DynamicDrawUsage,
} from 'three';
import { ticker, pointer, motionOn, mqFine, rgb, token, rng, clamp, damp, smooth, now, dbg } from './util.js';
import { VIEW_YAW, VIEW_PITCH, STEP, MODEL_HEIGHT, NB, BONE, REST_HEAD, REST_BUBBLE, LIGHT_DIR, TONGUE_BASE_X } from './cat.js';
import { createRig, POSE_NAMES, POSES, tempPose } from './rig.js';
import { createBall, BALL_R, speedFor } from './ball.js';

const RAMP = ' .:-=+*#%@';
const EXTRA = 660;        // the particles of the near layer
const COMET_SLOTS = 6;     // a comet's particle is hidden while it flies and fades back in afterwards: up to three fly at once, a few more are coming back
const COMET_MAX = 3;       // comets in flight at once
const HOVER_R = 56;       // css px, the pointer-path radius of the far layer
const PTR_R = 112, PTR_PUSH = 2600, SPRING_K = 18, SPRING_C = 6.5;   // prototype A's pointer force and spring
const REST_YAW = -2.0 - VIEW_YAW;      // the head's rest direction: a little toward the viewer
// walking: the cat's place on screen slides sideways while its legs step; the stride follows the ground it covers
const WALK_ACC = 460, STRIDE = 17;     // css px/s^2, voxels per stride cycle
// the toy ball rolls along the screen's horizontal: this model direction (unit) projects to one pixel per voxel toward the screen's left, with no depth
const E1 = [-Math.cos(VIEW_YAW), 0, -Math.sin(VIEW_YAW)];
const PAW = [12.5 / STEP, 1.7 / STEP, 5.7 / STEP], PAW_R = 3.0 / STEP;     // the near forepaw's tip (a point of the lower foreleg's rest shape) and its radius, voxels
// points of the cat's body (a bone, a point of the rest model in design units): the screen footprint is the box round them wherever the bones put them
const P3 = (b, x, y, z) => [BONE[b], [x / STEP, y / STEP, z / STEP]];
const EXT = [
  P3('head', 25, 32, 0), P3('head', 9, 31, 10.8), P3('head', 9, 31, -10.8), P3('head', 10.5, 44.3, 0), P3('head', -1, 33.6, 0),
  P3('chest', 14.4, 24, 0), P3('hips', -21.4, 9.5, 0), P3('hips', -8, 9.5, 12.4), P3('hips', -8, 9.5, -12.4), P3('hips', -8, 0.5, 0),
  P3('tail1', -30, 14, 3.5), P3('tail2', -30, 22, 3), P3('tail4', -21, 31.5, 0.5),
  P3('lowerN', 12, 0.4, -5.7), P3('lowerP', 12, 0.4, 5.7), P3('footN', 8.8, 0.8, -10.2), P3('footP', 8.8, 0.8, 10.2),
];

const COMMON_GLSL = /* glsl */`
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 3; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.7); a *= .5; } return v; }
float bayer2(vec2 a){ a = floor(a); return fract(a.x * .5 + a.y * a.y * .75); }
float bayer4(vec2 a){ return bayer2(.5 * a) * .25 + bayer2(a); }
float bayer8(vec2 a){ return bayer4(.5 * a) * .25 + bayer2(a); }
`;

const QUAD_VS = `void main(){ gl_Position = vec4(position.xy, 0., 1.); }`;
const QUAD_FS = /* glsl */`
precision highp float;
uniform vec2 uRes; uniform vec2 uCss; uniform float uDpr; uniform float uTime; uniform float uScroll; uniform vec2 uPar;
uniform sampler2D uTrail; uniform sampler2D uAtlas;
uniform vec3 uInk; uniform vec3 uAccent; uniform float uFarA; uniform float uMidA; uniform float uTrA;
uniform vec4 uStar[3]; uniform vec4 uStarP[3]; uniform vec3 uStarCol; uniform vec3 uStarCol2;
${COMMON_GLSL}
float glyph(vec2 cu, float idx){ return texture2D(uAtlas, vec2((idx + cu.x) / 10., 1. - cu.y)).a; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;          // css px, y down

  // far: fine soft dither. The Bayer cells are anchored to the screen; the noise field underneath drifts and shifts with depth.
  vec2 fc = floor(p / 2.);
  vec2 fp = (fc + .5) * 2. + vec2(uPar.x * -5., uScroll * .05 + uPar.y * -5.);
  float f = fbm(fp * .0042 + vec2(uTime * .010, uTime * .006));
  float dens = smoothstep(.30, .82, f) * .55;
  float farA = step(bayer8(fc), dens) * uFarA;

  // pointer path: dither under it becomes faint ASCII glyphs
  vec2 gcell = vec2(8., 14.);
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
  vec2 mc = vec2(9., 16.);
  vec2 mp = p + vec2(uPar.x * -14., uScroll * .14 + uPar.y * -14.);
  vec2 mcell = floor(mp / mc);
  float mf = fbm(mcell * vec2(.034, .048) + vec2(uTime * .02, -uTime * .012));
  float mh = hash(mcell * 1.7);
  float show = smoothstep(.5, .7, mf) * step(.34, mh);
  float midIdx = min(floor(clamp((mf - .5) / .42, 0., 1.) * 7. + 1. + mh * 1.6), 9.);
  float midA = glyph(fract(mp / mc), midIdx) * show * uMidA;
  vec3 mcol = mix(uInk, uAccent, step(.94, hash(mcell + 3.1)));

  vec4 c = vec4(uInk * farA, farA);
  c = vec4(mcol * midA, midA) + c * (1. - midA);
  c = vec4(uInk * trA, trA) + c * (1. - trA);

  // Comets: up to three at once. Each is whole 3 px cells, a short bright head and a tail thinned by a Bayer threshold along its length; its head position
  // and direction (uStar), whether it is on, its tail's current length and its fade (uStarP = on, length, fade) come from the scheduler
  vec2 sc = floor(p / 3.);
  for (int k = 0; k < 3; k++) {
    if (uStarP[k].x > 0.) {
      vec2 v = (sc + .5) * 3. - uStar[k].xy;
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

const PTS_VS = /* glsl */`
precision highp float;
attribute vec4 aPos; attribute vec4 aNrm; attribute vec4 aTone; attribute vec4 aSeed; attribute vec4 aMisc; attribute vec4 aDyn; attribute vec4 aFace;
uniform vec2 uCss; uniform float uDpr; uniform float uTime; uniform float uScroll;
uniform vec2 uOrigin; uniform vec2 uPar; uniform vec2 uSq; uniform float uShow; uniform float uVox;
uniform float uYaw0; uniform float uPitch0; uniform vec3 uL;
uniform vec4 uEye; uniform vec2 uPup; uniform float uDil; uniform float uMouth; uniform float uTongue; uniform float uTongueX; uniform float uPuff;
uniform float uCometK[6]; uniform float uCometVis[6];
uniform vec4 uBones[${NB * 3}];
uniform vec3 uPal[15]; uniform vec3 uAmb[4];
varying vec3 vCol; varying float vA;
vec3 ry(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }
vec3 rx(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
void main(){
  float zone = aTone.y;
  bool isCat = aPos.w > -0.5;
  // ---- the cat: the voxel belongs to one bone and is carried by that bone's matrix, nothing else
  vec3 m = vec3(0.); vec3 nrm = vec3(0., 1., 0.); float bs = 1.; float present = 0.;
  if (isCat) {
    int bi = int(aPos.w + .5) * 3;
    vec4 r0 = uBones[bi]; vec4 r1 = uBones[bi + 1]; vec4 r2 = uBones[bi + 2];
    vec3 pp = aPos.xyz;
    if (aTone.z > 0.) pp += aNrm.xyz * aTone.z * uPuff * (0.7 + aTone.w * 1.7) * 3.4;            // a puffed tail: its voxels spread, each by its own amount
    if (zone > 3.5 && zone < 4.5) pp.x = mix(uTongueX, pp.x, uTongue);                           // the tongue slides back into the mouth
    vec4 p4 = vec4(pp, 1.);
    m = vec3(dot(r0, p4), dot(r1, p4), dot(r2, p4));
    bs = max(length(r0.xyz), 1e-4);
    nrm = vec3(dot(r0.xyz, aNrm.xyz), dot(r1.xyz, aNrm.xyz), dot(r2.xyz, aNrm.xyz)) / bs;
    present = bs > .05 ? 1. : 0.;
  }
  vec3 r = rx(ry(m, uYaw0), uPitch0);
  // the cat's place on screen (uOrigin is the hero's own box, read every frame) and its squash (uSq: scaled about the floor point, the origin)
  vec2 cat = uOrigin + vec2(r.x * uSq.x, -r.y * uSq.y) * uVox;

  // ---- the near layer: its drifting position comes from the flow-field simulation (CPU), plus parallax
  vec2 amb = aDyn.xy;
  amb += uPar * -34.;
  amb.y -= uScroll * .30;
  amb.y = mod(amb.y + 30., uCss.y + 60.) - 30.;
  amb += aDyn.zw;                                  // the pointer's push (and its spring back)

  vec2 pos = isCat ? cat : amb;
  float size;
  if (isCat) {
    // a voxel is drawn once the cat's entrance has reached its own threshold (uShow 0 to 1: the cat dissolves in, voxel by voxel, as it starts to fall)
    size = (aSeed.w < uShow ? 1. : 0.) * present * uVox * 1.06 * bs * max(uSq.x, 1.);
    if (aTone.z > 0.) size *= 1. + .3 * uPuff;
    if (zone > 3.5 && zone < 4.5) size *= smoothstep(.03, .3, uTongue);
  } else size = mix(2.2, 4.6, aSeed.y);
  pos = floor(pos * uDpr + .5) / uDpr;

  // ---- colour: lit from the voxel's turned normal in three tones. The eyes are painted here from each voxel's own eye coordinates (u across,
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
  vec3 catCol = uPal[int(tix + .5)];
  float cs = fract(aSeed.x * 37.7 + aSeed.y * 91.3); vec3 ambCol = cs < .38 ? uAmb[0] : cs < .7 ? uAmb[3] : cs < .87 ? uAmb[1] : uAmb[2];
  vCol = isCat ? catCol : ambCol;
  vA = isCat ? 1. : .55;

  // the comet's own particle: it brightens and swells before it falls, is gone while the comet flies, and returns by fading in
  if (aMisc.w > .5) {
    int slot = int(aMisc.w + .5) - 1; float ck = uCometK[slot]; float cv = uCometVis[slot];
    size *= 1. + ck * 3.2; vCol = mix(vCol, vec3(.95, .93, .88), ck * .85); vA = mix(vA, 1., ck) * cv;
    if (cv < .01) size = 0.;
  }

  float zc = isCat ? clamp(-r.z * .01, -.5, .5) : .6;
  if (size < .6) zc = 2.;
  gl_Position = vec4(pos.x / uCss.x * 2. - 1., 1. - pos.y / uCss.y * 2., zc, 1.);
  gl_PointSize = size * uDpr;
}`;
const PTS_FS = `precision highp float; varying vec3 vCol; varying float vA;
void main(){ gl_FragColor = vec4(vCol * vA, vA); }`;

function buildAtlas() {
  const gw = 20, gh = 36; const c = document.createElement('canvas'); c.width = gw * RAMP.length; c.height = gh;
  const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = 'rgb(255 255 255)'; g.font = '500 30px "JetBrains Mono", ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  [...RAMP].forEach((ch, i) => { if (ch !== ' ') g.fillText(ch, i * gw + gw / 2, 28); });
  const t = new CanvasTexture(c); t.minFilter = LinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = false; return t;
}

// the cat's greys and its few colours (OKLCH strings, read through a canvas so they stay in the token system)
const CAT = ['oklch(0.47 0.008 70)', 'oklch(0.62 0.008 70)', 'oklch(0.76 0.008 75)', 'oklch(0.66 0.008 80)', 'oklch(0.8 0.008 82)', 'oklch(0.91 0.01 85)',
  '#120E0C', 'oklch(0.82 0.16 72)', 'oklch(0.7 0.16 58)', '#EBE7DF', 'oklch(0.72 0.09 20)', 'oklch(0.66 0.2 27)', 'oklch(0.5 0.025 25)',
  'oklch(0.74 0.12 10)', 'oklch(0.34 0.075 22)'];

export function createBackground(canvas, anchor, cat) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene(); const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const blend = { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor, transparent: true };

  // pointer-path texture: small canvas, aging stamps
  const trailCv = document.createElement('canvas'); const trailCx = trailCv.getContext('2d');
  const trailTex = new CanvasTexture(trailCv); trailTex.minFilter = LinearFilter; trailTex.generateMipmaps = false;
  const TS = 4; // css px per trail texel
  let trailLive = 0, lastStamp = null;

  const atlas = buildAtlas();
  const U = {
    uRes: { value: new Vector2(1, 1) }, uCss: { value: new Vector2(1, 1) }, uDpr: { value: 1 }, uTime: { value: 0 }, uScroll: { value: 0 }, uPar: { value: new Vector2() },
    uTrail: { value: trailTex }, uAtlas: { value: atlas }, uInk: { value: new Vector3() }, uAccent: { value: new Vector3() },
    uFarA: { value: 0.14 }, uMidA: { value: 0.1 }, uTrA: { value: 0.3 },
    uStar: { value: [new Vector4(), new Vector4(), new Vector4()] }, uStarP: { value: [new Vector4(0, 100, 1, 0), new Vector4(0, 100, 1, 0), new Vector4(0, 100, 1, 0)] }, uStarCol: { value: new Vector3() }, uStarCol2: { value: new Vector3() },
  };
  const quad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: QUAD_FS, uniforms: U, depthTest: false, depthWrite: false, ...blend }));
  quad.frustumCulled = false; quad.renderOrder = 0; scene.add(quad);

  // ---- voxel cat + near-layer particles share one Points object
  const n0 = cat.n0, N = n0 + EXTRA; const rand = rng(41);
  const rig = createRig();
  const ball = createBall(E1); const probe = createRig(); let S0 = null, floorY = 0;       // S0: where the ball lies on the floor so that a swat's paw meets it (voxel units, the cat's frame)
  let lookBall = false, pawGap = 0; const contacts = []; const pawP = [0, 0, 0], ballC = [0, 0, 0], tmpB = { x: 0, y: 0 };
  const geo = new BufferGeometry();
  const aPos = new Float32Array(N * 4), aNrm = new Float32Array(N * 4), aTone = new Float32Array(N * 4), aSeed = new Float32Array(N * 4), aMisc = new Float32Array(N * 4), aDyn = new Float32Array(N * 4), aFace = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    aSeed[i * 4] = rand(); aSeed[i * 4 + 1] = rand(); aSeed[i * 4 + 2] = rand(); aSeed[i * 4 + 3] = rand();
    if (i < n0) {
      aPos.set([cat.pos[i * 3], cat.pos[i * 3 + 1], cat.pos[i * 3 + 2], cat.bone[i]], i * 4);
      aNrm.set([cat.nrm[i * 4], cat.nrm[i * 4 + 1], cat.nrm[i * 4 + 2], cat.nrm[i * 4 + 3]], i * 4);
      aTone.set([cat.code[i], cat.zone[i], cat.puff[i], cat.rnd[i]], i * 4);
      aFace.set([cat.face[i * 4], cat.face[i * 4 + 1], cat.face[i * 4 + 2], 0], i * 4);
      rand();            // (drawn and not used: the sequence of the field's seeds stays what it was)
    } else aPos[i * 4 + 3] = -1;
  }
  const dynAttr = new BufferAttribute(aDyn, 4); dynAttr.setUsage(DynamicDrawUsage);
  geo.setAttribute('position', new BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('aPos', new BufferAttribute(aPos, 4)); geo.setAttribute('aNrm', new BufferAttribute(aNrm, 4)); geo.setAttribute('aTone', new BufferAttribute(aTone, 4));
  geo.setAttribute('aSeed', new BufferAttribute(aSeed, 4)); const miscAttr = new BufferAttribute(aMisc, 4); geo.setAttribute('aMisc', miscAttr); geo.setAttribute('aFace', new BufferAttribute(aFace, 4)); geo.setAttribute('aDyn', dynAttr);
  const P = {
    uCss: U.uCss, uDpr: U.uDpr, uTime: U.uTime, uScroll: U.uScroll, uPar: U.uPar,
    uShow: { value: 0 }, uSq: { value: new Vector2(1, 1) }, uVox: { value: 8 }, uOrigin: { value: new Vector2() },
    uYaw0: { value: VIEW_YAW }, uPitch0: { value: VIEW_PITCH }, uL: { value: new Vector3(...LIGHT_DIR) },
    uEye: { value: new Vector4(1, 1, 0, 0) }, uPup: { value: new Vector2() }, uDil: { value: 0 }, uMouth: { value: 0 }, uTongue: { value: 0 }, uTongueX: { value: TONGUE_BASE_X }, uPuff: { value: 0 },
    uCometK: { value: new Array(COMET_SLOTS).fill(0) }, uCometVis: { value: new Array(COMET_SLOTS).fill(1) },
    uBones: { value: rig.W },
    uPal: { value: Array.from({ length: 15 }, () => new Vector3()) }, uAmb: { value: Array.from({ length: 4 }, () => new Vector3()) },
  };
  const points = new Points(geo, new ShaderMaterial({ vertexShader: PTS_VS, fragmentShader: PTS_FS, uniforms: P, depthTest: true, depthWrite: true, ...blend }));
  points.frustumCulled = false; points.renderOrder = 1; scene.add(points);
  rig.solve({ t: 0, motion: false, yaw: REST_YAW, pitch: 0, yaw0: REST_YAW });

  // ---- near-layer simulation (prototype A's behaviour): flow-field drift, pointer push, spring back home
  const ax = new Float32Array(N), ay = new Float32Array(N), ofx = new Float32Array(N), ofy = new Float32Array(N), ovx = new Float32Array(N), ovy = new Float32Array(N);
  const jit = new Float32Array(N), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) { jit[i] = rand() * 2 - 1; spd[i] = 0.4 + rand(); }
  let placed = false;
  function seedField() { for (let i = n0; i < N; i++) { ax[i] = aSeed[i * 4] * cssW; ay[i] = aSeed[i * 4 + 1] * cssH; } placed = true; writeDyn(); }
  function writeDyn() { for (let i = n0; i < N; i++) { aDyn[i * 4] = ax[i]; aDyn[i * 4 + 1] = ay[i]; aDyn[i * 4 + 2] = ofx[i]; aDyn[i * 4 + 3] = ofy[i]; } dynAttr.needsUpdate = true; }
  function simulate(dt, t, ptr) {
    const W = cssW, H = cssH, w2 = W + 60, h2 = H + 60;
    const px = ptr ? pointer.x : 0, py = ptr ? pointer.y : 0; const parx = -34 * U.uPar.value.x, scroll = U.uScroll.value * 0.3;
    const R2 = PTR_R * PTR_R;
    for (let i = n0; i < N; i++) {
      let x = ax[i], y = ay[i];
      const ang = Math.sin(x * 0.0045 + t * 0.11) * 2.2 + Math.cos(y * 0.0052 - t * 0.09) * 2.2 + Math.sin((x + y) * 0.0025 + t * 0.05) * 1.4 + jit[i] * 0.6;
      const sp = (7 + spd[i] * 16) * dt * 0.62;
      x += Math.cos(ang) * sp; y += Math.sin(ang) * sp;
      if (x > W + 30) x -= w2; else if (x < -30) x += w2;
      if (y > H + 30) y -= h2; else if (y < -30) y += h2;
      ax[i] = x; ay[i] = y;
      let ox = ofx[i], oy = ofy[i], vx = ovx[i], vy = ovy[i];
      if (ptr) {
        let dy0 = y - scroll; dy0 = ((dy0 + 30) % h2 + h2) % h2 - 30;
        const dx = x + parx + ox - px, dy = dy0 + oy - py; const d2 = dx * dx + dy * dy;
        if (d2 < R2) { const d = Math.sqrt(d2) + 0.001; const k = 1 - d / PTR_R; const push = k * k * PTR_PUSH * dt; vx += (dx / d) * push; vy += (dy / d) * push; }
      }
      vx += (-ox * SPRING_K - vx * SPRING_C) * dt; vy += (-oy * SPRING_K - vy * SPRING_C) * dt;
      ox += vx * dt; oy += vy * dt; ofx[i] = ox; ofy[i] = oy; ovx[i] = vx; ovy[i] = vy;
    }
    writeDyn();
  }
  function settle() { ofx.fill(0); ofy.fill(0); ovx.fill(0); ovy.fill(0); writeDyn(); }

  // ---- state
  let cssW = 1, cssH = 1, dpr = 1, simT = 0;
  let intro = 0, introFrom = null, introDur = 2.4;           // the background's own clock from the rift's start, for the comets (the first one flies a little after the rift opens)
  // the cat's entrance, tweened from outside (enter.js): show 0 to 1 dissolves its voxels in, dy lifts it above its place (css px, negative is up), sx and sy squash it about the floor
  const fx = { show: 0, dy: 0, sx: 1, sy: 1, landed: false };
  let ptr = { nx: 0, ny: 0 };
  let headYaw = 0.0, headPitch = 0, blinkT = 3.5, blinkOn = 0;
  let dirty = true, running = false, lastStaticScroll = -1;
  const catMQ = matchMedia('(min-width: 1024px)'); let catK = catMQ.matches ? 1 : 0;
  let pupX = 0, pupY = 0;
  let vox = 8, ox = 0, oy = 0;
  const out = { head: { x: 0, y: 0 }, bubble: { x: 0, y: 0 }, ball: { x: 0, y: 0 }, rect: { l: 0, t: 0, w: 0, h: 0 }, formed: 0, on: false, landed: false, vox: 8 };
  const walk = { x: 0, v: 0, tx: 0, vmax: 110, free: false, stride: 1 };      // the cat's sideways offset from its place in the hero (css px), its speed, where it is going, its cruising speed, and whether the text and window limits are ignored (the way home)
  const lim = { l: 0, r: 0 };                          // the part of the screen it may stand in: right of the hero text, inside the window

  // Comet (Shooting Star) scheduler: up to three in flight at once, a new one launched 1 to 3 s after the last launch (while fewer than three fly; never
  // while the tab is hidden, never under reduced motion or with Motion off). Each is born from one floating background particle: that particle
  // brightens and swells, then falls from its own place toward the bottom left at a shallow, mostly horizontal angle (its own, 11 to 21 degrees),
  // accelerating a little, growing a tail that fades only near the end of a long path (up to 1250 to 1850 px, about 4 s, and never past the window's
  // edge), and dies out. No two start from the same spot: a new one is born at least a few hundred px from where the comets in the air and the
  // ones launched in the last seconds started and from where they are now.
  let starWait = 1 + Math.random() * 2;
  const slots = Array.from({ length: COMET_SLOTS }, () => ({ c: null, i: -1, back: 0 }));     // c: the comet, i: its particle, back: seconds left of the particle's fade-in
  const recent = [];                                                         // where recent comets were born: { x, y, t }
  const tmpA = { x: 0, y: 0 };
  // where a near-layer particle is on screen (the same arithmetic as the vertex shader, minus the rounding)
  function ambAt(i, o) {
    const par = U.uPar.value; const h = cssH + 60;
    let y = ay[i] - 34 * par.y - U.uScroll.value * 0.3; y = ((y + 30) % h + h) % h - 30;
    o.x = ax[i] - 34 * par.x + ofx[i]; o.y = y + ofy[i]; return o;
  }
  const sep = () => clamp(cssW * 0.14, 100, 210);
  function farFromOthers(x, y) {
    const d = sep();
    for (const r of recent) if (Math.hypot(x - r.x, y - r.y) < d) return false;
    for (const sl of slots) {
      if (!sl.c) continue; const c = sl.c;
      if (Math.hypot(x - c.sx, y - c.sy) < d || Math.hypot(x - c.hx, y - c.hy) < d) return false;
    }
    return true;
  }
  function pickParticle() {
    for (let tries = 0; tries < 160; tries++) {
      const i = n0 + ((Math.random() * EXTRA) | 0);
      if (slots.some((sl) => sl.i === i)) continue;
      ambAt(i, tmpA);
      if (!(tmpA.x > cssW * 0.5 && tmpA.x < cssW - 50 && tmpA.y > 90 && tmpA.y < cssH * 0.72)) continue;
      const r = out.rect; if (out.formed > 0.5 && tmpA.x > r.l - 14 && tmpA.x < r.l + r.w + 14 && tmpA.y > r.t - 14 && tmpA.y < r.t + r.h + 14) continue;      // not one behind the cat
      if (!farFromOthers(tmpA.x, tmpA.y)) continue;
      return i;
    }
    return -1;
  }
  function flag(i, slot) { aMisc[i * 4 + 3] = slot + 1; miscAttr.needsUpdate = true; }
  function unflag(i) { if (i >= 0) { aMisc[i * 4 + 3] = 0; miscAttr.needsUpdate = true; } }
  const inFlight = () => slots.reduce((n, sl) => n + (sl.c ? 1 : 0), 0);
  function launchComet(freeze) {
    if (freeze != null) { slots.forEach((sl, k) => { if (sl.c && sl.c.hold) endComet(k); }); }      // a frozen debug comet is replaced
    if (inFlight() >= COMET_MAX && freeze == null) return false;
    const k = slots.findIndex((sl) => !sl.c && sl.back <= 0 && sl.i < 0); if (k < 0) return false;
    const i = pickParticle(); if (i < 0) return false;
    const ang = (11 + Math.random() * 10) * Math.PI / 180;              // below the horizontal, heading left
    flag(i, k); P.uCometVis.value[k] = 1; ambAt(i, tmpA);
    const dx = -Math.cos(ang), dy = Math.sin(ang);
    const toEdge = Math.min((tmpA.x + 40) / -dx, (cssH + 40 - tmpA.y) / dy);       // the path ends where its head has left the window, so the fade is seen on screen
    slots[k].i = i;
    slots[k].c = { i, t: freeze != null ? freeze : 0, hold: freeze != null, glow: 0.75, dur: 3.7 + Math.random() * 0.9, dx, dy, dist: Math.min(1250 + Math.random() * 600, toEdge), L: 170 + Math.random() * 90, sx: tmpA.x, sy: tmpA.y, hx: tmpA.x, hy: tmpA.y };
    recent.push({ x: tmpA.x, y: tmpA.y, t: simT });
    return true;
  }
  function endComet(k) { const sl = slots[k]; sl.c = null; P.uCometK.value[k] = 0; P.uCometVis.value[k] = 0; sl.back = 1.6; }
  function clearComets() {
    slots.forEach((sl, k) => { sl.c = null; sl.back = 0; unflag(sl.i); sl.i = -1; P.uCometK.value[k] = 0; P.uCometVis.value[k] = 1; });
    U.uStarP.value.forEach((v) => { v.x = 0; }); recent.length = 0;
  }
  function updateComet(dt, mo) {
    const anyone = slots.some((sl) => sl.c || sl.i >= 0);
    if (!mo) { if (anyone) clearComets(); return; }
    let fly = 0;
    for (let k = 0; k < COMET_SLOTS; k++) {
      const sl = slots[k], c = sl.c;
      if (c) {
        if (!c.hold) c.t += dt;
        if (c.t < c.glow) {                                                   // the particle brightens where it floats (it still drifts, so follow it)
          ambAt(c.i, tmpA); c.sx = c.hx = tmpA.x; c.sy = c.hy = tmpA.y;
          P.uCometK.value[k] = smooth(0, 0.45, c.t) * (0.8 + 0.2 * Math.sin(c.t * 22));
        } else {
          const u = clamp((c.t - c.glow) / c.dur, 0, 1), d = c.dist * (0.22 * u + 0.78 * u * u);       // it falls, a little faster as it goes
          c.hx = c.sx + c.dx * d; c.hy = c.sy + c.dy * d;
          if (fly < 3) {
            U.uStar.value[fly].set(c.hx, c.hy, c.dx, c.dy);
            U.uStarP.value[fly].set(1, Math.min(c.L, 5 + d * 0.5), 1 - smooth(0.84, 1, u), 0);          // the tail grows, then fades with the comet
            fly++;
          }
          P.uCometK.value[k] = 0; P.uCometVis.value[k] = 0;
          if (u >= 1 && !c.hold) endComet(k);
        }
      } else if (sl.back > 0) {
        sl.back -= dt; P.uCometVis.value[k] = smooth(0, 1.6, 1.6 - sl.back);
        if (sl.back <= 0) { P.uCometVis.value[k] = 1; unflag(sl.i); sl.i = -1; }
      }
    }
    for (let q = fly; q < 3; q++) U.uStarP.value[q].x = 0;
    while (recent.length && simT - recent[0].t > 6) recent.shift();
    if (!document.hidden && intro > 0.2 && placed) {
      starWait -= dt;
      if (starWait <= 0) { if (launchComet()) starWait = 1 + Math.random() * 2; else starWait = 0.15; }
    }
  }

  function colours() {
    CAT.forEach((c, i) => P.uPal.value[i].set(...rgb(c)));
    const amb = [token('--ink-dim'), token('--red'), token('--orange'), token('--ink-mute')];
    amb.forEach((c, i) => P.uAmb.value[i].set(...rgb(c)));
    U.uInk.value.set(...rgb(token('--ink'))); U.uAccent.value.set(...rgb(token('--red')));
    U.uStarCol.value.set(...rgb(token('--ink'))); U.uStarCol2.value.set(...rgb(token('--orange')));
    U.uFarA.value = 0.15; U.uMidA.value = 0.11; U.uTrA.value = 0.3;
  }

  function resize() {
    const ow = cssW, oh = cssH;
    cssW = canvas.clientWidth || innerWidth; cssH = innerHeight;       // (the canvas's own width: with a scroll bar it is narrower than the window, and the drawing must not be stretched to it)
    dpr = Math.min(window.devicePixelRatio || 1, 2);       // (on a high-density screen the layer is drawn at the screen's own resolution, so a block's edge is as sharp as the real text's)
    renderer.setPixelRatio(dpr); renderer.setSize(cssW, cssH, false);
    U.uRes.value.set(cssW * dpr, cssH * dpr); U.uCss.value.set(cssW, cssH); U.uDpr.value = dpr;
    trailCv.width = Math.ceil(cssW / TS); trailCv.height = Math.ceil(cssH / TS); trailTex.needsUpdate = true;
    if (!placed) seedField(); else if (ow > 1) { for (let i = n0; i < N; i++) { ax[i] *= cssW / ow; ay[i] *= cssH / oh; } writeDyn(); }
    dirty = true;
  }

  function stamp(x, y) {
    const r = HOVER_R / TS; const gx = x / TS, gy = y / TS;
    const g = trailCx.createRadialGradient(gx, gy, 0, gx, gy, r);
    g.addColorStop(0, 'rgb(255 255 255 / 0.5)'); g.addColorStop(0.55, 'rgb(255 255 255 / 0.26)'); g.addColorStop(1, 'rgb(255 255 255 / 0)');
    trailCx.globalCompositeOperation = 'lighter'; trailCx.fillStyle = g; trailCx.fillRect(gx - r, gy - r, r * 2, r * 2);
  }
  function updateTrail(dt) {
    const live = motionOn() && mqFine.matches && pointer.inside && pointer.type === 'mouse';
    if (live) {
      if (!lastStamp || Math.hypot(pointer.x - lastStamp.x, pointer.y - lastStamp.y) > 7) {
        if (lastStamp) {
          const d = Math.hypot(pointer.x - lastStamp.x, pointer.y - lastStamp.y); const n = Math.min(12, Math.ceil(d / 12));
          for (let i = 1; i <= n; i++) stamp(lastStamp.x + (pointer.x - lastStamp.x) * (i / n), lastStamp.y + (pointer.y - lastStamp.y) * (i / n));
        } else stamp(pointer.x, pointer.y);
        lastStamp = { x: pointer.x, y: pointer.y }; trailLive = 140;
      }
    } else lastStamp = null;
    if (trailLive > 0) {
      trailLive--;
      trailCx.globalCompositeOperation = 'destination-out'; trailCx.fillStyle = `rgb(0 0 0 / ${clamp(dt * 2.2, 0.01, 0.12)})`; trailCx.fillRect(0, 0, trailCv.width, trailCv.height);
      trailTex.needsUpdate = true;
    }
  }

  // project a model point (voxel units) to css px
  const cyw = () => Math.cos(VIEW_YAW), syw = () => Math.sin(VIEW_YAW), cpw = Math.cos(VIEW_PITCH), spw = Math.sin(VIEW_PITCH);
  function project(p, o) {
    const c = cyw(), s = syw(); const rx = p[0] * c + p[2] * s, rz = -p[0] * s + p[2] * c; const ry = p[1] * cpw - rz * spw;
    o.x = ox + rx * vox * fx.sx; o.y = oy - ry * vox * fx.sy; return o;
  }
  const tmp = { x: 0, y: 0 };

  const hp = [0, 0, 0], bp = [0, 0, 0];

  // ---- the toy ball
  // where the ball must lie so that the swat's paw, at the end of its stroke, only just overlaps it: the stroke's end is found by posing a second rig
  // the floor the ball rolls on is the floor of the crouch: the level of the forepaws' soles in the play pose
  function computeStrike() {
    const at = (n) => { probe.snap(n); probe.solve({ t: 0, motion: false, yaw: REST_YAW, pitch: 0, yaw0: REST_YAW }); return probe.carry(BONE.lowerP, PAW, [0, 0, 0]); };
    floorY = at('playA')[1] - 1.8 / STEP;
    const e = at('swatHit');
    const D = 0.93 * (BALL_R + PAW_R), dy = e[1] - (floorY + BALL_R), dh = Math.sqrt(Math.max(0.2, D * D - dy * dy));
    S0 = [e[0] + E1[0] * dh, floorY + BALL_R, e[2] + E1[2] * dh];
    return { paw: e, S0, floorY };
  }
  // the ball in the cat's frame: its line's offset is its own place plus how far the cat has stepped since it was put down
  function ballCentre(o) { const k = ball.s + (walk.x - ball.walk0) / vox; o[0] = S0[0] + E1[0] * k; o[1] = floorY + BALL_R + ball.y; o[2] = S0[2] + E1[2] * k; return o; }
  function stepBall(dt) {
    if (!ball.on) return;
    if (!S0) computeStrike();
    // the space it may stay in: its screen x runs from the hero's text (plus a margin) to the window's right edge
    limits(); project(S0, tmpB);
    const xs = tmpB.x - (walk.x - ball.walk0);                         // its screen x at s = 0
    ball.step(dt, (xs - (lim.r - 14)) / vox, (xs - (lim.l + 14)) / vox);
    ballCentre(ballC); rig.placeBall(ball.R, ballC); project(ballC, out.ball);
    // the paw against the ball
    rig.carry(BONE.lowerP, PAW, pawP);
    pawGap = Math.hypot(pawP[0] - ballC[0], pawP[1] - ballC[1], pawP[2] - ballC[2]) - BALL_R - PAW_R;
    if (ball.armed && pawGap <= 0.3) { contacts.push({ t: simT, gap: +pawGap.toFixed(3), dist: +(pawGap + BALL_R + PAW_R).toFixed(3), v: +ball.v0.toFixed(2) }); ball.hit(); }
    if (rig.ballScale > 0.02) ball.shown = true; else if (ball.shown) ball.on = false;       // gone with the pose (it shrinks away), once it has been seen
  }

  // ---- walking
  function textRight() {          // the right edge of the hero's text, where the cat must stay clear of
    const copy = anchor.closest('.hero-grid') && anchor.closest('.hero-grid').querySelector('.hero-copy'); if (!copy) return 0;
    const rg = document.createRange(); let r = 0;
    for (const el of copy.children) { rg.selectNodeContents(el); const b = rg.getBoundingClientRect(); if (b.width > 0) r = Math.max(r, b.right); }
    return r;
  }
  function limits() { lim.l = textRight() + 36; lim.r = cssW - 28; }
  function stepWalk(dt) {
    const dist = walk.tx - walk.x, dir = Math.sign(dist);
    const vdes = dir * Math.min(walk.vmax, Math.sqrt(2 * WALK_ACC * Math.abs(dist)));      // cruise, then brake so it stops on the spot
    walk.v += clamp(vdes - walk.v, -WALK_ACC * dt, WALK_ACC * dt);
    // never into the text or out of the window: the box round the body is checked every frame
    if (!walk.free && ((walk.v < 0 && out.rect.l <= lim.l) || (walk.v > 0 && out.rect.l + out.rect.w >= lim.r))) { walk.tx = walk.x; walk.v *= Math.exp(-dt * 30); }
    walk.x += walk.v * dt;
    if (Math.abs(walk.tx - walk.x) < 0.6 && Math.abs(walk.v) < 10) { walk.x = walk.tx; walk.v = 0; }
    const sp = Math.abs(walk.v);
    rig.gait.amp = clamp(sp / (walk.vmax * 0.6), 0, 1) * Math.pow(walk.stride, 0.75);
    rig.gait.phase = (rig.gait.phase + sp * dt / (STRIDE * vox * walk.stride)) % 1;
    if (dbg.gait) { rig.gait.amp = dbg.gait.amp; rig.gait.phase = dbg.gait.phase; }       // prototype checks only: hold the gait at a given moment of its cycle
  }

  function update(dt, tAbs) {
    const mo = motionOn();
    const a = anchor.getBoundingClientRect();
    vox = clamp(a.height / (MODEL_HEIGHT + 4), 3, 12);
    if (mo) simT += dt;
    if (introFrom !== null) intro = clamp((tAbs - introFrom) / introDur, 0, 1);
    const sy = window.scrollY;
    // the cat exists only at viewport widths of 1024 px and up; crossing the line eases it in or out (nothing at all is drawn below it)
    catK = mo ? damp(catK, catMQ.matches ? 1 : 0, 3.5, dt) : (catMQ.matches ? 1 : 0);
    // the cat is the hero's: its place is the hero's own box, read now, so it scrolls with the hero like any other content. While that box is off screen the cat is not drawn
    // and its simulation (rig, walk, ball, look-at, blink) is paused, to resume where it stopped.
    const onScreen = a.bottom + 4 * vox > 0 && a.top - 4 * vox < cssH;
    const live = onScreen && fx.show > 0 && catK > 0.01;
    if (!mo || catK <= 0.9) { walk.x = walk.tx = walk.v = 0; rig.gait.amp = dbg.gait ? dbg.gait.amp : 0; if (dbg.gait) rig.gait.phase = dbg.gait.phase; }
    else if (live) stepWalk(dt);
    ox = a.left + a.width * 0.5 + 1.5 * vox + walk.x; oy = a.bottom - 2.2 * vox + fx.dy;
    P.uShow.value = fx.show * catK; P.uSq.value.set(fx.sx, fx.sy);
    geo.setDrawRange(live ? 0 : n0, live ? N : EXTRA);
    U.uTime.value = simT; U.uScroll.value = mo ? sy : 0; P.uVox.value = vox; P.uOrigin.value.set(ox, oy);
    // pointer: parallax (smoothed) and the near-layer force
    const fine = mo && mqFine.matches && pointer.inside && pointer.type === 'mouse';
    ptr.nx = damp(ptr.nx, fine ? pointer.nx : 0, 3, dt); ptr.ny = damp(ptr.ny, fine ? pointer.ny : 0, 3, dt);
    U.uPar.value.set(mo ? ptr.nx : 0, mo ? ptr.ny : 0);
    if (mo && placed) simulate(dt, simT, fine);
    else if (!mo && (ofx[n0] !== 0 || ofy[n0] !== 0)) settle();
    if (live) {
      // the head: where it is on screen, and where it should look (the pointer; on touch, the last touch)
      rig.carry(BONE.head, REST_HEAD, hp); project(hp, out.head);
      let wantYaw = REST_YAW, wantPitch = 0;
      const onBall = mo && lookBall && ball.on;                           // while it plays the head follows the ball, not the pointer
      const lookOn = mo && (onBall || (pointer.type === 'mouse' ? pointer.inside : pointer.x > -1000)) && Number.isFinite(out.head.x + out.head.y);
      if (lookOn) {
        const dx = (onBall ? out.ball.x : pointer.x) - out.head.x, dy = (onBall ? out.ball.y : pointer.y) - out.head.y;
        const th = -Math.PI / 2 + clamp(Math.atan2(dx, 430), -1.2, 1.2);
        wantYaw = clamp(th - VIEW_YAW, -0.95, 1.7); wantPitch = clamp(-dy / 650, -0.3, 0.42);
      }
      const gl = rig.glob;
      headYaw = damp(headYaw, wantYaw, mo ? 5 : 60, dt); headPitch = damp(headPitch, wantPitch, mo ? 5 : 60, dt);
      if (!Number.isFinite(headYaw)) headYaw = REST_YAW; if (!Number.isFinite(headPitch)) headPitch = 0;      // a bad number must never stick: a head that turns to NaN would vanish with its ears and jaw
      // the skeleton: ease toward the target pose, then solve the bone chain (breathing, tail sway, the repeating motions and the look-at ride on top)
      if (mo) rig.step(dt); else if (rig.moving) rig.snap(rig.name);
      rig.solve({ t: simT, motion: mo, yaw: headYaw, pitch: headPitch, yaw0: REST_YAW });
      stepBall(mo ? dt : 0);
      rig.carry(BONE.head, REST_BUBBLE, bp); project(bp, out.bubble);
      // the eyes: they lead the head a little toward the pointer; they blink by themselves every 3 to 6 s while open
      const eyeLead = mo && lookOn ? clamp(gl.look + gl.dil * 0.4, 0, 1.3) : 0;
      pupX = damp(pupX, clamp(-(wantYaw - headYaw) * 0.5, -0.3, 0.3) * eyeLead, 10, dt); pupY = damp(pupY, clamp((wantPitch - headPitch) * 1.5, -0.28, 0.28) * eyeLead, 10, dt);
      if (mo && gl.blink > 0.5 && gl.open > 0.6 && !dbg.noBlink) { blinkT -= dt; if (blinkT <= 0) { blinkOn = 0.17; blinkT = 3 + Math.random() * 3; } }
      if (blinkOn > 0) blinkOn -= dt;
      const bk = blinkOn > 0 ? Math.sin(Math.PI * (1 - blinkOn / 0.17)) : 0, eo = gl.open * (1 - bk);
      P.uEye.value.set(eo, eo, gl.happy, gl.wide); P.uPup.value.set(pupX, pupY);
      P.uDil.value = gl.dil; P.uMouth.value = gl.mouth; P.uTongue.value = gl.tongue; P.uPuff.value = gl.puff;
    }
    updateTrail(dt); updateComet(dt, mo);
    if (live) {
      // the cat's footprint on screen, for the button that sits over it: the box round the body's own points, wherever the bones have put them
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [b, p] of EXT) { rig.carry(b, p, bp); project(bp, tmp); x0 = Math.min(x0, tmp.x); x1 = Math.max(x1, tmp.x); y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y); }
      out.rect.l = x0 - 2 * vox; out.rect.t = y0 - 2 * vox; out.rect.w = x1 - x0 + 4 * vox; out.rect.h = y1 - y0 + 4 * vox;
    }
    out.on = live; out.landed = fx.landed; out.vox = vox; out.formed = live ? fx.show * catK : 0;
    if (mo || dirty) { if (!dbg.skip) renderer.render(scene, camera); dirty = false; }
  }

  function loop(dt, t) {
    if (!running) return;
    if (motionOn()) { update(dt, t); return; }
    if (dirty || window.scrollY !== lastStaticScroll) { lastStaticScroll = window.scrollY; update(dt, t); }
  }

  return {
    start() { colours(); resize(); running = true; ticker.add(loop); addEventListener('resize', resize); },
    // the rift starts opening: the background's own clock for the comets starts (the cat is not part of it: it enters with the hero, see `cat`)
    live() { introFrom = now(); if (!motionOn()) { intro = 1; dirty = true; } },
    // the cat's entrance. `fx` is tweened by the choreography (show, dy, sx, sy; see above); `landed` tells the behaviours they may begin.
    // now() puts it whole in its place at once (Motion off, reduced motion, a jump past the hero), still sitting.
    cat: {
      fx,
      now() { fx.show = 1; fx.dy = 0; fx.sx = fx.sy = 1; fx.landed = true; rig.snap('sit'); dirty = true; },
      get vox() { return vox; },
    },
    refresh() { colours(); dirty = true; update(0.016, now()); },
    touch() { dirty = true; },
    // ease toward a pose: the body parts move, no particle does; a new target mid-way starts from where the body is
    setPose(name, dur) { if (!rig.target(name, dur)) return 0; return rig.dur; },
    // jump to a pose with no movement (motion paused)
    snapPose(name) { rig.snap(name); dirty = true; },
    get pose() { return rig.name; },
    get moving() { return rig.moving; },
    get morphing() { return rig.moving; },
    // debug (prototype checks only): turn the model to another view, a yaw and a pitch in radians; returns where the model's origin is on screen and one voxel's size
    debugView(yaw, pitch) { P.uYaw0.value = yaw; P.uPitch0.value = pitch; dirty = true; return { ox, oy, vox }; },
    // debug: launch a comet now; with an argument, hold it at that many seconds into its life (0 to 0.75 the particle brightens, then it flies)
    shootingStar(freeze) { return launchComet(freeze); },
    get cometInfo() { return { flying: slots.filter((sl) => sl.c && sl.c.t >= sl.c.glow).length, all: slots.map((sl) => (sl.c ? { i: sl.c.i, t: +sl.c.t.toFixed(2), sx: Math.round(sl.c.sx), sy: Math.round(sl.c.sy), hx: Math.round(sl.c.hx), hy: Math.round(sl.c.hy) } : null)), recent: recent.map((r) => ({ x: Math.round(r.x), y: Math.round(r.y), t: +r.t.toFixed(2) })), starP: U.uStarP.value.map((v) => v.toArray()) }; },
    // walking: how far the cat may go each way (css px from where it stands now), start and stop a walk, is it moving
    walkRoom() { limits(); return { left: Math.max(0, out.rect.l - lim.l - 40), right: Math.max(0, lim.r - (out.rect.l + out.rect.w) - 40) }; },
    // free: the way home, which is its own place and so always within the limits (the box of a walking pose is wider than the sitting one and would stop it short)
    // fit: a short walk is made of shorter steps (and a slower pace), so that it still holds one whole four-beat cycle (1.15 cycles: each leg's step is finished) and
    // all four legs step, the cycle starting with the near hind leg; a walk of 132 px or more keeps the ordinary stride
    walkBy(dx, speed = 110, free = false, fit = false) {
      limits(); walk.free = free;
      walk.stride = fit ? clamp(Math.abs(dx) / (1.15 * STRIDE * vox), 0.3, 1) : 1;
      walk.vmax = speed * (fit ? Math.pow(walk.stride, 0.75) : 1); walk.tx = walk.x + dx;
      if (fit && Math.abs(walk.v) < 5) rig.gait.phase = 0;
    },
    stopWalk() { const d = walk.v * Math.abs(walk.v) / (2 * WALK_ACC); walk.tx = walk.x + d; },
    get walking() { return Math.abs(walk.tx - walk.x) > 0.6 || Math.abs(walk.v) > 10; },
    get walkX() { return walk.x; },
    get walkState() { return { x: walk.x, tx: walk.tx, v: walk.v, vmax: walk.vmax, l: out.rect.l, r: out.rect.l + out.rect.w, limL: lim.l, limR: lim.r }; },
    // the toy ball (physics in ball.js): put it down, arm the next swat with the distance (css px) the ball should roll, let the head follow it, how far the cat must step to be at it again
    ball: {
      start() { if (!S0) computeStrike(); ball.start(walk.x); lookBall = true; },
      arm(distPx) { ball.arm(speedFor(Math.max(1, distPx) / vox)); },
      // how far (css px) the ball may still travel to the left before it meets the text's margin, from where it lies now (or will lie once put down)
      get room() { if (!S0) computeStrike(); limits(); project(S0, tmpB); return Math.max(0, (ball.on ? out.ball.x : tmpB.x) - (lim.l + 14)); },
      release() { lookBall = false; },
      disarm() { ball.armed = false; },
      followDx() { return ball.walk0 - ball.s * vox - walk.x; },
      get on() { return ball.on; }, get armed() { return ball.armed; }, get hits() { return ball.hits; }, get speed() { return Math.abs(ball.v) * vox; }, get settled() { return ball.v === 0 && ball.onFloor; },
      get contacts() { return contacts; }, get gap() { return pawGap; }, get state() { return { s: ball.s, v: ball.v, y: ball.y, om: ball.om.slice(), x: out.ball.x, yy: out.ball.y }; },
      get strike() { return computeStrike(); },
      // prototype checks only: where the near forepaw's tip is in a pose (a name, or a definition {b, t} tried on the fly)
      pawAt(pose) { let n = pose; if (typeof pose === 'object') { n = '__try'; tempPose(n, pose); } probe.snap(n); probe.solve({ t: 0, motion: false, yaw: REST_YAW, pitch: 0, yaw0: REST_YAW }); return probe.carry(BONE.lowerP, PAW, [0, 0, 0]); },
    },
    simAt(i) { return { x: ax[i], y: ay[i], ox: ofx[i], oy: ofy[i] }; },       // prototype checks only: the flow-field simulation's own place of particle i, before parallax and scroll
    // prototype checks only: the screen place of particle i, by the vertex shader's arithmetic at g = 0
    placeOf(i) { return ambAt(i, { x: 0, y: 0 }); },
    bench(n = 20) { const gl = renderer.getContext(), px = new Uint8Array(4), t0 = performance.now(); for (let i = 0; i < n; i++) renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t0) / n; },
    get canvas() { return canvas; },
    get rig() { return rig; },
    get out() { return out; },
    get ready() { return running; },
    get poseNames() { return POSE_NAMES; },
  };
}

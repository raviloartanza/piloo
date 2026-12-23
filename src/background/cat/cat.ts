import { BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector2, Vector3, Vector4, type IUniform, type Scene } from "three";
import type { PetFx } from "@/effects/virtual-pet";
import { blending } from "../blending";
import { toRgb } from "../colours";
import { clamp, damp } from "../math";
import type { PointerState } from "../pointer";
import { rng } from "../random";
import { POINTS_FRAGMENT } from "../shaders";
import { createBall, BALL_R, speedFor } from "./ball";
import { BONE, LIGHT_DIR, MODEL_HEIGHT, REST_BUBBLE, REST_HEAD, STEP, TONGUE_BASE_X, VIEW_PITCH, VIEW_YAW, type CatModel, type Vec3 } from "./model";
import { createRig } from "./rig";
import { CAT_VERTEX } from "./shader";
import { CAT_WIDTH } from "./width";

// The cat in the background's scene (Virtual Pet, DESIGN.md, Effects): the model's voxels as one `Points`
// object in the page's own WebGL canvas, the bone rig that poses them, the walk, and the toy ball. The
// cat belongs to the hero: its place on the fixed canvas is the hero's own box, read every frame, so
// it scrolls with the hero like any other content, leaves the view when the hero does and is there
// again when the visitor scrolls back. While it is off screen its simulation (the rig, the walk, the
// ball, the look-at, the blink) is paused. It never scatters or dissolves except in its entrance.

/** The head's rest direction: a little toward the viewer. */
const REST_YAW = -2.0 - VIEW_YAW;
/** Walking: the cat's place on screen slides sideways while its legs step; the stride follows the ground it covers. The acceleration is in px/s², a stride in voxels. */
const WALK_ACC = 460;
const STRIDE_VOXELS = 17;
/** The toy ball rolls along the screen's horizontal: this model direction (unit) projects to one pixel per voxel toward the screen's left, with no depth. */
const E1: Vec3 = [-Math.cos(VIEW_YAW), 0, -Math.sin(VIEW_YAW)];
/** The near forepaw's tip (a point of the lower foreleg's rest shape) and its radius, in voxels. */
const PAW: Vec3 = [12.5 / STEP, 1.7 / STEP, 5.7 / STEP];
const PAW_R = 3.0 / STEP;
/** The voxel size follows the hero's height (3 to 12 px). */
const VOXEL_MIN = 3;
const VOXEL_MAX = 12;
/** Crossing the cat's width line eases it in or out at this rate (a second). */
const CROSS_RATE = 3.5;
/** The cat's greys and its few colours. */
const COLOURS = [
  "oklch(0.47 0.008 70)", "oklch(0.62 0.008 70)", "oklch(0.76 0.008 75)", "oklch(0.66 0.008 80)", "oklch(0.8 0.008 82)", "oklch(0.91 0.01 85)",
  "oklch(0.17 0.008 50)", "oklch(0.82 0.16 72)", "oklch(0.7 0.16 58)", "oklch(0.93 0.012 85)", "oklch(0.72 0.09 20)", "oklch(0.66 0.2 27)", "oklch(0.5 0.025 25)",
  "oklch(0.74 0.12 10)", "oklch(0.34 0.075 22)",
];

// Points of the cat's body (a bone, a point of the rest model in design units): the screen footprint is
// the box round them wherever the bones put them.
const P3 = (b: string, x: number, y: number, z: number): [number, Vec3] => [BONE[b], [x / STEP, y / STEP, z / STEP]];
const EXT = [
  P3("head", 25, 32, 0), P3("head", 9, 31, 10.8), P3("head", 9, 31, -10.8), P3("head", 10.5, 44.3, 0), P3("head", -1, 33.6, 0),
  P3("chest", 14.4, 24, 0), P3("hips", -21.4, 9.5, 0), P3("hips", -8, 9.5, 12.4), P3("hips", -8, 9.5, -12.4), P3("hips", -8, 0.5, 0),
  P3("tail1", -30, 14, 3.5), P3("tail2", -30, 22, 3), P3("tail4", -21, 31.5, 0.5),
  P3("lowerN", 12, 0.4, -5.7), P3("lowerP", 12, 0.4, 5.7), P3("footN", 8.8, 0.8, -10.2), P3("footP", 8.8, 0.8, 10.2),
];

export type Point = { x: number; y: number };
/** Where the cat is on screen, for the button over it and the bubble above its head. */
export type CatOut = {
  head: Point;
  bubble: Point;
  ball: Point;
  rect: { l: number; t: number; w: number; h: number };
  /** How far the entrance has formed the cat (0 to 1), whether it is drawn, whether it has landed, and the voxel's size (px). */
  formed: number;
  on: boolean;
  landed: boolean;
  vox: number;
};

export type CatHost = {
  scene: Scene;
  /** The scene's shared uniforms: the canvas's size (px) and its pixel ratio. */
  css: IUniform<Vector2>;
  dpr: IUniform<number>;
  /** The hero's box the cat sits in. */
  anchor: HTMLElement;
  pointer: PointerState;
  /** The entrance's plain values, tweened from outside (`virtual-pet.ts`). */
  fx: PetFx;
};

export function createCat(model: CatModel, host: CatHost) {
  const { anchor, fx, pointer, scene } = host;
  const n0 = model.count;
  const rig = createRig();
  // A second rig finds where a swat's paw ends up, for the ball.
  const probe = createRig();
  const ball = createBall(E1);
  const wide = matchMedia(CAT_WIDTH);
  // The hero's text, which the cat stays clear of.
  const copy = anchor.closest(".hero-grid")?.querySelector(".hero-copy") ?? null;
  const range = document.createRange();

  // ---- the voxels, as one Points object
  const aPos = new Float32Array(n0 * 4);
  const aNrm = new Float32Array(n0 * 4);
  const aTone = new Float32Array(n0 * 4);
  const aFace = new Float32Array(n0 * 4);
  const aThr = new Float32Array(n0);
  // The entrance dissolves the cat in, voxel by voxel, in the order of the reference's seeded draws.
  const random = rng(41);
  for (let i = 0; i < n0; i++) {
    random();
    random();
    random();
    aThr[i] = random();
    random();
    aPos.set([model.pos[i * 3], model.pos[i * 3 + 1], model.pos[i * 3 + 2], model.bone[i]], i * 4);
    aNrm.set([model.nrm[i * 4], model.nrm[i * 4 + 1], model.nrm[i * 4 + 2], model.nrm[i * 4 + 3]], i * 4);
    aTone.set([model.code[i], model.zone[i], model.puff[i], model.rnd[i]], i * 4);
    aFace.set([model.face[i * 4], model.face[i * 4 + 1], model.face[i * 4 + 2], 0], i * 4);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(n0 * 3), 3));
  geometry.setAttribute("aPos", new BufferAttribute(aPos, 4));
  geometry.setAttribute("aNrm", new BufferAttribute(aNrm, 4));
  geometry.setAttribute("aTone", new BufferAttribute(aTone, 4));
  geometry.setAttribute("aFace", new BufferAttribute(aFace, 4));
  geometry.setAttribute("aThr", new BufferAttribute(aThr, 1));
  const uniforms = {
    uCss: host.css,
    uDpr: host.dpr,
    uShow: { value: 0 },
    uSq: { value: new Vector2(1, 1) },
    uVox: { value: 8 },
    uOrigin: { value: new Vector2() },
    uYaw0: { value: VIEW_YAW },
    uPitch0: { value: VIEW_PITCH },
    uL: { value: new Vector3(...LIGHT_DIR) },
    uEye: { value: new Vector4(1, 1, 0, 0) },
    uPup: { value: new Vector2() },
    uDil: { value: 0 },
    uMouth: { value: 0 },
    uTongue: { value: 0 },
    uTongueX: { value: TONGUE_BASE_X },
    uPuff: { value: 0 },
    uBones: { value: rig.W },
    uPal: { value: COLOURS.map((colour) => new Vector3(...toRgb(colour))) },
  };
  const material = new ShaderMaterial({
    vertexShader: CAT_VERTEX,
    fragmentShader: POINTS_FRAGMENT,
    uniforms,
    depthTest: true,
    depthWrite: true,
    ...blending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  // After the particles: the cat is nearer to the viewer than every one of them.
  points.renderOrder = 2;
  points.visible = false;
  scene.add(points);
  rig.solve({ t: 0, motion: false, yaw: REST_YAW, pitch: 0, yaw0: REST_YAW });

  // ---- state
  let clock = 0;
  let catK = wide.matches ? 1 : 0;
  let vox = 8;
  let ox = 0;
  let oy = 0;
  let headYaw = 0;
  let headPitch = 0;
  let blinkT = 3.5;
  let blinkOn = 0;
  let pupX = 0;
  let pupY = 0;
  let lookBall = false;
  let pawGap = 0;
  // Where the ball lies on the floor so that a swat's paw meets it (voxel units, the cat's frame), and the floor's level.
  let S0: Vec3 | null = null;
  let floorY = 0;
  const out: CatOut = {
    head: { x: 0, y: 0 },
    bubble: { x: 0, y: 0 },
    ball: { x: 0, y: 0 },
    rect: { l: 0, t: 0, w: 0, h: 0 },
    formed: 0,
    on: false,
    landed: false,
    vox: 8,
  };
  /** The hero's box the cat stands in, as last read. */
  const place = { left: 0, width: 0, top: 0, bottom: 0 };
  /** The cat's sideways offset from its place in the hero (px), its speed, where it is going, its cruising speed, whether the text and window limits are ignored (the way home), and the stride's scale. */
  const walk = { x: 0, v: 0, tx: 0, vmax: 110, free: false, stride: 1 };
  /** The part of the screen it may stand in: right of the hero text, inside the window. */
  const lim = { l: 0, r: 0 };
  const hp: Vec3 = [0, 0, 0];
  const bp: Vec3 = [0, 0, 0];
  const pawP: Vec3 = [0, 0, 0];
  const ballC: Vec3 = [0, 0, 0];
  const tmp: Point = { x: 0, y: 0 };
  const tmpB: Point = { x: 0, y: 0 };

  const cpw = Math.cos(VIEW_PITCH);
  const spw = Math.sin(VIEW_PITCH);
  const cyw = Math.cos(VIEW_YAW);
  const syw = Math.sin(VIEW_YAW);
  /** Projects a model point (voxel units) to CSS px. */
  function project(p: Vec3, o: Point) {
    const rx = p[0] * cyw + p[2] * syw;
    const rz = -p[0] * syw + p[2] * cyw;
    const ry = p[1] * cpw - rz * spw;
    o.x = ox + rx * vox * fx.sx;
    o.y = oy - ry * vox * fx.sy;
    return o;
  }

  // ---- the toy ball
  // Where the ball must lie so that the swat's paw, at the end of its stroke, only just overlaps it: the stroke's end is found by posing the second rig.
  function computeStrike() {
    const at = (name: string) => {
      probe.snap(name);
      probe.solve({ t: 0, motion: false, yaw: REST_YAW, pitch: 0, yaw0: REST_YAW });
      return probe.carry(BONE.lowerP, PAW, [0, 0, 0]);
    };
    // The floor the ball rolls on is the floor of the crouch: the level of the forepaws' soles in the play pose.
    floorY = at("playA")[1] - 1.8 / STEP;
    const e = at("swatHit");
    const D = 0.93 * (BALL_R + PAW_R);
    const dy = e[1] - (floorY + BALL_R);
    const dh = Math.sqrt(Math.max(0.2, D * D - dy * dy));
    S0 = [e[0] + E1[0] * dh, floorY + BALL_R, e[2] + E1[2] * dh];
    return S0;
  }
  /** The ball in the cat's frame: its line's offset is its own place plus how far the cat has stepped since it was put down. */
  function ballCentre(o: Vec3) {
    const s0 = S0!;
    const k = ball.s + (walk.x - ball.walk0) / vox;
    o[0] = s0[0] + E1[0] * k;
    o[1] = floorY + BALL_R + ball.y;
    o[2] = s0[2] + E1[2] * k;
    return o;
  }
  function stepBall(dt: number) {
    if (!ball.on) return;
    const s0 = S0 ?? computeStrike();
    // The space it may stay in: its screen x runs from the hero's text (plus a margin) to the window's right edge.
    limits();
    project(s0, tmpB);
    const xs = tmpB.x - (walk.x - ball.walk0);
    ball.step(dt, (xs - (lim.r - 14)) / vox, (xs - (lim.l + 14)) / vox);
    ballCentre(ballC);
    rig.placeBall(ball.R, ballC);
    project(ballC, out.ball);
    // The paw against the ball.
    rig.carry(BONE.lowerP, PAW, pawP);
    pawGap = Math.hypot(pawP[0] - ballC[0], pawP[1] - ballC[1], pawP[2] - ballC[2]) - BALL_R - PAW_R;
    if (ball.armed && pawGap <= 0.3) ball.hit();
    // Gone with the pose (it shrinks away), once it has been seen.
    if (rig.ballScale > 0.02) ball.shown = true;
    else if (ball.shown) ball.on = false;
  }

  // ---- walking
  /**
   * The right edge of the hero's text, which the cat must stay clear of: the name, the tagline, and the
   * buttons. It is measured once and again after a resize or a font load, never in a frame (a
   * measure makes a `DOMRect` for each part, and the text does not move sideways on a scroll). The
   * role bubble is left out: it types, so its width changes by the letter, and it sits above the name.
   */
  let textEdge = 0;
  let textStale = true;
  const staleText = () => void (textStale = true);
  addEventListener("resize", staleText);
  document.fonts?.addEventListener("loadingdone", staleText);
  function textRight() {
    if (textStale) {
      textStale = false;
      textEdge = 0;
      for (const el of copy?.querySelectorAll(".hero-name, .hero-tagline, .hero-cta") ?? []) {
        range.selectNodeContents(el);
        const b = range.getBoundingClientRect();
        if (b.width > 0) textEdge = Math.max(textEdge, b.right);
      }
    }
    return textEdge;
  }
  function limits() {
    lim.l = textRight() + 36;
    lim.r = uniforms.uCss.value.x - 28;
  }
  function stepWalk(dt: number) {
    const dist = walk.tx - walk.x;
    const dir = Math.sign(dist);
    // Cruise, then brake so it stops on the spot.
    const vdes = dir * Math.min(walk.vmax, Math.sqrt(2 * WALK_ACC * Math.abs(dist)));
    walk.v += clamp(vdes - walk.v, -WALK_ACC * dt, WALK_ACC * dt);
    // Never into the text or out of the window: the box round the body is checked every frame.
    if (!walk.free && ((walk.v < 0 && out.rect.l <= lim.l) || (walk.v > 0 && out.rect.l + out.rect.w >= lim.r))) {
      walk.tx = walk.x;
      walk.v *= Math.exp(-dt * 30);
    }
    walk.x += walk.v * dt;
    if (Math.abs(walk.tx - walk.x) < 0.6 && Math.abs(walk.v) < 10) {
      walk.x = walk.tx;
      walk.v = 0;
    }
    const sp = Math.abs(walk.v);
    rig.gait.amp = clamp(sp / (walk.vmax * 0.6), 0, 1) * Math.pow(walk.stride, 0.75);
    rig.gait.phase = (rig.gait.phase + (sp * dt) / (STRIDE_VOXELS * vox * walk.stride)) % 1;
  }

  /** One frame of the cat's own clock. `run` is false for the still frame of motion off. */
  function update(dt: number, run: boolean) {
    if (!wide.matches && catK <= 0.01) {
      // Below 1024 px nothing is drawn, and the hero's box is not even read.
      catK = 0;
      points.visible = false;
      out.on = false;
      out.formed = 0;
      return;
    }
    if (run) clock += dt;
    // Below 1024 px the hero's box is gone (it takes no space), and the cat that is leaving dissolves where it stood.
    const a = anchor.getBoundingClientRect();
    if (a.width > 0) {
      place.left = a.left;
      place.width = a.width;
      place.top = a.top;
      place.bottom = a.bottom;
      vox = clamp(a.height / (MODEL_HEIGHT + 4), VOXEL_MIN, VOXEL_MAX);
    }
    const target = wide.matches ? 1 : 0;
    catK = run ? damp(catK, target, CROSS_RATE, dt) : target;
    const height = uniforms.uCss.value.y;
    // The cat is the hero's: while that box is off screen the cat is not drawn and its simulation is paused, to resume where it stopped.
    const onScreen = place.bottom + 4 * vox > 0 && place.top - 4 * vox < height;
    const live = onScreen && fx.show > 0 && catK > 0.01;
    if (!run || catK <= 0.9) {
      walk.x = walk.tx = walk.v = 0;
      rig.gait.amp = 0;
    } else if (live) stepWalk(dt);
    ox = place.left + place.width * 0.5 + 1.5 * vox + walk.x;
    oy = place.bottom - 2.2 * vox + fx.dy;
    uniforms.uShow.value = fx.show * catK;
    uniforms.uSq.value.set(fx.sx, fx.sy);
    points.visible = live;
    uniforms.uVox.value = vox;
    uniforms.uOrigin.value.set(ox, oy);
    if (live) {
      // The head: where it is on screen, and where it should look (the pointer; on touch, the last touch).
      rig.carry(BONE.head, REST_HEAD, hp);
      project(hp, out.head);
      let wantYaw = REST_YAW;
      let wantPitch = 0;
      const onBall = run && lookBall && ball.on;
      const lookOn = run && (onBall || (pointer.type === "mouse" ? pointer.inside : pointer.x > -1000)) && Number.isFinite(out.head.x + out.head.y);
      if (lookOn) {
        // While it plays the head follows the ball, not the pointer.
        const dx = (onBall ? out.ball.x : pointer.x) - out.head.x;
        const dy = (onBall ? out.ball.y : pointer.y) - out.head.y;
        const th = -Math.PI / 2 + clamp(Math.atan2(dx, 430), -1.2, 1.2);
        wantYaw = clamp(th - VIEW_YAW, -0.95, 1.7);
        wantPitch = clamp(-dy / 650, -0.3, 0.42);
      }
      const gl = rig.glob;
      headYaw = damp(headYaw, wantYaw, run ? 5 : 60, dt);
      headPitch = damp(headPitch, wantPitch, run ? 5 : 60, dt);
      // A bad number must never stick: a head that turns to NaN would vanish with its ears and jaw.
      if (!Number.isFinite(headYaw)) headYaw = REST_YAW;
      if (!Number.isFinite(headPitch)) headPitch = 0;
      // The skeleton: ease toward the target pose, then solve the bone chain (breathing, tail sway, the repeating motions and the look-at ride on top).
      if (run) rig.step(dt);
      else if (rig.moving) rig.snap(rig.name);
      rig.solve({ t: clock, motion: run, yaw: headYaw, pitch: headPitch, yaw0: REST_YAW });
      stepBall(run ? dt : 0);
      rig.carry(BONE.head, REST_BUBBLE, bp);
      project(bp, out.bubble);
      // The eyes lead the head a little toward the pointer; they blink by themselves every 3 to 6 s while open.
      const eyeLead = run && lookOn ? clamp(gl.look + gl.dil * 0.4, 0, 1.3) : 0;
      pupX = damp(pupX, clamp(-(wantYaw - headYaw) * 0.5, -0.3, 0.3) * eyeLead, 10, dt);
      pupY = damp(pupY, clamp((wantPitch - headPitch) * 1.5, -0.28, 0.28) * eyeLead, 10, dt);
      if (run && gl.blink > 0.5 && gl.open > 0.6) {
        blinkT -= dt;
        if (blinkT <= 0) {
          blinkOn = 0.17;
          blinkT = 3 + Math.random() * 3;
        }
      }
      if (blinkOn > 0) blinkOn -= dt;
      const bk = blinkOn > 0 ? Math.sin(Math.PI * (1 - blinkOn / 0.17)) : 0;
      const eo = gl.open * (1 - bk);
      uniforms.uEye.value.set(eo, eo, gl.happy, gl.wide);
      uniforms.uPup.value.set(pupX, pupY);
      uniforms.uDil.value = gl.dil;
      uniforms.uMouth.value = gl.mouth;
      uniforms.uTongue.value = gl.tongue;
      uniforms.uPuff.value = gl.puff;
      // The cat's footprint on screen, for the button that sits over it: the box round the body's own points, wherever the bones have put them.
      let x0 = 1e9;
      let y0 = 1e9;
      let x1 = -1e9;
      let y1 = -1e9;
      for (let i = 0; i < EXT.length; i++) {
        rig.carry(EXT[i][0], EXT[i][1], bp);
        project(bp, tmp);
        x0 = Math.min(x0, tmp.x);
        x1 = Math.max(x1, tmp.x);
        y0 = Math.min(y0, tmp.y);
        y1 = Math.max(y1, tmp.y);
      }
      out.rect.l = x0 - 2 * vox;
      out.rect.t = y0 - 2 * vox;
      out.rect.w = x1 - x0 + 4 * vox;
      out.rect.h = y1 - y0 + 4 * vox;
    }
    out.on = live;
    out.landed = fx.landed;
    out.vox = vox;
    out.formed = live ? fx.show * catK : 0;
  }

  return {
    update,
    out,
    /** Ease toward a pose: the body parts move, no particle does; a new target mid-way starts from where the body is. Returns the blend's length (s). */
    setPose(name: string, duration?: number) {
      return rig.target(name, duration) ? rig.dur : 0;
    },
    /** Jump to a pose with no movement. */
    snapPose(name: string) {
      rig.snap(name);
    },
    get pose() {
      return rig.name;
    },
    get morphing() {
      return rig.moving;
    },
    /** How far the cat may go each way (px from where it stands now). */
    walkRoom() {
      limits();
      return { left: Math.max(0, out.rect.l - lim.l - 40), right: Math.max(0, lim.r - (out.rect.l + out.rect.w) - 40) };
    },
    /**
     * Starts a walk of `dx` px. `free` is the way home, which is its own place and so always within the
     * limits (the box of a walking pose is wider than the sitting one and would stop it short). `fit`:
     * a short walk is made of shorter steps (and a slower pace), so that it still holds one whole
     * four-beat cycle (1.15 cycles: each leg's step is finished) and all four legs step, the cycle
     * starting with the near hind leg; a walk of 132 px or more keeps the ordinary stride.
     */
    walkBy(dx: number, speed = 110, free = false, fit = false) {
      limits();
      walk.free = free;
      walk.stride = fit ? clamp(Math.abs(dx) / (1.15 * STRIDE_VOXELS * vox), 0.3, 1) : 1;
      walk.vmax = speed * (fit ? Math.pow(walk.stride, 0.75) : 1);
      walk.tx = walk.x + dx;
      if (fit && Math.abs(walk.v) < 5) rig.gait.phase = 0;
    },
    stopWalk() {
      walk.tx = walk.x + (walk.v * Math.abs(walk.v)) / (2 * WALK_ACC);
    },
    get walking() {
      return Math.abs(walk.tx - walk.x) > 0.6 || Math.abs(walk.v) > 10;
    },
    get walkX() {
      return walk.x;
    },
    /** The toy ball (physics in `ball.ts`). */
    ball: {
      start() {
        if (!S0) computeStrike();
        ball.start(walk.x);
        lookBall = true;
      },
      /** Arms the next swat with the distance (px) the ball should roll. */
      arm(distance: number) {
        ball.arm(speedFor(Math.max(1, distance) / vox));
      },
      /** How far (px) the ball may still travel to the left before it meets the text's margin, from where it lies now (or will lie once put down). */
      get room() {
        const s0 = S0 ?? computeStrike();
        limits();
        project(s0, tmpB);
        return Math.max(0, (ball.on ? out.ball.x : tmpB.x) - (lim.l + 14));
      },
      /** The look at the ball ends. */
      release() {
        lookBall = false;
      },
      disarm() {
        ball.armed = false;
      },
      /** How far (px) the cat must step to be at the ball again. */
      followDx() {
        return ball.walk0 - ball.s * vox - walk.x;
      },
      get hits() {
        return ball.hits;
      },
      get settled() {
        return ball.v === 0 && ball.onFloor;
      },
    },
    /** The entrance is over or skipped: the cat sits, whole (`virtual-pet.ts`). */
    sit() {
      rig.snap("sit");
    },
    dispose() {
      removeEventListener("resize", staleText);
      document.fonts?.removeEventListener("loadingdone", staleText);
      scene.remove(points);
      geometry.dispose();
      material.dispose();
    },
  };
}

export type Cat = ReturnType<typeof createCat>;

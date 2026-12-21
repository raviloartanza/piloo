import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DynamicDrawUsage,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { motionOn, riftBegun, subscribeMotion } from "@/effects/motion-engine";
import { blending } from "./blending";
import { CAT_WIDTH } from "./cat/width";
import { atlasFont, readColours } from "./colours";
import { createComets } from "./comets";
import { createFrameLoop, planFrame, type FrameState } from "./frame-plan";
import { damp } from "./math";
import { createField, placeField, rescaleField, screenAt, settleField, stepField } from "./particles";
import { pointerActs, trackPointer } from "./pointer";
import { budget } from "./quality";
import { settleScene } from "./scene-ready";
import { FAR_OPACITY, MID_OPACITY, RAMP, TRAIL_OPACITY } from "./settings";
import { POINTS_FRAGMENT, POINTS_VERTEX, QUAD_FRAGMENT, QUAD_VERTEX } from "./shaders";
import type { Pet } from "./cat/pet";
import { createTrail } from "./trail";

// The background (GLOSSARY.md): one WebGL canvas, fixed behind every section, in three depth layers.
// Far: fine 1-bit dither, with the pointer's trail turning into ASCII. Middle: an ASCII field. Near:
// the floating particles, which the pointer pushes away, and from which shooting stars are born.
// Every layer shifts with scroll and pointer by its own depth.

/** Seconds after the rift's first block (or after the scene starts, where there is no rift) before the first shooting star may start. */
const FIRST_STAR = 0.48;
/** The pointer's parallax follows the pointer at this rate (a second). */
const PARALLAX_RATE = 3;
/** Under a hovering, fine pointer the pointer drives the background (`STACK.md`, Quality bar). */
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/** Loads the face of the glyph atlas, so the atlas is drawn with it and not with a fallback. */
export const loadAtlasFont = () => document.fonts.load(atlasFont());

function buildAtlas() {
  const cellW = 20;
  const cellH = 36;
  const canvas = document.createElement("canvas");
  canvas.width = cellW * RAMP.length;
  canvas.height = cellH;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "rgb(255 255 255)";
  context.font = atlasFont();
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  [...RAMP].forEach((glyph, i) => {
    if (glyph !== " ") context.fillText(glyph, i * cellW + cellW / 2, 28);
  });
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

/**
 * Draws the background on `canvas`, whose WebGL 2 `context` the caller made (`context.ts`), and
 * returns the cleanup. The canvas gets `data-ready` once its first frame is drawn.
 */
export function setupBackground(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const { particles } = budget(innerWidth, devicePixelRatio);
  const field = createField(particles);
  const colours = readColours();
  const trail = createTrail();
  const atlas = buildAtlas();
  const pointer = trackPointer();
  const fine = matchMedia(FINE_POINTER);
  const wide = matchMedia(CAT_WIDTH);

  // The cat is a chunk of its own, loaded only where the viewport is wide enough for it.
  let pet: Pet | null = null;
  let petLoading = false;
  let width = 1;
  let height = 1;
  let pixelRatio = 1;
  let placed = false;
  let displaced = false;
  let simTime = 0;
  let sinceRift = 0;
  const parallax = { x: 0, y: 0 };
  // Read by the loop, the simulation and the comets every frame, so each is made once.
  const frameState: FrameState = { motion: false, dirty: true, scrollY: 0, drawnAt: -1 };
  const view = { width: 1, height: 1, parX: 0, scrollY: 0 };
  const shift = { parX: 0, parY: 0, scrollY: 0, height: 1 };

  // ---- the shooting stars' particles are flagged in one attribute
  const cometFlags = new Float32Array(particles);
  const cometAttribute = new BufferAttribute(cometFlags, 1);
  const dynamic = new Float32Array(particles * 4);
  const dynamicAttribute = new BufferAttribute(dynamic, 4);
  dynamicAttribute.setUsage(DynamicDrawUsage);
  const comets = createComets({
    count: particles,
    width: () => width,
    height: () => height,
    place: (i, out) => {
      shift.parX = parallax.x;
      shift.parY = parallax.y;
      shift.scrollY = uniforms.uScroll.value;
      shift.height = height;
      return screenAt(field, i, shift, out);
    },
    random: Math.random,
    behindCat: (x, y) => pet?.covers(x, y) ?? false,
    flag: (i, slot) => {
      cometFlags[i] = slot + 1;
      cometAttribute.needsUpdate = true;
    },
    unflag: (i) => {
      cometFlags[i] = 0;
      cometAttribute.needsUpdate = true;
    },
  });

  // ---- the full-screen quad: far dither, trail, middle ASCII, comets
  const uniforms = {
    uRes: { value: new Vector2(1, 1) },
    uCss: { value: new Vector2(1, 1) },
    uDpr: { value: 1 },
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPar: { value: new Vector2() },
    uTrail: { value: trail.texture },
    uAtlas: { value: atlas },
    uInk: { value: new Vector3(...colours.ink) },
    uAccent: { value: new Vector3(...colours.red) },
    uFarA: { value: FAR_OPACITY },
    uMidA: { value: MID_OPACITY },
    uTrA: { value: TRAIL_OPACITY },
    uStar: { value: comets.star },
    uStarP: { value: comets.starP },
    uStarCol: { value: new Vector3(...colours.ink) },
    uStarCol2: { value: new Vector3(...colours.redLight) },
  };
  const quadMaterial = new ShaderMaterial({
    vertexShader: QUAD_VERTEX,
    fragmentShader: QUAD_FRAGMENT,
    uniforms,
    depthTest: false,
    depthWrite: false,
    ...blending,
  });
  const quadGeometry = new PlaneGeometry(2, 2);
  const quad = new Mesh(quadGeometry, quadMaterial);
  quad.frustumCulled = false;
  quad.renderOrder = 0;
  scene.add(quad);

  // ---- the near layer's particles
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(particles * 3), 3));
  geometry.setAttribute("aSeed", new BufferAttribute(field.seed, 2));
  geometry.setAttribute("aDyn", dynamicAttribute);
  geometry.setAttribute("aComet", cometAttribute);
  const pointsMaterial = new ShaderMaterial({
    vertexShader: POINTS_VERTEX,
    fragmentShader: POINTS_FRAGMENT,
    uniforms: {
      uCss: uniforms.uCss,
      uDpr: uniforms.uDpr,
      uScroll: uniforms.uScroll,
      uPar: uniforms.uPar,
      uCometK: { value: comets.swell },
      uCometVis: { value: comets.visible },
      uAmb: {
        value: [colours.inkDim, colours.red, colours.redLight, colours.inkMute].map((c) => new Vector3(...c)),
      },
    },
    depthTest: true,
    depthWrite: true,
    ...blending,
  });
  const points = new Points(geometry, pointsMaterial);
  points.frustumCulled = false;
  points.renderOrder = 1;
  scene.add(points);

  function writeDynamic() {
    for (let i = 0; i < particles; i++) {
      dynamic[i * 4] = field.x[i];
      dynamic[i * 4 + 1] = field.y[i];
      dynamic[i * 4 + 2] = field.ox[i];
      dynamic[i * 4 + 3] = field.oy[i];
    }
    dynamicAttribute.needsUpdate = true;
  }

  function resize() {
    const before = { width, height };
    width = canvas.clientWidth || innerWidth;
    height = canvas.clientHeight || innerHeight;
    pixelRatio = budget(innerWidth, devicePixelRatio).pixelRatio;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    uniforms.uRes.value.set(width * pixelRatio, height * pixelRatio);
    uniforms.uCss.value.set(width, height);
    uniforms.uDpr.value = pixelRatio;
    trail.resize(width, height);
    if (!placed) {
      placeField(field, width, height);
      placed = true;
      writeDynamic();
    } else if (before.width > 1) {
      rescaleField(field, width / before.width, height / before.height);
      writeDynamic();
    }
    redraw();
  }

  /** One frame of the scene's own clock; `run` is false for the still frame of motion off. */
  function update(dt: number, run: boolean) {
    if (run) simTime += dt;
    uniforms.uTime.value = simTime;
    uniforms.uScroll.value = run ? scrollY : 0;
    const acting = pointerActs(run, fine.matches, pointer.state);
    // The pointer's parallax follows it smoothly, and returns to centre when it does not act.
    parallax.x = damp(parallax.x, acting ? pointer.state.nx : 0, PARALLAX_RATE, dt);
    parallax.y = damp(parallax.y, acting ? pointer.state.ny : 0, PARALLAX_RATE, dt);
    uniforms.uPar.value.set(run ? parallax.x : 0, run ? parallax.y : 0);
    if (run) {
      sinceRift = riftBegun() ? sinceRift + dt : 0;
      view.width = width;
      view.height = height;
      view.parX = parallax.x;
      view.scrollY = scrollY;
      stepField(field, dt, simTime, view, acting ? pointer.state : null);
      displaced = true;
      writeDynamic();
      trail.update(dt, acting ? pointer.state : null);
    } else {
      if (displaced) {
        settleField(field);
        writeDynamic();
        displaced = false;
      }
      trail.clear();
    }
    comets.update(dt, run, run && !document.hidden && placed && sinceRift > FIRST_STAR);
    pet?.update(dt, run);
    renderer.render(scene, camera);
    // The canvas says so once a frame with the cat in it is out.
    if (pet && canvas.dataset.catReady === undefined) canvas.dataset.catReady = "";
    frameState.dirty = false;
    frameState.drawnAt = scrollY;
  }

  // The loop asks the browser for frames only while there is something to draw: always with motion
  // on, and for one still frame after a scroll, a resize or a change of motion with motion off.
  const loop = createFrameLoop(
    { start: (frame) => renderer.setAnimationLoop(frame), stop: () => renderer.setAnimationLoop(null) },
    () => performance.now(),
    () => {
      frameState.motion = motionOn();
      frameState.scrollY = scrollY;
      return planFrame(frameState);
    },
    update,
  );
  // Nothing is drawn before the programs have compiled and the first frame is out, nor in a hidden tab.
  let ready = false;
  function wake() {
    if (ready && !document.hidden) loop.wake();
  }
  /** Draws the scene again, and wakes the loop if it rests. */
  function redraw() {
    frameState.dirty = true;
    wake();
  }

  let disposed = false;
  /** Loads the cat on the first moment the viewport is 1024 px wide or wider (the model and rig are not fetched before). */
  function loadPet() {
    if (pet || petLoading || disposed || !ready || !wide.matches) return;
    petLoading = true;
    void import("./cat/pet")
      .then((chunk) => chunk.loadCat({ scene, css: uniforms.uCss, dpr: uniforms.uDpr, pointer: pointer.state, redraw, compile: () => renderer.compileAsync(scene, camera) }))
      .then((loaded) => {
        if (!loaded) return;
        if (disposed) loaded.dispose();
        else {
          pet = loaded;
          redraw();
        }
      })
      .catch((error) => console.error("The cat did not load.", error))
      .finally(() => {
        petLoading = false;
      });
  }
  function onVisibility() {
    if (document.hidden) {
      // A hidden tab draws nothing and flies nothing: no star waits to fall when it comes back.
      loop.pause();
      comets.clear();
    } else redraw();
  }

  const stopMotion = subscribeMotion(redraw);
  wide.addEventListener("change", loadPet);
  addEventListener("resize", resize);
  addEventListener("scroll", wake, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  resize();
  // The programs compile off the main thread where the browser can, and the canvas shows once the first frame is drawn.
  void renderer.compileAsync(scene, camera).then(() => {
    if (disposed) return;
    ready = true;
    update(0, motionOn());
    canvas.dataset.ready = "";
    settleScene();
    wake();
    loadPet();
  });

  return () => {
    disposed = true;
    ready = false;
    loop.pause();
    stopMotion();
    wide.removeEventListener("change", loadPet);
    pet?.dispose();
    pet = null;
    removeEventListener("resize", resize);
    removeEventListener("scroll", wake);
    document.removeEventListener("visibilitychange", onVisibility);
    pointer.stop();
    comets.clear();
    delete canvas.dataset.ready;
    delete canvas.dataset.catReady;
    quadGeometry.dispose();
    quadMaterial.dispose();
    geometry.dispose();
    pointsMaterial.dispose();
    atlas.dispose();
    trail.dispose();
    renderer.dispose();
  };
}

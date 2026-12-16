// The background's Three.js scene: one full-screen pass on one fixed canvas (`DESIGN.md`, Effects,
// Interactive Shader Background + 1-Bit Dithering + ASCII Effect + Parallax). This module and Three.js
// are one chunk, imported by `src/effects/interactive-shader-background.ts` after the first paint, so
// nothing on the first screen waits for them. It knows nothing of the FX switch: it is told whether
// motion is on.

import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  LinearFilter,
  Mesh,
  NearestFilter,
  NoBlending,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { createFrameLoop } from "./frame-loop";
import { drawGlyphAtlas } from "./glyph-atlas";
import { devicePixels, gridFor, RAMP } from "./grid";
import { damp, shift, shiftInDevicePixels, type Pointer } from "./parallax";
import { compositeShader, farFieldShader, midFieldShader, vertexShader } from "./shaders";

/** The settings of `DESIGN.md` (Effects): each layer's opacity, and the share of glyph cells in Red. */
export const FAR_OPACITY = 0.15;
export const MID_OPACITY = 0.11;
export const RED_SHARE = 0.06;

/** CSS pixels of the picture that one texel of the far layer's noise covers. */
const FAR_FIELD_STEP = 6;

/** How fast the layers follow the pointer and the scroll, in 1/s (an ease, never a jump). */
const POINTER_RATE = 3;
const SCROLL_RATE = 10;

export type SceneInit = {
  /** Whether motion is on now. */
  motion: boolean;
  /** `font-family` of the glyphs, loaded before the scene is made. */
  fontFamily: string;
  /** Colours as CSS, from the tokens of `DESIGN.md`. */
  ink: string;
  accent: string;
};

export type BackgroundScene = {
  /** Motion on: draws every frame and drifts. Off: one still frame, and one more per scroll or resize. */
  setMotion(on: boolean): void;
  dispose(): void;
};

/** A CSS colour as red, green, and blue from 0 to 1: the browser reads `oklch()` and the rest. */
function rgbOf(css: string[]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  return css.map((colour) => {
    context.fillStyle = "#000";
    context.fillStyle = colour;
    context.clearRect(0, 0, 1, 1);
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
    return new Vector3(red / 255, green / 255, blue / 255);
  });
}

/** Lets the browser run what waits, so no task of the scene's start holds the page up for long. */
const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export async function createScene(canvas: HTMLCanvasElement, init: SceneInit): Promise<BackgroundScene> {
  await document.fonts.load(`500 16px ${init.fontFamily}`, RAMP).catch(() => []);
  await yieldToBrowser();
  // The scene's shaders are fixed and checked by the end-to-end suite: asking the driver whether they
  // linked would stop the page until the driver has compiled them.
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  renderer.debug.checkShaderErrors = false;
  renderer.setClearColor(0x000000, 0);
  // One canvas pixel to a device pixel: the size is set in device pixels, never scaled by the browser.
  renderer.setPixelRatio(1);

  await yieldToBrowser();

  const [ink, accent] = rgbOf([init.ink, init.accent]);
  // Uniforms that several passes read are one object each.
  const shared = {
    time: { value: 0 },
    dpr: { value: 1 },
    base: { value: new Vector2() },
    farSize: { value: new Vector2(1, 1) },
    midSize: { value: new Vector2(1, 1) },
  };
  const farShift = { value: new Vector2() };
  const farStep = { value: 1 };
  const targetOptions = { depthBuffer: false, stencilBuffer: false, generateMipmaps: false };
  const farTarget = new WebGLRenderTarget(1, 1, { ...targetOptions, minFilter: LinearFilter, magFilter: LinearFilter });
  const midTarget = new WebGLRenderTarget(1, 1, { ...targetOptions, minFilter: NearestFilter, magFilter: NearestFilter });
  const pass = (fragmentShader: string, uniforms: ShaderMaterial["uniforms"]) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false,
    });
  const farMaterial = pass(farFieldShader, {
    uFieldSize: shared.farSize,
    uFieldStep: farStep,
    uDpr: shared.dpr,
    uTime: shared.time,
    uFarShift: farShift,
  });
  const midMaterial = pass(midFieldShader, {
    uFieldSize: shared.midSize,
    uBase: shared.base,
    uTime: shared.time,
    uRedShare: { value: RED_SHARE },
  });
  const uniforms = {
    uSize: { value: new Vector2() },
    uDitherCell: { value: 2 },
    uGlyphCell: { value: new Vector2(9, 16) },
    uFarField: { value: farTarget.texture },
    uFarExtent: { value: new Vector2(1, 1) },
    uMidField: { value: midTarget.texture },
    uMidFieldSize: shared.midSize,
    uBase: shared.base,
    uAtlas: { value: null as CanvasTexture | null },
    uAtlasSize: { value: new Vector2(1, 1) },
    uMidShift: { value: new Vector2() },
    uInk: { value: ink },
    uAccent: { value: accent },
    uFarOpacity: { value: FAR_OPACITY },
    uMidOpacity: { value: MID_OPACITY },
  };
  const compositeMaterial = pass(compositeShader, uniforms);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new Mesh(geometry, compositeMaterial);
  mesh.frustumCulled = false;
  const scene = new Scene();
  scene.add(mesh);
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // Every pass covers all of what it draws on.
  renderer.autoClear = false;
  const render = (material: ShaderMaterial, target: WebGLRenderTarget | null) => {
    mesh.material = material;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
  };

  let motion = init.motion;
  let time = 0;
  let dpr = 0;
  let atlasKey = "";
  const pointer: Pointer = { x: 0, y: 0 };
  const target: Pointer = { x: 0, y: 0 };
  let scroll = scrollY;

  /** Sizes the canvas to the device pixels it covers and cuts the cells to the scale. */
  function resize() {
    dpr = devicePixelRatio || 1;
    const { width, height } = canvas.getBoundingClientRect();
    const size = { width: Math.max(1, Math.round(width * dpr)), height: Math.max(1, Math.round(height * dpr)) };
    renderer.setSize(size.width, size.height, false);
    uniforms.uSize.value.set(size.width, size.height);
    shared.dpr.value = dpr;
    const grid = gridFor(dpr);
    uniforms.uDitherCell.value = grid.dither;
    uniforms.uGlyphCell.value.set(grid.glyph.width, grid.glyph.height);
    // The far noise has a texel to a few pixels, and the glyphs one to a cell, with a spare column
    // and row for the cells the shift brings in at the edge.
    farStep.value = devicePixels(FAR_FIELD_STEP, dpr);
    shared.farSize.value.set(Math.ceil(size.width / farStep.value), Math.ceil(size.height / farStep.value));
    farTarget.setSize(shared.farSize.value.x, shared.farSize.value.y);
    uniforms.uFarExtent.value.copy(shared.farSize.value).multiplyScalar(farStep.value);
    shared.midSize.value.set(Math.ceil(size.width / grid.glyph.width) + 1, Math.ceil(size.height / grid.glyph.height) + 1);
    midTarget.setSize(shared.midSize.value.x, shared.midSize.value.y);
    const key = `${grid.glyph.width}x${grid.glyph.height}`;
    if (key !== atlasKey) {
      atlasKey = key;
      uniforms.uAtlas.value?.dispose();
      const atlas = new CanvasTexture(drawGlyphAtlas(grid.glyph, init.fontFamily));
      // One texel to a device pixel: no filtering, no mipmaps, and the strip's top row is its first.
      atlas.minFilter = atlas.magFilter = NearestFilter;
      atlas.generateMipmaps = false;
      atlas.flipY = false;
      uniforms.uAtlas.value = atlas;
      uniforms.uAtlasSize.value.set(atlas.image.width, atlas.image.height);
    }
  }

  function draw(seconds: number) {
    if (motion) {
      time += seconds;
      pointer.x = damp(pointer.x, target.x, POINTER_RATE, seconds);
      pointer.y = damp(pointer.y, target.y, POINTER_RATE, seconds);
      scroll = damp(scroll, scrollY, SCROLL_RATE, seconds);
    }
    shared.time.value = time;
    // Still, the layers stay where they are: the still frame has no parallax.
    const where = motion ? { scroll, pointer } : { scroll: 0, pointer: { x: 0, y: 0 } };
    const far = shift("far", where.scroll, where.pointer);
    farShift.value.set(far.x, far.y);
    const mid = shiftInDevicePixels("mid", where.scroll, where.pointer, dpr);
    uniforms.uMidShift.value.set(mid.x, mid.y);
    shared.base.value.set(Math.floor(mid.x / uniforms.uGlyphCell.value.x), Math.floor(mid.y / uniforms.uGlyphCell.value.y));
    render(farMaterial, farTarget);
    render(midMaterial, midTarget);
    render(compositeMaterial, null);
  }

  const loop = createFrameLoop(draw, {
    request: (callback) => requestAnimationFrame(callback),
    cancel: (handle) => cancelAnimationFrame(handle),
    hidden: () => document.hidden,
  });

  const onResize = () => {
    resize();
    loop.invalidate();
  };
  const onScroll = () => loop.invalidate();
  const onVisibility = () => loop.visibilityChanged();
  const onContextRestored = () => loop.invalidate();
  const sizes = new ResizeObserver(onResize);

  // Pointer parallax is for a hovering pointer only: a touch screen has scroll parallax alone.
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const onPointerMove = (event: PointerEvent) => {
    target.x = (event.clientX / innerWidth) * 2 - 1;
    target.y = (event.clientY / innerHeight) * 2 - 1;
  };
  const onPointerOut = () => {
    target.x = target.y = 0;
  };
  const watchPointer = () => {
    if (fine.matches) addEventListener("pointermove", onPointerMove, { passive: true });
    else {
      removeEventListener("pointermove", onPointerMove);
      onPointerOut();
    }
  };
  watchPointer();
  fine.addEventListener("change", watchPointer);
  document.documentElement.addEventListener("pointerleave", onPointerOut);
  addEventListener("blur", onPointerOut);

  // A change of display scaling moves no edge of the page, so it is watched on its own.
  let scaling: MediaQueryList;
  const watchScaling = () => {
    scaling?.removeEventListener("change", onScaling);
    scaling = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
    scaling.addEventListener("change", onScaling);
  };
  const onScaling = () => {
    watchScaling();
    onResize();
  };
  watchScaling();

  addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextrestored", onContextRestored);
  sizes.observe(canvas);
  resize();
  // A program is compiled by its first draw: draw each once, a task apart.
  await yieldToBrowser();
  for (const [material, target] of [
    [farMaterial, farTarget],
    [midMaterial, midTarget],
    [compositeMaterial, null],
  ] as const) {
    render(material, target);
    await yieldToBrowser();
  }
  loop.setContinuous(motion);

  return {
    setMotion(on) {
      if (on === motion) return;
      motion = on;
      if (on) scroll = scrollY;
      else pointer.x = pointer.y = 0;
      loop.setContinuous(on);
    },
    dispose() {
      loop.stop();
      sizes.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onPointerMove);
      removeEventListener("blur", onPointerOut);
      fine.removeEventListener("change", watchPointer);
      scaling.removeEventListener("change", onScaling);
      document.documentElement.removeEventListener("pointerleave", onPointerOut);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      uniforms.uAtlas.value?.dispose();
      geometry.dispose();
      [farMaterial, midMaterial, compositeMaterial].forEach((material) => material.dispose());
      [farTarget, midTarget].forEach((target) => target.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

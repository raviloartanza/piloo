import type { IUniform, Scene, Vector2 } from "three";
import { motionOn } from "@/effects/motion-engine";
import { petFx, registerCat } from "@/effects/virtual-pet";
import type { PointerState } from "../pointer";
import { createBrain } from "./brain";
import { createCat } from "./cat";
import { buildCat } from "./model";
import { createStage, wireCat } from "./stage";

// The cat's chunk: its model and rig, its brain, and the page's part of it. `scene.ts` loads it only
// where the viewport is 1024 px wide or wider (ARCHITECTURE.md, Loading order), builds the model off
// the main thread's critical path (one bone at a time), and calls `update` once per frame.

/** How far (px) a shooting star's start keeps from the cat's box. */
const STAR_CLEARANCE = 14;

export type PetHost = {
  scene: Scene;
  css: IUniform<Vector2>;
  dpr: IUniform<number>;
  pointer: PointerState;
  /** Draws the scene again (a still frame under motion off). */
  redraw(): void;
  /** Compiles the scene's programs off the main thread where the browser can. */
  compile(): Promise<unknown>;
};

export type Pet = {
  update(dt: number, run: boolean): void;
  /** Whether a point of the screen is behind the cat (or within its clearance), so no shooting star starts there. */
  covers(x: number, y: number): boolean;
  dispose(): void;
};

/** Builds the cat and wires it to the page's markup. Resolves to nothing when the page has no place for it. */
export async function loadCat(host: PetHost): Promise<Pet | null> {
  const anchor = document.querySelector<HTMLElement>(".cat-anchor");
  const hit = document.querySelector<HTMLElement>("[data-cat-hit]");
  const bubble = document.querySelector<HTMLElement>("[data-cat-bubble]");
  if (!anchor || !hit || !bubble) return null;
  const model = await buildCat();
  const cat = createCat(model, { scene: host.scene, css: host.css, dpr: host.dpr, anchor, pointer: host.pointer, fx: petFx });
  // The cat's program compiles before its first frame, so the hop never waits for it.
  await host.compile().catch(() => {});
  const stage = createStage(hit, bubble, cat.out);
  const brain = createBrain({ cat, stage, motion: motionOn, pointer: host.pointer });
  const stopWiring = wireCat(hit, brain);
  const unregister = registerCat({
    snapPose: cat.snapPose,
    setPose: cat.setPose,
    voxel: () => cat.out.vox,
    sit: () => {
      cat.sit();
      brain.motionChanged();
      host.redraw();
    },
  });
  host.redraw();
  return {
    update(dt, run) {
      cat.update(dt, run);
      brain.update(run ? dt : 0);
    },
    covers(x, y) {
      const { on, formed, rect } = cat.out;
      return on && formed > 0.5 && x > rect.l - STAR_CLEARANCE && x < rect.l + rect.w + STAR_CLEARANCE && y > rect.t - STAR_CLEARANCE && y < rect.t + rect.h + STAR_CLEARANCE;
    },
    dispose() {
      unregister();
      stopWiring();
      stage.available(false);
      stage.clearSay();
      cat.dispose();
    },
  };
}

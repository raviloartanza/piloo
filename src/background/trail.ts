import { CanvasTexture, LinearFilter } from "three";
import { clamp } from "./math";
import { TRAIL_RADIUS } from "./settings";

// The pointer's recent path, as a small canvas of fading stamps that the far layer's shader reads:
// wherever it is lit, the dither turns into ASCII.

/** CSS pixels a texel covers. */
const TEXEL = 4;
/** A new stamp needs the pointer to have moved this far (px). */
const MIN_MOVE = 7;
/** How long the canvas keeps fading after the last stamp (s). */
const LIVE = 2.33;

export function createTrail() {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  let live = 0;
  let last: { x: number; y: number } | null = null;

  function stamp(x: number, y: number) {
    const radius = TRAIL_RADIUS / TEXEL;
    const cx = x / TEXEL;
    const cy = y / TEXEL;
    const gradient = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
    gradient.addColorStop(0, "rgb(255 255 255 / 0.5)");
    gradient.addColorStop(0.55, "rgb(255 255 255 / 0.26)");
    gradient.addColorStop(1, "rgb(255 255 255 / 0)");
    context.globalCompositeOperation = "lighter";
    context.fillStyle = gradient;
    context.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  return {
    texture,
    /** Sizes the canvas to the window (px); this clears it. */
    resize(width: number, height: number) {
      canvas.width = Math.ceil(width / TEXEL);
      canvas.height = Math.ceil(height / TEXEL);
      texture.needsUpdate = true;
    },
    /** Adds the pointer's path (`pointer` is where it is, or `null` when it does not act) and fades the canvas. */
    update(dt: number, pointer: { x: number; y: number } | null) {
      if (pointer) {
        if (!last || Math.hypot(pointer.x - last.x, pointer.y - last.y) > MIN_MOVE) {
          if (last) {
            const distance = Math.hypot(pointer.x - last.x, pointer.y - last.y);
            const steps = Math.min(12, Math.ceil(distance / 12));
            for (let i = 1; i <= steps; i++) {
              stamp(last.x + (pointer.x - last.x) * (i / steps), last.y + (pointer.y - last.y) * (i / steps));
            }
          } else stamp(pointer.x, pointer.y);
          last = { x: pointer.x, y: pointer.y };
          live = LIVE;
        }
      } else last = null;
      if (live > 0) {
        live -= dt;
        context.globalCompositeOperation = "destination-out";
        context.fillStyle = `rgb(0 0 0 / ${clamp(dt * 2.2, 0.01, 0.12)})`;
        context.fillRect(0, 0, canvas.width, canvas.height);
        texture.needsUpdate = true;
      }
    },
    /** Wipes the path at once. */
    clear() {
      if (live <= 0 && !last) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      texture.needsUpdate = true;
      live = 0;
      last = null;
    },
    dispose() {
      texture.dispose();
    },
  };
}

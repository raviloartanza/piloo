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
  // Where the last stamp was put; `following` is false before the first stamp of a stroke.
  let lastX = 0;
  let lastY = 0;
  let following = false;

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
        if (!following || Math.hypot(pointer.x - lastX, pointer.y - lastY) > MIN_MOVE) {
          if (following) {
            const distance = Math.hypot(pointer.x - lastX, pointer.y - lastY);
            const steps = Math.min(12, Math.ceil(distance / 12));
            for (let i = 1; i <= steps; i++) {
              stamp(lastX + (pointer.x - lastX) * (i / steps), lastY + (pointer.y - lastY) * (i / steps));
            }
          } else stamp(pointer.x, pointer.y);
          lastX = pointer.x;
          lastY = pointer.y;
          following = true;
          live = LIVE;
        }
      } else following = false;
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
      if (live <= 0 && !following) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      texture.needsUpdate = true;
      live = 0;
      following = false;
    },
    dispose() {
      texture.dispose();
    },
  };
}

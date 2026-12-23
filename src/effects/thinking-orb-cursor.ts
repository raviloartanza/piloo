import type { Plan } from "@/background/frame-plan";
import { evenLength, onGrid, snap, watchDevicePixelRatio } from "./device-pixels";
import { col, loadPalette } from "./loader-palette";
import { getMotionState, subscribeMotion } from "./motion-engine";
import { burst, createOrb, drawOrb, SIZE, stepOrb, type OrbMode } from "./orb-particles";
import { orbStateFor } from "./orb-target";
import { createTickerLoop } from "./ticker-host";
import "./thinking-orb-cursor.css";

// Thinking Orb Cursor (DESIGN.md, Effects): on a mouse or trackpad the pointer is a small orb of square
// particles (`orb-particles.ts`) on one canvas 2D, fixed above the page and moved by `transform` from
// `pointermove`. Over a link or a control it tightens into a ring with a short label beside it; a
// click throws the particles outward and they gather again; over text it shrinks to a few particles.
// This module and its stylesheet load only under a fine hovering pointer (`docs/ARCHITECTURE.md`,
// Loading order). The orb is a manual popover, which puts it in the top layer, above the loader's
// cover and every z-index. The page has no modal dialog; one added later would land above the orb,
// so its opening would have to show the popover again.

/** The orb is drawn at most this sharp (device pixels to a CSS pixel), as every canvas of the page is. */
const DPR_CAP = 2;
/** Under forced colours the page is drawn in the system's colours, and an orb in the page's own ink could vanish into them: the system cursor stays. */
const FORCED_COLORS = "(forced-colors: active)";
/** A pointer this near the window's right edge (CSS pixels) puts the label on the orb's left, so it stays in view. */
const FLIP_MARGIN = 150;

/**
 * Makes the pointer the orb, until the returned cleanup runs. Under the reduced-motion preference
 * (and under forced colours) the native cursor returns and the orb waits; with FX off it stays, with
 * no swirl and no burst.
 */
export function setupThinkingOrbCursor() {
  const root = document.documentElement;

  const orb = document.createElement("div");
  orb.className = "thinking-orb";
  orb.setAttribute("aria-hidden", "true");
  orb.setAttribute("popover", "manual");
  orb.dataset.mode = "globe";
  const canvas = document.createElement("canvas");
  const label = document.createElement("span");
  label.className = "orb-label";
  orb.append(canvas, label);
  document.body.append(orb);
  if (typeof orb.showPopover === "function") orb.showPopover();

  const g = canvas.getContext("2d")!;
  loadPalette(getComputedStyle(root));
  // Indexed by `Tone`: ink, ink dim, red, red light.
  const palette = [col("white"), col("inkDim"), col("red"), col("redLight")];
  const particles = createOrb();

  // The canvas is a whole, even number of device pixels square, so its centre is a pixel's edge.
  const view = { dpr: 1, centre: 0 };
  const layout = () => {
    view.dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    const size = evenLength(SIZE, view.dpr);
    view.centre = snap(size, view.dpr) / 2;
    canvas.width = canvas.height = view.centre * 2;
    orb.style.width = orb.style.height = `${size}px`;
  };
  layout();

  let mode: OrbMode = "globe";
  let enabled = false;
  let motion = false;
  let visible = false;
  let settled = false;

  const loop = createTickerLoop(
    "thinking-orb-cursor",
    (): Plan => (enabled && visible && (motion || !settled) ? "run" : "rest"),
    (dt) => {
      settled = stepOrb(particles, mode, dt, motion);
      drawOrb(g, particles, view, palette);
    },
  );
  const wake = () => {
    settled = false;
    loop.wake();
  };

  function show() {
    if (visible) return;
    visible = true;
    orb.style.opacity = "1";
    orb.style.willChange = "transform";
    wake();
  }
  function hide() {
    if (!visible) return;
    visible = false;
    orb.style.opacity = "0";
    orb.style.removeProperty("will-change");
    loop.pause();
  }

  /** The orb's state for what is under the pointer; the loop runs on until the particles have arrived. */
  function setState(next: Element) {
    const state = orbStateFor(next);
    if (state.mode === "ring" && label.textContent !== state.label) label.textContent = state.label;
    orb.toggleAttribute("data-label", state.mode === "ring" && state.label !== "");
    if (state.mode !== mode) {
      mode = state.mode;
      orb.dataset.mode = mode;
      if (visible) wake();
    }
  }

  // The mouse only: a touch or pen pointer hides the orb.
  const onMove = (event: PointerEvent) => {
    if (!enabled) return;
    if (event.pointerType !== "mouse") {
      hide();
      return;
    }
    // The orb's centre is the pointer, with no delay; its box sits on whole device pixels.
    const half = view.centre / view.dpr;
    const left = onGrid(event.clientX - half, view.dpr);
    const top = onGrid(event.clientY - half, view.dpr);
    orb.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    orb.toggleAttribute("data-flip", event.clientX > root.clientWidth - FLIP_MARGIN);
    show();
  };
  const onOver = (event: PointerEvent) => {
    if (enabled && event.pointerType === "mouse" && event.target instanceof Element) setState(event.target);
  };
  const onDown = (event: PointerEvent) => {
    if (!enabled || !motion || event.pointerType !== "mouse") return;
    burst(particles);
    wake();
  };

  /** The preferences decide whether the orb is on; the FX switch, whether it swirls. */
  const forced = matchMedia(FORCED_COLORS);
  const syncMotion = () => {
    const state = getMotionState();
    motion = state.fx && !state.reduced;
    const next = !state.reduced && !forced.matches;
    if (next !== enabled) {
      enabled = next;
      root.toggleAttribute("data-orb", enabled);
      if (!enabled) hide();
    }
    if (visible) wake();
  };
  syncMotion();
  const stopMotion = subscribeMotion(syncMotion);
  forced.addEventListener("change", syncMotion);
  // A change of display scaling or zoom makes the canvas a new size, which clears it.
  const stopDpr = watchDevicePixelRatio(() => {
    layout();
    if (visible) wake();
  });

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });
  addEventListener("blur", hide);
  document.addEventListener("pointerover", onOver);
  root.addEventListener("pointerleave", hide);

  return () => {
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    removeEventListener("blur", hide);
    document.removeEventListener("pointerover", onOver);
    root.removeEventListener("pointerleave", hide);
    stopMotion();
    forced.removeEventListener("change", syncMotion);
    stopDpr();
    loop.pause();
    root.removeAttribute("data-orb");
    orb.remove();
  };
}

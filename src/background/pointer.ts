export type PointerState = {
  x: number;
  y: number;
  /** The position as -1 to 1 across the window. */
  nx: number;
  ny: number;
  inside: boolean;
  /** `PointerEvent.pointerType` of the last event. */
  type: string;
};

/**
 * Whether the pointer drives the background: a mouse over the page on a screen that hovers, with
 * motion on. Touch has no trail, no push, and no pointer parallax (DESIGN.md, Effects): a touch
 * reports itself through the pointer events too, so the type is checked.
 */
export const pointerActs = (state: { motion: boolean; fine: boolean; inside: boolean; type: string }) =>
  state.motion && state.fine && state.inside && state.type === "mouse";

/** Follows the pointer on the window. Returns its state and the call that stops following. */
export function trackPointer() {
  const state: PointerState = { x: -9999, y: -9999, nx: 0, ny: 0, inside: false, type: "mouse" };
  const track = (event: PointerEvent) => {
    state.type = event.pointerType;
    state.inside = true;
    state.x = event.clientX;
    state.y = event.clientY;
    state.nx = (event.clientX / innerWidth) * 2 - 1;
    state.ny = (event.clientY / innerHeight) * 2 - 1;
  };
  const leave = () => void (state.inside = false);
  const root = document.documentElement;
  addEventListener("pointermove", track, { passive: true });
  addEventListener("pointerdown", track, { passive: true });
  root.addEventListener("pointerleave", leave);
  addEventListener("blur", leave);
  return {
    state,
    stop() {
      removeEventListener("pointermove", track);
      removeEventListener("pointerdown", track);
      root.removeEventListener("pointerleave", leave);
      removeEventListener("blur", leave);
    },
  };
}

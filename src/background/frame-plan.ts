export type Plan = "run" | "redraw" | "idle";

/**
 * What a frame does. With motion on, the scene runs and draws. With motion off it is one still
 * frame, drawn again only after a scroll, a resize, or a change of state (`dirty`).
 */
export function planFrame(state: { motion: boolean; dirty: boolean; scrollY: number; drawnAt: number }): Plan {
  if (state.motion) return "run";
  return state.dirty || state.scrollY !== state.drawnAt ? "redraw" : "idle";
}

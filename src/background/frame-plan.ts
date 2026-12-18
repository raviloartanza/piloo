export type Plan = "run" | "redraw" | "rest";

export type FrameState = { motion: boolean; dirty: boolean; scrollY: number; drawnAt: number };

/** The longest step of one frame (s), so a stalled frame does not throw the simulation. */
export const MAX_STEP = 0.05;

/**
 * What a frame does. With motion on, the scene runs and draws. With motion off it is one still
 * frame, drawn again only after a scroll, a resize, or a change of state (`dirty`); when there is
 * nothing to draw the scene rests and the loop stops.
 */
export function planFrame(state: FrameState): Plan {
  if (state.motion) return "run";
  return state.dirty || state.scrollY !== state.drawnAt ? "redraw" : "rest";
}

/** What the loop needs of the browser: a frame callback that fires every display frame until stopped. */
export type FrameHost = { start(frame: (time: number) => void): void; stop(): void };

/**
 * The frame loop of the scene. It asks the browser for frames only while there is something to draw:
 * it stops itself when the plan rests, `wake` starts it again (a scroll, a resize, a change of
 * motion, a tab shown), and `pause` stops it whatever the plan says (a hidden tab). `plan` and
 * `draw` are called once a frame and create no object.
 */
export function createFrameLoop(
  host: FrameHost,
  now: () => number,
  plan: () => Plan,
  draw: (dt: number, run: boolean) => void,
) {
  let looping = false;
  let last = 0;
  const frame = (time: number) => {
    const next = plan();
    if (next === "rest") {
      looping = false;
      host.stop();
      return;
    }
    const dt = Math.min(MAX_STEP, Math.max(0, (time - last) / 1000));
    last = time;
    draw(dt, next === "run");
  };
  return {
    wake() {
      if (looping) return;
      looping = true;
      last = now();
      host.start(frame);
    },
    pause() {
      if (!looping) return;
      looping = false;
      host.stop();
    },
  };
}

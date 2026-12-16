// When the background draws. With motion on it draws every frame; with motion off it draws a still
// frame once, and again only when something asked for one (a scroll, a resize); while the tab is
// hidden it draws nothing. It reads no page, so a unit test holds every case with a fake clock.

export type FrameEnv = {
  request(callback: (time: number) => void): number;
  cancel(handle: number): void;
  hidden(): boolean;
};

export type FrameLoop = {
  /** Draw every frame (motion on), or only when asked (motion off). Asks for a frame too. */
  setContinuous(on: boolean): void;
  /** Asks for one frame. */
  invalidate(): void;
  /** The tab was hidden or shown: stops drawing, or picks it up again. */
  visibilityChanged(): void;
  /** Cancels any frame waiting and draws no more. */
  stop(): void;
};

/** The longest step a frame may report, so a slow frame or a resume does not make the scene leap. */
export const MAX_STEP = 0.05;

/** `draw` gets the seconds since the last frame it drew, 0 for the first one after a pause. */
export function createFrameLoop(draw: (seconds: number) => void, env: FrameEnv): FrameLoop {
  let continuous = false;
  let wanted = false;
  let handle: number | undefined;
  let last: number | undefined;
  let stopped = false;

  const schedule = () => {
    if (stopped || handle !== undefined || env.hidden()) return;
    if (!continuous && !wanted) return;
    handle = env.request(frame);
  };

  function frame(time: number) {
    handle = undefined;
    if (stopped || env.hidden()) return;
    const seconds = last === undefined ? 0 : Math.min(MAX_STEP, Math.max(0, (time - last) / 1000));
    last = time;
    wanted = false;
    draw(seconds);
    schedule();
  }

  return {
    setContinuous(on) {
      continuous = on;
      // A pause or a still frame ends the run of frames, so the next one starts a new run.
      if (!on) last = undefined;
      wanted = true;
      schedule();
    },
    invalidate() {
      wanted = true;
      schedule();
    },
    visibilityChanged() {
      if (env.hidden()) {
        if (handle !== undefined) env.cancel(handle);
        handle = undefined;
        last = undefined;
        return;
      }
      wanted = true;
      schedule();
    },
    stop() {
      stopped = true;
      if (handle !== undefined) env.cancel(handle);
      handle = undefined;
    },
  };
}

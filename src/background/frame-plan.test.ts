import { describe, expect, it } from "vitest";
import { createFrameLoop, MAX_STEP, planFrame, type Plan } from "./frame-plan";

describe("planFrame", () => {
  it("runs every frame while motion is on", () => {
    expect(planFrame({ motion: true, dirty: false, scrollY: 0, drawnAt: 0 })).toBe("run");
    expect(planFrame({ motion: true, dirty: true, scrollY: 500, drawnAt: 0 })).toBe("run");
  });

  it("draws a still frame again only after a scroll, a resize, or a change of state, then rests", () => {
    expect(planFrame({ motion: false, dirty: false, scrollY: 0, drawnAt: 0 })).toBe("rest");
    expect(planFrame({ motion: false, dirty: true, scrollY: 0, drawnAt: 0 })).toBe("redraw");
    expect(planFrame({ motion: false, dirty: false, scrollY: 120, drawnAt: 0 })).toBe("redraw");
    expect(planFrame({ motion: false, dirty: false, scrollY: 120, drawnAt: 120 })).toBe("rest");
  });
});

/** A browser that calls the loop's frame by hand, and counts how it is asked to. */
function browser() {
  let callback: ((time: number) => void) | null = null;
  return {
    host: {
      start: (frame: (time: number) => void) => void (callback = frame),
      stop: () => void (callback = null),
    },
    get asking() {
      return callback !== null;
    },
    /** One display frame: the callback runs only while the loop asked for it. */
    frame(time: number) {
      callback?.(time);
    },
  };
}

describe("createFrameLoop", () => {
  function setup(plans: Plan[]) {
    const screen = browser();
    const drawn: { dt: number; run: boolean }[] = [];
    let clock = 0;
    const loop = createFrameLoop(
      screen.host,
      () => clock,
      () => plans.shift() ?? "rest",
      (dt, run) => drawn.push({ dt, run }),
    );
    return { screen, drawn, loop, setClock: (ms: number) => void (clock = ms) };
  }

  it("asks the browser for no frame until it is woken", () => {
    const { screen, drawn } = setup(["run"]);
    expect(screen.asking).toBe(false);
    screen.frame(16);
    expect(drawn).toEqual([]);
  });

  it("draws every frame while the plan says run", () => {
    const { screen, drawn, loop } = setup(["run", "run", "run"]);
    loop.wake();
    screen.frame(16);
    screen.frame(32);
    screen.frame(48);
    expect(drawn.map((d) => d.run)).toEqual([true, true, true]);
    expect(screen.asking).toBe(true);
  });

  it("stops asking for frames once the plan rests, and draws nothing more", () => {
    const { screen, drawn, loop } = setup(["redraw", "rest"]);
    loop.wake();
    screen.frame(16);
    expect(drawn).toEqual([{ dt: 0.016, run: false }]);
    expect(screen.asking).toBe(true);
    screen.frame(32);
    expect(screen.asking).toBe(false);
    screen.frame(48);
    screen.frame(64);
    expect(drawn).toHaveLength(1);
  });

  it("starts again when woken, once however many wake-ups come", () => {
    let starts = 0;
    const screen = browser();
    const plans: Plan[] = ["rest", "redraw", "rest"];
    const loop = createFrameLoop(
      { start: (frame) => (starts++, screen.host.start(frame)), stop: screen.host.stop },
      () => 0,
      () => plans.shift() ?? "rest",
      () => {},
    );
    loop.wake();
    screen.frame(16);
    expect(screen.asking).toBe(false);
    loop.wake();
    loop.wake();
    loop.wake();
    expect(starts).toBe(2);
    expect(screen.asking).toBe(true);
  });

  it("stops at once on pause, whatever the plan says, and wakes after it", () => {
    const { screen, drawn, loop } = setup(["run", "run", "run"]);
    loop.wake();
    screen.frame(16);
    loop.pause();
    expect(screen.asking).toBe(false);
    screen.frame(32);
    expect(drawn).toHaveLength(1);
    loop.wake();
    screen.frame(48);
    expect(drawn).toHaveLength(2);
  });

  it("measures the first step from the wake-up, and never steps more than MAX_STEP", () => {
    const { screen, drawn, loop, setClock } = setup(["run", "run"]);
    setClock(1000);
    loop.wake();
    screen.frame(1016);
    screen.frame(1016 + 5000);
    expect(drawn[0].dt).toBeCloseTo(0.016, 6);
    expect(drawn[1].dt).toBe(MAX_STEP);
  });
});

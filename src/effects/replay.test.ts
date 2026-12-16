import { describe, expect, it } from "vitest";
import { stepFor, type Place, type UnitState } from "./replay";

const inView: Place = { inViewport: true, pastLine: true };
const sliver: Place = { inViewport: true, pastLine: false };
const outOfView: Place = { inViewport: false, pastLine: false };
const fresh: UnitState = { shown: false, state: "wait" };
const shown = (state: UnitState["state"]): UnitState => ({ shown: true, state });

const settle = { setup: false, jumped: false };
const setup = { setup: true, jumped: false };

describe("a unit coming into view, scrolling down or up", () => {
  it("plays when its line is reached, from its hidden start state", () => {
    expect(stepFor(fresh, inView, settle)).toBe("play");
  });

  it("plays again each time it returns to its start state and comes back into view", () => {
    // Played once, then wholly out of view: back at the start state, but remembered as shown.
    expect(stepFor(shown("wait"), inView, settle)).toBe("play");
  });

  it("shows the final state of a unit reached in a jump or at speed", () => {
    expect(stepFor(fresh, inView, { setup: false, jumped: true })).toBe("final");
  });

  it("waits, hidden, while only a sliver of it is in view below its line", () => {
    expect(stepFor(fresh, sliver, settle)).toBe("keep");
  });

  it("never hides or restarts a unit that is in view and playing or done", () => {
    for (const state of ["run", "done"] as const) {
      expect(stepFor(shown(state), inView, settle)).toBe("keep");
      expect(stepFor(shown(state), sliver, settle)).toBe("keep");
    }
  });
});

describe("a unit wholly out of view", () => {
  it("returns to its hidden start state, whether it was playing or done", () => {
    expect(stepFor(shown("done"), outOfView, settle)).toBe("reset");
    expect(stepFor(shown("run"), outOfView, settle)).toBe("reset");
  });

  it("stays as it is when it is already hidden", () => {
    expect(stepFor(fresh, outOfView, settle)).toBe("keep");
    expect(stepFor(shown("wait"), outOfView, settle)).toBe("keep");
  });
});

describe("a setup that runs again, after the FX switch or the preference comes back", () => {
  it("keeps the final state of what is in view, even a sliver", () => {
    expect(stepFor(shown("done"), inView, setup)).toBe("final");
    expect(stepFor(shown("done"), sliver, setup)).toBe("final");
    expect(stepFor(shown("wait"), inView, setup)).toBe("final");
  });

  it("returns everything out of view to its hidden start state", () => {
    expect(stepFor(shown("done"), outOfView, setup)).toBe("reset");
    expect(stepFor(shown("wait"), outOfView, setup)).toBe("reset");
  });

  it("treats a unit never shown as a first visit: it plays when its line is reached", () => {
    expect(stepFor(fresh, inView, setup)).toBe("play");
    expect(stepFor(fresh, sliver, setup)).toBe("keep");
    expect(stepFor(fresh, outOfView, setup)).toBe("keep");
  });
});

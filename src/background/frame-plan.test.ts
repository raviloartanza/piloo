import { describe, expect, it } from "vitest";
import { planFrame } from "./frame-plan";

describe("planFrame", () => {
  it("runs every frame while motion is on", () => {
    expect(planFrame({ motion: true, dirty: false, scrollY: 0, drawnAt: 0 })).toBe("run");
    expect(planFrame({ motion: true, dirty: true, scrollY: 500, drawnAt: 0 })).toBe("run");
  });

  it("draws a still frame again only after a scroll, a resize, or a change of state", () => {
    expect(planFrame({ motion: false, dirty: false, scrollY: 0, drawnAt: 0 })).toBe("idle");
    expect(planFrame({ motion: false, dirty: true, scrollY: 0, drawnAt: 0 })).toBe("redraw");
    expect(planFrame({ motion: false, dirty: false, scrollY: 120, drawnAt: 0 })).toBe("redraw");
    expect(planFrame({ motion: false, dirty: false, scrollY: 120, drawnAt: 120 })).toBe("idle");
  });
});

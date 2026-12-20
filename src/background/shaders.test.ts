import { describe, expect, it } from "vitest";
import { PARTICLE_SIZE } from "./settings";
import { POINTS_VERTEX } from "./shaders";

describe("the particles' program", () => {
  it("draws each particle 1.4 to 3 px across, by its seed", () => {
    expect(PARTICLE_SIZE).toEqual([1.4, 3]);
    expect(POINTS_VERTEX).toContain("float size = mix(1.4, 3., aSeed.y);");
  });

  it("draws it as a square of a whole number of device pixels, at least one, and none while its comet flies", () => {
    expect(POINTS_VERTEX).toContain("float px = size < .01 ? 0. : max(1., floor(size * uDpr + .5));");
    expect(POINTS_VERTEX).toContain("gl_PointSize = px;");
    expect(POINTS_VERTEX).toContain("if (cv < .01) size = 0.;");
  });

  it("swells the comet's particle from its own size", () => {
    expect(POINTS_VERTEX).toContain("size *= 1. + ck * 3.2;");
  });
});

import { describe, expect, it } from "vitest";
import { createBall, BALL_R, speedFor } from "./ball";
import { NB } from "./model";
import { POSES } from "./poses";
import { createRig } from "./rig";

const look = { t: 0, motion: true, yaw: -0.35, pitch: 0, yaw0: -0.35 };

describe("the cat's rig", () => {
  it("poses every bone of every pose with finite numbers, resting or in its gait", () => {
    const rig = createRig();
    for (const name of Object.keys(POSES)) {
      rig.snap(name);
      for (const gait of [0, 1]) {
        rig.gait.amp = gait;
        rig.gait.phase = 0.37;
        rig.solve({ ...look, t: 1.3 });
        expect(rig.W).toHaveLength(NB * 12);
        expect(Array.from(rig.W).every(Number.isFinite), `${name} at gait ${gait}`).toBe(true);
      }
    }
  });

  it("eases to a target pose in the blend's time, and ignores a pose it does not know", () => {
    const rig = createRig();
    rig.snap("sit");
    expect(rig.target("nowhere")).toBe(false);
    expect(rig.name).toBe("sit");
    expect(rig.target("loaf", 0.5)).toBe(true);
    expect(rig.moving).toBe(true);
    for (let frame = 0; frame < 40; frame++) rig.step(1 / 60);
    expect(rig.moving).toBe(false);
    expect(rig.name).toBe("loaf");
  });

  it("holds the same matrices when asked again with motion off", () => {
    const rig = createRig();
    rig.snap("sit");
    rig.solve({ ...look, motion: false });
    const still = Float32Array.from(rig.W);
    rig.solve({ ...look, motion: false, t: 9 });
    expect(Array.from(rig.W)).toEqual(Array.from(still));
  });
});

describe("the toy ball", () => {
  it("rolls about the distance it was sent (its bounce adds a little), and stops", () => {
    const ball = createBall([1, 0, 0]);
    ball.start(0);
    ball.arm(speedFor(60));
    ball.hit();
    for (let frame = 0; frame < 60 * 6; frame++) ball.step(1 / 60, -1000, 1000);
    expect(ball.v).toBe(0);
    expect(ball.onFloor).toBe(true);
    expect(ball.s).toBeGreaterThan(55);
    expect(ball.s).toBeLessThan(80);
  });

  it("turns back at the edge of the space it may stay in", () => {
    const ball = createBall([1, 0, 0]);
    ball.start(0);
    ball.arm(speedFor(200));
    ball.hit();
    for (let frame = 0; frame < 60 * 6; frame++) ball.step(1 / 60, -10, 30);
    expect(ball.s).toBeLessThanOrEqual(30);
    expect(ball.s).toBeGreaterThanOrEqual(-10);
  });

  it("is a sphere of a few voxels", () => {
    expect(BALL_R).toBeGreaterThan(2);
    expect(BALL_R).toBeLessThan(6);
  });
});

import { describe, expect, it } from "vitest";
import { follow, MARGIN, MAX_X, MAX_Y, pullFor } from "./magnetic-button";

const button = { width: 160, height: 54 };

describe("the Magnetic Button's pull", () => {
  it("is nothing while the pointer is farther than the margin from the button's edge", () => {
    expect(pullFor({ dx: button.width / 2 + MARGIN + 1, dy: 0 }, button)).toEqual({ x: 0, y: 0 });
    expect(pullFor({ dx: 0, dy: button.height / 2 + MARGIN + 1 }, button)).toEqual({ x: 0, y: 0 });
  });

  it("is a fraction of the pointer's offset from the button's centre, a little less sideways than up and down", () => {
    const { x, y } = pullFor({ dx: 20, dy: 10 }, button);
    expect(x).toBeCloseTo(20 * 0.26, 10);
    expect(y).toBeCloseTo(10 * 0.3, 10);
  });

  it("never moves the button farther than 12 px sideways or 9 px up and down", () => {
    const { x, y } = pullFor({ dx: button.width / 2 + MARGIN - 1, dy: button.height / 2 + MARGIN - 1 }, button);
    expect(x).toBe(MAX_X);
    expect(y).toBe(MAX_Y);
    const away = pullFor({ dx: -(button.width / 2 + MARGIN - 1), dy: -(button.height / 2 + MARGIN - 1) }, button);
    expect(away).toEqual({ x: -MAX_X, y: -MAX_Y });
  });

  it("pulls toward the pointer on the side it is on", () => {
    const { x, y } = pullFor({ dx: -30, dy: -10 }, button);
    expect(x).toBeLessThan(0);
    expect(y).toBeLessThan(0);
  });
});

describe("the follow", () => {
  it("closes the same share of the gap whatever the frame rate", () => {
    let one = 0;
    one = follow(one, 10, 1 / 30);
    let two = 0;
    two = follow(follow(two, 10, 1 / 60), 10, 1 / 60);
    expect(one).toBeCloseTo(two, 6);
  });

  it("never overshoots its target", () => {
    expect(follow(0, 10, 10)).toBeLessThanOrEqual(10);
    expect(follow(10, 0, 10)).toBeGreaterThanOrEqual(0);
  });
});

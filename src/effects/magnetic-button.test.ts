import { describe, expect, it } from "vitest";
import { follow, isNear, MARGIN, MAX_X, MAX_Y, pullX, pullY } from "./magnetic-button";

const button = { width: 160, height: 54 };
const near = (dx: number, dy: number) => isNear(dx, dy, button.width, button.height);
/** What the pull is, as the loop works it out from the pointer's offset: nothing beyond the margin. */
const pull = (dx: number, dy: number) => (near(dx, dy) ? { x: pullX(dx), y: pullY(dy) } : { x: 0, y: 0 });

describe("the Magnetic Button's pull", () => {
  it("is nothing while the pointer is farther than the margin from the button's edge", () => {
    expect(pull(button.width / 2 + MARGIN + 1, 0)).toEqual({ x: 0, y: 0 });
    expect(pull(0, button.height / 2 + MARGIN + 1)).toEqual({ x: 0, y: 0 });
  });

  it("counts a pointer as near up to the margin outside the button's edge, on both axes", () => {
    expect(near(button.width / 2 + MARGIN - 1, button.height / 2 + MARGIN - 1)).toBe(true);
    expect(near(button.width / 2 + MARGIN + 1, 0)).toBe(false);
    expect(near(0, button.height / 2 + MARGIN + 1)).toBe(false);
    expect(near(-(button.width / 2 + MARGIN + 1), 0)).toBe(false);
  });

  it("is a fraction of the pointer's offset from the button's centre, a little less sideways than up and down", () => {
    const { x, y } = pull(20, 10);
    expect(x).toBeCloseTo(20 * 0.26, 10);
    expect(y).toBeCloseTo(10 * 0.3, 10);
  });

  it("never moves the button farther than 12 px sideways or 9 px up and down", () => {
    const { x, y } = pull(button.width / 2 + MARGIN - 1, button.height / 2 + MARGIN - 1);
    expect(x).toBe(MAX_X);
    expect(y).toBe(MAX_Y);
    const away = pull(-(button.width / 2 + MARGIN - 1), -(button.height / 2 + MARGIN - 1));
    expect(away).toEqual({ x: -MAX_X, y: -MAX_Y });
  });

  it("pulls toward the pointer on the side it is on", () => {
    const { x, y } = pull(-30, -10);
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

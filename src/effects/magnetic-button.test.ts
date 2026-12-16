import { describe, expect, it } from "vitest";
import { LABEL_SHARE, MARGIN, MAX_PULL, pullFor } from "./magnetic-button";

const box = { width: 200, height: 60 };

describe("the pull of a Magnetic Button", () => {
  it("pulls toward the pointer by a fraction of its distance from the centre", () => {
    const pull = pullFor({ dx: 20, dy: -10 }, box);
    expect(pull.x).toBeGreaterThan(0);
    expect(pull.x).toBeLessThan(20);
    expect(pull.y).toBeLessThan(0);
    expect(pull.y).toBeGreaterThan(-10);
  });

  it("never pulls farther than a small part of the button's own size", () => {
    const pull = pullFor({ dx: 100 + MARGIN - 1, dy: 30 + MARGIN - 1 }, box);
    expect(Math.abs(pull.x)).toBeLessThanOrEqual(MAX_PULL.x);
    expect(Math.abs(pull.y)).toBeLessThanOrEqual(MAX_PULL.y);
    expect(MAX_PULL.x).toBeLessThanOrEqual(box.width * 0.1);
    expect(MAX_PULL.y).toBeLessThanOrEqual(box.height * 0.2);
  });

  it("lets go when the pointer is farther than the margin from the button's edge", () => {
    expect(pullFor({ dx: 100 + MARGIN + 1, dy: 0 }, box)).toEqual({ x: 0, y: 0 });
    expect(pullFor({ dx: 0, dy: 30 + MARGIN + 1 }, box)).toEqual({ x: 0, y: 0 });
  });

  it("moves the label a little further than the body", () => {
    expect(LABEL_SHARE).toBeGreaterThan(0);
    expect(LABEL_SHARE).toBeLessThan(1);
  });
});

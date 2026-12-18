import { describe, expect, it } from "vitest";
import { pointerActs } from "./pointer";

const mouse = { inside: true, type: "mouse" };

describe("pointerActs", () => {
  it("is true for a mouse over the page while motion is on", () => {
    expect(pointerActs(true, true, mouse)).toBe(true);
  });

  it("is false on touch and pen, whatever the hover capability", () => {
    expect(pointerActs(true, true, { ...mouse, type: "touch" })).toBe(false);
    expect(pointerActs(true, true, { ...mouse, type: "pen" })).toBe(false);
    expect(pointerActs(true, false, mouse)).toBe(false);
  });

  it("is false with motion off or once the pointer has left", () => {
    expect(pointerActs(false, true, mouse)).toBe(false);
    expect(pointerActs(true, true, { ...mouse, inside: false })).toBe(false);
  });
});

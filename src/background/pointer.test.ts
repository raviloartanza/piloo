import { describe, expect, it } from "vitest";
import { pointerActs } from "./pointer";

const mouse = { motion: true, fine: true, inside: true, type: "mouse" };

describe("pointerActs", () => {
  it("is true for a mouse over the page while motion is on", () => {
    expect(pointerActs(mouse)).toBe(true);
  });

  it("is false on touch and pen, whatever the hover capability", () => {
    expect(pointerActs({ ...mouse, type: "touch" })).toBe(false);
    expect(pointerActs({ ...mouse, type: "pen" })).toBe(false);
    expect(pointerActs({ ...mouse, fine: false })).toBe(false);
  });

  it("is false with motion off or once the pointer has left", () => {
    expect(pointerActs({ ...mouse, motion: false })).toBe(false);
    expect(pointerActs({ ...mouse, inside: false })).toBe(false);
  });
});

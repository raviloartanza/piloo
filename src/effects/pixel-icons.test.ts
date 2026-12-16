import { describe, expect, it } from "vitest";
import { ICONS, iconPath } from "./pixel-icons";

describe("the Pixel Icons of DESIGN.md", () => {
  it("holds the down arrow, the north-east arrow, the cross, and the heart", () => {
    expect(Object.keys(ICONS).sort()).toEqual(["cross", "down", "heart", "ne"]);
  });

  it("draws the interface icons on a 12 by 12 grid and the heart on 7 by 6", () => {
    for (const name of ["down", "ne", "cross"] as const) expect([ICONS[name].cols, ICONS[name].rows]).toEqual([12, 12]);
    expect([ICONS.heart.cols, ICONS.heart.rows]).toEqual([7, 6]);
  });

  it("draws every icon only from whole rectangles inside its grid", () => {
    for (const { cols, rows, rects } of Object.values(ICONS)) {
      for (const [x, y, w, h] of rects) {
        for (const number of [x, y, w, h]) expect(Number.isInteger(number)).toBe(true);
        expect(w).toBeGreaterThan(0);
        expect(h).toBeGreaterThan(0);
        expect(x + w).toBeLessThanOrEqual(cols);
        expect(y + h).toBeLessThanOrEqual(rows);
      }
    }
  });

  it("keeps a stroke of two grid units in the interface icons", () => {
    // The arrows and the cross are built of rectangles two units across.
    for (const name of ["down", "ne", "cross"] as const) {
      const widest = Math.max(...ICONS[name].rects.map(([, , w, h]) => Math.min(w, h)));
      expect(widest).toBe(2);
    }
  });

  it("writes an icon as one path of axis-aligned rectangles", () => {
    expect(iconPath([[4, 2, 6, 2]])).toBe("M4 2h6v2H4z");
    expect(iconPath(ICONS.ne.rects)).toMatch(/^(M\d+ \d+h\d+v\d+H\d+z)+$/);
  });
});

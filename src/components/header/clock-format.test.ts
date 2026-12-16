import { describe, expect, it } from "vitest";
import { formatClock } from "./clock-format";

describe("the clock text", () => {
  it("shows hours and minutes with the GMT offset of the visitor", () => {
    expect(formatClock({ hours: 14, minutes: 5, offsetMinutes: 420 })).toBe("14:05 · GMT+7");
  });

  it("pads hours and minutes to two digits", () => {
    expect(formatClock({ hours: 0, minutes: 0, offsetMinutes: 0 })).toBe("00:00 · GMT+0");
    expect(formatClock({ hours: 9, minutes: 7, offsetMinutes: 60 })).toBe("09:07 · GMT+1");
  });

  it("writes a negative offset with a minus sign", () => {
    expect(formatClock({ hours: 23, minutes: 59, offsetMinutes: -600 })).toBe("23:59 · GMT-10");
  });

  it("keeps the minutes of a half-hour offset", () => {
    expect(formatClock({ hours: 12, minutes: 30, offsetMinutes: 330 })).toBe("12:30 · GMT+5:30");
    expect(formatClock({ hours: 12, minutes: 30, offsetMinutes: -210 })).toBe("12:30 · GMT-3:30");
    expect(formatClock({ hours: 12, minutes: 30, offsetMinutes: 345 })).toBe("12:30 · GMT+5:45");
  });
});

describe("the longest clock text", () => {
  // The stylesheet reserves this many characters for the clock, so the text never changes its width.
  const RESERVED = 17;

  it("keeps the offsets that real zones have, 14 hours east to 12 hours west in quarter hours", () => {
    expect(formatClock({ hours: 12, minutes: 0, offsetMinutes: 765 })).toBe("12:00 · GMT+12:45");
    expect(formatClock({ hours: 12, minutes: 0, offsetMinutes: 630 })).toBe("12:00 · GMT+10:30");
  });

  it("is never longer than the characters the stylesheet reserves", () => {
    let longest = 0;
    for (let offsetMinutes = -12 * 60; offsetMinutes <= 14 * 60; offsetMinutes += 15) {
      longest = Math.max(longest, formatClock({ hours: 23, minutes: 59, offsetMinutes }).length);
    }
    expect(longest).toBe(RESERVED);
  });
});

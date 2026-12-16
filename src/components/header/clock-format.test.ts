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

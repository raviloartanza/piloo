import { describe, expect, it } from "vitest";
import { clockValue, jakartaTime } from "./clock-format";

describe("the clock's time", () => {
  it("is Jakarta's, UTC+7, whatever the machine's own zone", () => {
    expect(jakartaTime(new Date("2026-03-04T07:05:30Z"))).toEqual({ hours: "14", minutes: "05" });
    expect(jakartaTime(new Date("2026-01-15T12:59:59Z"))).toEqual({ hours: "19", minutes: "59" });
  });

  it("pads both parts to two digits", () => {
    expect(jakartaTime(new Date("2026-03-04T18:03:00Z"))).toEqual({ hours: "01", minutes: "03" });
  });

  it("turns over at midnight in Jakarta, not at midnight UTC", () => {
    expect(jakartaTime(new Date("2026-03-04T16:59:59Z"))).toEqual({ hours: "23", minutes: "59" });
    expect(jakartaTime(new Date("2026-03-04T17:00:00Z"))).toEqual({ hours: "00", minutes: "00" });
  });

  it("has no daylight saving: the same offset in January and in July", () => {
    expect(jakartaTime(new Date("2026-01-01T00:00:00Z")).hours).toBe("07");
    expect(jakartaTime(new Date("2026-07-01T00:00:00Z")).hours).toBe("07");
  });

  it("is the value of the time element, HH:MM", () => {
    expect(clockValue({ hours: "14", minutes: "05" })).toBe("14:05");
  });
});

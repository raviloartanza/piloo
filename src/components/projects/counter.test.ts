import { describe, expect, it } from "vitest";
import { countedText, pad } from "./counter";

describe("the counter of the Projects carousel", () => {
  it("pads a number to two digits", () => {
    expect([1, 9, 10].map(pad)).toEqual(["01", "09", "10"]);
  });

  it("counts both numbers up from 00 and lands on the slot in front out of ten", () => {
    expect(countedText(0, 2, 10)).toEqual({ current: "00", total: "00" });
    expect(countedText(0.5, 3, 10)).toEqual({ current: "02", total: "05" });
    expect(countedText(1, 2, 10)).toEqual({ current: "03", total: "10" });
  });
});

import { describe, expect, it } from "vitest";
import { FX_KEY, prePaint, prePaintScript } from "./pre-paint";

/** A root element and a storage with only what the script touches. */
function setup({ stored, reduced = false, broken = false }: { stored?: string; reduced?: boolean; broken?: boolean }) {
  const attributes: Record<string, string> = {};
  const root = { setAttribute: (name: string, value: string) => void (attributes[name] = value) };
  const win = {
    // A blocked storage throws when it is read, not only when it is asked for a key.
    get localStorage() {
      if (broken) throw new Error("storage is blocked");
      return { getItem: (key: string) => (key === FX_KEY && stored !== undefined ? stored : null) };
    },
    matchMedia: (query: string) => ({ matches: reduced && query === "(prefers-reduced-motion: reduce)" }),
  };
  prePaint(root, win, FX_KEY);
  return attributes;
}

describe("the motion state set before first paint", () => {
  it("turns FX on for a first visit", () => {
    expect(setup({})).toEqual({ "data-fx": "on", "data-motion": "on" });
  });

  it("keeps the stored choice, on or off", () => {
    expect(setup({ stored: "off" })).toEqual({ "data-fx": "off", "data-motion": "off" });
    expect(setup({ stored: "on" })).toEqual({ "data-fx": "on", "data-motion": "on" });
  });

  it.each(["ON", "OFF", "true", "false", "0", "1", "", " off", "off ", "null", "undefined", "seen"])(
    "ignores the stored value %j, which is neither on nor off",
    (stored) => {
      expect(setup({ stored })).toEqual({ "data-fx": "on", "data-motion": "on" });
    },
  );

  it("turns motion off under the reduced-motion preference and still remembers the choice", () => {
    expect(setup({ reduced: true })).toEqual({ "data-fx": "on", "data-motion": "off" });
    expect(setup({ reduced: true, stored: "off" })).toEqual({ "data-fx": "off", "data-motion": "off" });
  });

  it("falls back to FX on when the storage cannot be read", () => {
    expect(setup({ broken: true })).toEqual({ "data-fx": "on", "data-motion": "on" });
  });

  it("is a script that reads the same storage key and the reduced-motion preference", () => {
    expect(prePaintScript).toContain(JSON.stringify(FX_KEY));
    expect(prePaintScript).toContain("prefers-reduced-motion: reduce");
    expect(prePaintScript).toContain("document.documentElement");
  });
});

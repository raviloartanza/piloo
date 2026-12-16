import { describe, expect, it } from "vitest";
import { FX_KEY, prePaint, prePaintScript } from "./pre-paint";

type Listener = (event: { target: unknown }) => void;

/** A root element and a storage with only what the script touches. */
function build({ stored, reduced = false, broken = false }: { stored?: string; reduced?: boolean; broken?: boolean }) {
  const attributes: Record<string, string> = {};
  const listeners: { type: string; listener: Listener; capture: boolean }[] = [];
  const root = {
    setAttribute: (name: string, value: string) => void (attributes[name] = value),
    removeAttribute: (name: string) => void delete attributes[name],
    hasAttribute: (name: string) => name in attributes,
  };
  const win = {
    // A blocked storage throws when it is read, not only when it is asked for a key.
    get localStorage() {
      if (broken) throw new Error("storage is blocked");
      return { getItem: (key: string) => (key === FX_KEY && stored !== undefined ? stored : null) };
    },
    matchMedia: (query: string) => ({ matches: reduced && query === "(prefers-reduced-motion: reduce)" }),
    addEventListener: (type: string, listener: Listener, capture: boolean) =>
      void listeners.push({ type, listener, capture }),
  };
  prePaint(root, win, FX_KEY);
  /** Raises an `error` event on `target`, as the browser does, to every listener of the script. */
  const raise = (target: unknown) =>
    listeners.filter((entry) => entry.type === "error").forEach((entry) => entry.listener({ target }));
  return { attributes, listeners, win, raise };
}

const setup = (options: Parameters<typeof build>[0]) => build(options).attributes;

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

describe("the failsafe that shows every final state when the page's script fails", () => {
  it("listens for errors in the capture phase, because a script that fails to load does not bubble", () => {
    const { listeners } = build({});
    expect(listeners.filter((entry) => entry.type === "error" && entry.capture)).toHaveLength(1);
  });

  it("lifts the start states when a script fails to load, and keeps the visitor's choice", () => {
    const page = build({ stored: "on" });
    expect(page.attributes["data-motion"]).toBe("on");
    page.raise({ tagName: "SCRIPT" });
    expect(page.attributes).toEqual({ "data-fx": "on" });
  });

  it("lifts the start states on an uncaught error before the page's engine has taken over", () => {
    const page = build({});
    page.raise(page.win);
    expect(page.attributes).toEqual({ "data-fx": "on" });
  });

  it("ignores the failure of anything that is not a script", () => {
    const page = build({});
    page.raise({ tagName: "IMG" });
    page.raise({ tagName: "LINK" });
    expect(page.attributes).toEqual({ "data-fx": "on", "data-motion": "on" });
  });

  it("leaves errors to the motion engine once it has taken over", () => {
    const page = build({});
    page.attributes["data-engine"] = "";
    page.raise({ tagName: "SCRIPT" });
    page.raise(page.win);
    expect(page.attributes["data-motion"]).toBe("on");
  });

  it("is part of the script that runs before first paint", () => {
    expect(prePaintScript).toContain("addEventListener");
  });
});

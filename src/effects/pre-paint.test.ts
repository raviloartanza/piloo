import { describe, expect, it } from "vitest";
import { FX_KEY, LOADER_KEY, ownFailure, prePaint, prePaintScript } from "./pre-paint";

type Failure = { target: unknown; filename?: string };
type Listener = (event: Failure) => void;

const ORIGIN = "https://piloo.example";

/** A root element and a storage with only what the script touches. */
function build({
  stored,
  reduced = false,
  broken = false,
  tab,
}: {
  stored?: string;
  reduced?: boolean;
  broken?: boolean;
  /** What the tab's storage holds under the loader's key. */
  tab?: string;
}) {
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
    get sessionStorage() {
      if (broken) throw new Error("storage is blocked");
      return { getItem: (key: string) => (key === LOADER_KEY && tab !== undefined ? tab : null) };
    },
    matchMedia: (query: string) => ({ matches: reduced && query === "(prefers-reduced-motion: reduce)" }),
    location: { origin: ORIGIN },
    addEventListener: (type: string, listener: Listener, capture: boolean) =>
      void listeners.push({ type, listener, capture }),
  };
  prePaint(root, win, FX_KEY, ownFailure, LOADER_KEY);
  /** Raises an `error` event on `target`, as the browser does, to every listener of the script. */
  const raise = (target: unknown, filename?: string) =>
    listeners.filter((entry) => entry.type === "error").forEach((entry) => entry.listener({ target, filename }));
  return { attributes, listeners, win, raise };
}

const setup = (options: Parameters<typeof build>[0]) => build(options).attributes;

/** A first visit with motion on: the loader plays. */
const first = { "data-fx": "on", "data-motion": "on", "data-loader": "on" };

describe("the motion state set before first paint", () => {
  it("turns FX on for a first visit", () => {
    expect(setup({})).toEqual(first);
  });

  it("keeps the stored choice, on or off", () => {
    expect(setup({ stored: "off" })).toEqual({ "data-fx": "off", "data-motion": "off" });
    expect(setup({ stored: "on" })).toEqual(first);
  });

  it.each(["ON", "OFF", "true", "false", "0", "1", "", " off", "off ", "null", "undefined", "seen"])(
    "ignores the stored value %j, which is neither on nor off",
    (stored) => {
      expect(setup({ stored })).toEqual(first);
    },
  );

  it("turns motion off under the reduced-motion preference and still remembers the choice", () => {
    expect(setup({ reduced: true })).toEqual({ "data-fx": "on", "data-motion": "off" });
    expect(setup({ reduced: true, stored: "off" })).toEqual({ "data-fx": "off", "data-motion": "off" });
  });

  it("falls back to FX on when the storage cannot be read", () => {
    expect(setup({ broken: true })).toEqual(first);
  });

  it("is a script that reads the same storage keys and the reduced-motion preference", () => {
    expect(prePaintScript).toContain(JSON.stringify(FX_KEY));
    expect(prePaintScript).toContain(JSON.stringify(LOADER_KEY));
    expect(prePaintScript).toContain("prefers-reduced-motion: reduce");
    expect(prePaintScript).toContain("document.documentElement");
  });
});

describe("whether the loader plays, set before first paint", () => {
  it("plays on the first load of a tab, and is skipped once seen", () => {
    expect(setup({})["data-loader"]).toBe("on");
    expect(setup({ tab: "seen" })["data-loader"]).toBeUndefined();
  });

  it.each(["on", "off", "true", "1", "", "SEEN", "Seen", " seen", "seen ", "unseen", "null", "undefined"])(
    "ignores the stored loader value %j, which is not seen",
    (tab) => {
      expect(setup({ tab })["data-loader"]).toBe("on");
    },
  );

  it("never plays with motion off, by the FX switch or by the reduced-motion preference", () => {
    expect(setup({ stored: "off" })["data-loader"]).toBeUndefined();
    expect(setup({ reduced: true })["data-loader"]).toBeUndefined();
    expect(setup({ reduced: true, stored: "off" })["data-loader"]).toBeUndefined();
  });

  it("plays when the storage cannot be read, because nothing says it was seen", () => {
    expect(setup({ broken: true })["data-loader"]).toBe("on");
  });

  it("does not take the FX choice for the loader flag, nor the other way round", () => {
    expect(setup({ stored: "seen" })).toEqual(first);
    expect(setup({ tab: "off" })).toEqual(first);
  });
});

/** A script element, as the browser reports it to an `error` listener. */
const script = (src: string) => ({ tagName: "SCRIPT", src });

describe("the failsafe that shows every final state when the page's script fails", () => {
  it("listens for errors in the capture phase, because a script that fails to load does not bubble", () => {
    const { listeners } = build({});
    expect(listeners.filter((entry) => entry.type === "error" && entry.capture)).toHaveLength(1);
  });

  it("lifts the start states when one of the page's own scripts fails to load, and keeps the visitor's choice", () => {
    const page = build({ stored: "on" });
    expect(page.attributes["data-motion"]).toBe("on");
    page.raise(script(`${ORIGIN}/_next/static/chunks/app.js`));
    expect(page.attributes).toEqual({ "data-fx": "on" });
  });

  it("closes the loader with them, so a page that failed is never left under it", () => {
    const page = build({});
    expect(page.attributes["data-loader"]).toBe("on");
    page.raise(script(`${ORIGIN}/_next/static/chunks/app.js`));
    expect(page.attributes["data-loader"]).toBeUndefined();
  });

  it("lifts the start states on an uncaught error in the page's own code, a file or the page itself", () => {
    const file = build({});
    file.raise(file.win, `${ORIGIN}/_next/static/chunks/app.js`);
    expect(file.attributes).toEqual({ "data-fx": "on" });
    // An inline script reports the address of the page.
    const inline = build({});
    inline.raise(inline.win, `${ORIGIN}/`);
    expect(inline.attributes).toEqual({ "data-fx": "on" });
  });

  it("ignores a script from another origin that fails to load or is blocked, such as a beacon a CDN inserts and an ad blocker stops", () => {
    const page = build({});
    page.raise(script("https://static.cloudflareinsights.com/beacon.min.js"));
    page.raise(script("https://piloo.example.evil.test/app.js"));
    page.raise(script(`https://piloo.example@evil.test/app.js`));
    page.raise(script("http://piloo.example/app.js"));
    page.raise(script(""));
    expect(page.attributes).toEqual(first);
  });

  it("ignores an uncaught error from another origin, which a browser reports without a file", () => {
    const page = build({});
    page.raise(page.win, "https://static.cloudflareinsights.com/beacon.min.js");
    page.raise(page.win, "");
    page.raise(page.win, undefined);
    page.raise(page.win, "chrome-extension://abcdef/content.js");
    expect(page.attributes).toEqual(first);
  });

  it("ignores the failure of anything that is not a script", () => {
    const page = build({});
    page.raise({ tagName: "IMG", src: `${ORIGIN}/a.png` });
    page.raise({ tagName: "LINK", href: `${ORIGIN}/a.css` });
    expect(page.attributes).toEqual(first);
  });

  it("leaves errors to the motion engine once it has taken over", () => {
    const page = build({});
    page.attributes["data-engine"] = "";
    page.raise(script(`${ORIGIN}/_next/static/chunks/app.js`));
    page.raise(page.win, `${ORIGIN}/_next/static/chunks/app.js`);
    expect(page.attributes["data-motion"]).toBe("on");
  });

  it("is part of the script that runs before first paint, with the test for what counts as the page's own", () => {
    expect(prePaintScript).toContain("addEventListener");
    expect(prePaintScript).toContain("location.origin");
  });
});

describe("what counts as a failure of the page's own code", () => {
  it("is a script whose address is under the page's origin", () => {
    expect(ownFailure({ target: script(`${ORIGIN}/a.js`) }, ORIGIN)).toBe(true);
    expect(ownFailure({ target: script("https://cdn.test/a.js") }, ORIGIN)).toBe(false);
  });

  it("is an uncaught error from a file under the page's origin", () => {
    expect(ownFailure({ target: {}, filename: `${ORIGIN}/a.js` }, ORIGIN)).toBe(true);
    expect(ownFailure({ target: {}, filename: "https://cdn.test/a.js" }, ORIGIN)).toBe(false);
    expect(ownFailure({ target: {} }, ORIGIN)).toBe(false);
  });

  it("is neither a missing target nor an element that is not a script", () => {
    expect(ownFailure({ target: null }, ORIGIN)).toBe(false);
    expect(ownFailure({ target: { tagName: "IMG", src: `${ORIGIN}/a.png` } }, ORIGIN)).toBe(false);
  });
});

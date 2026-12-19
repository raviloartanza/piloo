import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gsap } from "./motion-engine";
import { createTickerLoop, tickerHost } from "./ticker-host";

// The shared ticker is stepped by hand (`gsap.ticker.tick()`), so no test waits on a frame.

/** How many listeners the ticker holds (GSAP keeps the list in `_listeners`, which its types leave out). */
const listening = () => (gsap.ticker as unknown as { _listeners: unknown[] })._listeners.length;

/** A root element that keeps its attributes, as the page's `<html>` does. */
function fakeRoot() {
  const attributes = new Map<string, string>();
  return {
    attributes,
    setAttribute: (name: string, value: string) => void attributes.set(name, value),
    removeAttribute: (name: string) => void attributes.delete(name),
  };
}
let root: ReturnType<typeof fakeRoot>;

beforeEach(() => {
  root = fakeRoot();
  vi.stubGlobal("document", { documentElement: root });
});
afterEach(() => {
  vi.unstubAllGlobals();
  gsap.ticker.sleep();
});

describe("tickerHost", () => {
  it("puts one listener on the ticker from start to stop, and calls the frame in milliseconds", () => {
    const host = tickerHost("test");
    const base = listening();
    const times: number[] = [];
    host.start((time) => void times.push(time));
    expect(listening()).toBe(base + 1);
    // Waking a sleeping ticker dispatches once at once; every tick after it is one more call.
    const started = times.length;
    gsap.ticker.tick();
    expect(times).toHaveLength(started + 1);
    expect(times.at(-1)).toBeCloseTo(gsap.ticker.time * 1000, 6);
    host.stop();
    expect(listening()).toBe(base);
    gsap.ticker.tick();
    expect(times).toHaveLength(started + 1);
  });

  it("does not stack listeners when it is started twice", () => {
    const host = tickerHost("test");
    const base = listening();
    host.start(() => {});
    host.start(() => {});
    expect(listening()).toBe(base + 1);
    host.stop();
    expect(listening()).toBe(base);
  });

  it("lists its name on the root while it is on the ticker, with the others that are", () => {
    const one = tickerHost("one");
    const two = tickerHost("two");
    expect(root.attributes.has("data-frame-loops")).toBe(false);
    one.start(() => {});
    expect(root.attributes.get("data-frame-loops")).toBe("one");
    two.start(() => {});
    expect(root.attributes.get("data-frame-loops")).toBe("one two");
    one.stop();
    expect(root.attributes.get("data-frame-loops")).toBe("two");
    two.stop();
    expect(root.attributes.has("data-frame-loops")).toBe(false);
  });
});

describe("createTickerLoop", () => {
  it("is on the ticker only while its plan has something to draw", () => {
    const base = listening();
    let plan: "run" | "rest" = "rest";
    let drawn = 0;
    const loop = createTickerLoop(
      "test",
      () => plan,
      () => void drawn++,
    );
    expect(listening()).toBe(base);
    expect(root.attributes.has("data-frame-loops")).toBe(false);

    plan = "run";
    loop.wake();
    expect(listening()).toBe(base + 1);
    expect(root.attributes.get("data-frame-loops")).toBe("test");
    gsap.ticker.tick();
    gsap.ticker.tick();
    expect(drawn).toBeGreaterThanOrEqual(2);

    plan = "rest";
    gsap.ticker.tick();
    expect(listening()).toBe(base);
    expect(root.attributes.has("data-frame-loops")).toBe(false);
    const stopped = drawn;
    gsap.ticker.tick();
    expect(drawn).toBe(stopped);
  });

  it("is off the ticker after pause, whatever the plan says", () => {
    const base = listening();
    const loop = createTickerLoop(
      "test",
      () => "run",
      () => {},
    );
    loop.wake();
    expect(listening()).toBe(base + 1);
    loop.pause();
    expect(listening()).toBe(base);
    expect(root.attributes.has("data-frame-loops")).toBe(false);
  });

  it("is never on the ticker when the plan rests from the first frame, though woken", () => {
    const base = listening();
    const loop = createTickerLoop(
      "test",
      () => "rest",
      () => {},
    );
    loop.wake();
    gsap.ticker.tick();
    expect(listening()).toBe(base);
    expect(root.attributes.has("data-frame-loops")).toBe(false);
  });
});

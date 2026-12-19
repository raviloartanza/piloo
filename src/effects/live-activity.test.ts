import { describe, expect, it, vi } from "vitest";
import { LIVE_ACTIVITY, onLiveActivity, raiseLiveActivity } from "./live-activity";

describe("a live activity as a DOM event on the root", () => {
  it("reaches the island from any part of the page that raises it, by one event", () => {
    const root = new EventTarget();
    const heard = vi.fn();
    onLiveActivity(root, heard);

    raiseLiveActivity({ text: "FX on" }, root);
    raiseLiveActivity({ text: "Opening piloo.site", icon: true }, root);
    raiseLiveActivity({ text: "Piloo v1.0.0" }, root);

    expect(heard.mock.calls.map(([activity]) => activity)).toEqual([
      { text: "FX on", icon: false },
      { text: "Opening piloo.site", icon: true },
      { text: "Piloo v1.0.0", icon: false },
    ]);
  });

  it("is a plain CustomEvent named piloo:live-activity that carries the line in its detail", () => {
    const root = new EventTarget();
    const seen: Event[] = [];
    root.addEventListener(LIVE_ACTIVITY, (event) => seen.push(event));
    raiseLiveActivity({ text: "FX off" }, root);
    expect(LIVE_ACTIVITY).toBe("piloo:live-activity");
    expect(seen).toHaveLength(1);
    expect((seen[0] as CustomEvent).detail).toEqual({ text: "FX off" });
  });

  it("is raised by a source that holds no reference to the island, and heard by the island that holds none to the source", () => {
    // Two sources and the island share only the root.
    const root = new EventTarget();
    const heard: string[] = [];
    onLiveActivity(root, ({ text }) => heard.push(text));
    const ring = () => raiseLiveActivity({ text: "Piloo v1.0.0" }, root);
    const fxSwitch = () => raiseLiveActivity({ text: "FX off" }, root);
    ring();
    fxSwitch();
    expect(heard).toEqual(["Piloo v1.0.0", "FX off"]);
  });

  it("ignores an event with no line of text, and trims the one it shows", () => {
    const root = new EventTarget();
    const heard = vi.fn();
    onLiveActivity(root, heard);
    root.dispatchEvent(new CustomEvent(LIVE_ACTIVITY));
    root.dispatchEvent(new CustomEvent(LIVE_ACTIVITY, { detail: null }));
    root.dispatchEvent(new CustomEvent(LIVE_ACTIVITY, { detail: { text: "   " } }));
    root.dispatchEvent(new CustomEvent(LIVE_ACTIVITY, { detail: { text: 7 } }));
    expect(heard).not.toHaveBeenCalled();
    raiseLiveActivity({ text: "  FX on  " }, root);
    expect(heard).toHaveBeenCalledWith({ text: "FX on", icon: false });
  });

  it("stops listening when the island is cleaned up", () => {
    const root = new EventTarget();
    const heard = vi.fn();
    const stop = onLiveActivity(root, heard);
    stop();
    raiseLiveActivity({ text: "FX on" }, root);
    expect(heard).not.toHaveBeenCalled();
  });
});

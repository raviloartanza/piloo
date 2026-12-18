// A live activity (GLOSSARY.md) reaches the island as one DOM event on the root: the ring, the
// card's link, and the FX switch emit it, and the island, which keeps no reference to any of them,
// listens. A source calls `raiseLiveActivity`; the island calls `onLiveActivity`.

/** The event's type. */
export const LIVE_ACTIVITY = "piloo:live-activity";

export type LiveActivity = {
  /** The line the island shows and the status line repeats: `FX on`, `Piloo v1.0.0`. */
  text: string;
  /** Whether the line carries the north-east arrow (a link that opens). */
  icon?: boolean;
};

/** Raises a live activity on `root`, the page's root element unless a test gives another target. */
export function raiseLiveActivity(activity: LiveActivity, root: EventTarget = document.documentElement) {
  root.dispatchEvent(new CustomEvent<LiveActivity>(LIVE_ACTIVITY, { detail: activity }));
}

/** Calls `handle` for each live activity raised on `root`; an event without a line of text is ignored. Returns the cleanup. */
export function onLiveActivity(root: EventTarget, handle: (activity: Required<LiveActivity>) => void) {
  const listener = (event: Event) => {
    const { text, icon } = (event as CustomEvent<Partial<LiveActivity> | null>).detail ?? {};
    if (typeof text === "string" && text.trim()) handle({ text: text.trim(), icon: icon === true });
  };
  root.addEventListener(LIVE_ACTIVITY, listener);
  return () => root.removeEventListener(LIVE_ACTIVITY, listener);
}

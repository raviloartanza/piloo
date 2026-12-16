/** The `localStorage` key of the FX choice. The value is `on` or `off`; anything else is ignored. */
export const FX_KEY = "piloo-fx";

type Root = { setAttribute(name: string, value: string): void };
type Win = {
  readonly localStorage: { getItem(key: string): string | null };
  matchMedia(query: string): { matches: boolean };
};

/**
 * Sets the motion state on the root element: `data-fx` holds the visitor's choice and
 * `data-motion` what the page does, which is `off` under the reduced-motion preference whatever the
 * choice. The stylesheet hides a start state only under `data-motion="on"`, so a page whose script
 * never runs shows every final state.
 *
 * It is stringified into the page (`prePaintScript`) and runs before first paint, so it refers to
 * nothing outside itself.
 */
export function prePaint(root: Root, win: Win, key: string) {
  let choice = "on";
  try {
    if (win.localStorage.getItem(key) === "off") choice = "off";
  } catch {
    // Storage is blocked: the default stands.
  }
  root.setAttribute("data-fx", choice);
  root.setAttribute(
    "data-motion",
    win.matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : choice,
  );
}

export const prePaintScript = `(${prePaint})(document.documentElement,window,${JSON.stringify(FX_KEY)})`;

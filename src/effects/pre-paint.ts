/** The `localStorage` key of the FX choice. The value is `on` or `off`; anything else is ignored. */
export const FX_KEY = "piloo-fx";

type Root = {
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  hasAttribute(name: string): boolean;
};
type Win = {
  readonly localStorage: { getItem(key: string): string | null };
  matchMedia(query: string): { matches: boolean };
  addEventListener(type: "error", listener: (event: { target: unknown }) => void, capture: boolean): void;
};

/**
 * Sets the motion state on the root element: `data-fx` holds the visitor's choice and
 * `data-motion` what the page does, which is `off` under the reduced-motion preference whatever the
 * choice. The stylesheet hides a start state only under `data-motion="on"`, so a page whose script
 * never runs shows every final state.
 *
 * It is also the failsafe of that promise, because it runs before the page's own scripts can fail.
 * An uncaught error, or a script that fails to load, takes `data-motion` off the root, which puts
 * the page back in the state of a page with no script, with every final state showing. The capture
 * phase is needed because a failed load does not bubble. The motion engine marks the root with
 * `data-engine` when it takes over, and from then on it shows the final states itself, unit by
 * unit, and a failed lazy plugin does not hide the FX switch.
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
  win.addEventListener(
    "error",
    (event) => {
      const target = event.target as { tagName?: string } | null;
      if (root.hasAttribute("data-engine")) return;
      if (target === win || target?.tagName === "SCRIPT") root.removeAttribute("data-motion");
    },
    true,
  );
}

export const prePaintScript = `(${prePaint})(document.documentElement,window,${JSON.stringify(FX_KEY)})`;

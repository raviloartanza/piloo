/** The `localStorage` key of the FX choice. The value is `on` or `off`; anything else is ignored. */
export const FX_KEY = "piloo-fx";
/** The `sessionStorage` key of the loader flag. The value is `seen`; anything else is ignored. */
export const LOADER_KEY = "piloo-loader";

type Root = {
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  hasAttribute(name: string): boolean;
};
/** What an `error` listener on the window receives: a failed element, or an uncaught error (`ErrorEvent`). */
export type Failure = { target: unknown; filename?: string };
type Win = {
  readonly localStorage: { getItem(key: string): string | null };
  readonly sessionStorage: { getItem(key: string): string | null };
  readonly location: { readonly origin: string };
  matchMedia(query: string): { matches: boolean };
  addEventListener(type: "error", listener: (event: Failure) => void, capture: boolean): void;
};

/**
 * Whether an `error` event is the failure of the page's own code: a script element whose address is
 * under the page's origin, or an uncaught error thrown by a file under it (an inline script reports
 * the address of the page). A script from another origin changes nothing, whether it fails to load,
 * the Content Security Policy blocks it, or it throws: a CDN may insert one into the page (a
 * beacon, for one), and it is not the page's to answer for. A browser reports an error from
 * another origin without a file.
 *
 * It is stringified into the page with `prePaint`, so it refers to nothing outside itself.
 */
export function ownFailure(event: Failure, origin: string) {
  const own = (address: unknown) => typeof address === "string" && address.indexOf(origin + "/") === 0;
  const target = event.target as { tagName?: string; src?: string } | null;
  if (!target) return false;
  if (target.tagName === "SCRIPT") return own(target.src);
  // The window has no tag: an uncaught error. Any other element that failed is not a script.
  return target.tagName === undefined && own(event.filename);
}

/**
 * Sets the motion state on the root element: `data-fx` holds the visitor's choice and
 * `data-motion` what the page does, which is `off` under the reduced-motion preference whatever the
 * choice. The stylesheet hides a start state only under `data-motion="on"`, so a page whose script
 * never runs shows every final state. With motion on and the loader not yet seen in this tab,
 * `data-loader` is `on`: the loader shows and the page behind it waits, until the motion engine
 * opens the page.
 *
 * It is also the failsafe of that promise, because it runs before the page's own scripts can fail.
 * An uncaught error in the page's own code, or one of the page's own scripts failing to load, takes
 * `data-motion` off the root, which puts the page back in the state of a page with no script, with
 * every final state showing (`ownFailure` says what is the page's own: a script from another
 * origin changes nothing). The capture phase is needed because a failed load does not bubble. The
 * motion engine marks the root with `data-engine` when it takes over, and from then on it shows
 * the final states itself, unit by unit, and a failed lazy plugin does not hide the FX switch.
 *
 * It is stringified into the page (`prePaintScript`) and runs before first paint, so it refers to
 * nothing outside itself: `ownFailure` is handed to it.
 */
export function prePaint(root: Root, win: Win, key: string, own: typeof ownFailure, loaderKey: string) {
  let choice = "on";
  try {
    if (win.localStorage.getItem(key) === "off") choice = "off";
  } catch {
    // Storage is blocked: the default stands.
  }
  const motion = win.matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : choice;
  root.setAttribute("data-fx", choice);
  root.setAttribute("data-motion", motion);
  let seen = false;
  try {
    seen = win.sessionStorage.getItem(loaderKey) === "seen";
  } catch {
    // Storage is blocked: the loader has not been seen.
  }
  if (motion === "on" && !seen) root.setAttribute("data-loader", "on");
  win.addEventListener(
    "error",
    (event) => {
      if (root.hasAttribute("data-engine")) return;
      if (!own(event, win.location.origin)) return;
      root.removeAttribute("data-motion");
      root.removeAttribute("data-loader");
    },
    true,
  );
}

export const prePaintScript = `(${prePaint})(document.documentElement,window,${JSON.stringify(FX_KEY)},${ownFailure},${JSON.stringify(LOADER_KEY)})`;

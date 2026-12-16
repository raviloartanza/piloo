/**
 * How long after the page has loaded the panel asks for its typeface, in ms. The first screen's
 * entrances play in the first second; this is after them, like the motion engine's own wait.
 */
const SETTLE = 2500;
/** What counts as the visitor arriving: the panel is asked for at once. */
const ARRIVAL = ["scroll", "wheel", "touchstart", "keydown", "pointerdown"] as const;

/**
 * The panel is below the fold, and its text would set the page's two JetBrains Mono faces (44 kB)
 * fetching with the first screen, whose largest contentful paint is near its bar. Until the page
 * has loaded and settled the stylesheet sets the panel in the system's monospace face (`data-fonts`
 * absent); this marks the panel ready, and the stylesheet then asks for JetBrains Mono. A visitor
 * who scrolls, touches, presses a key, or focuses inside the panel before then marks it at once.
 * Returns the cleanup.
 */
export function askForFonts(panel: HTMLElement) {
  let wait: number | undefined;
  const ready = () => {
    panel.dataset.fonts = "ready";
    stop();
  };
  const afterLoad = () => {
    wait = window.setTimeout(ready, SETTLE);
  };
  const stop = () => {
    removeEventListener("load", afterLoad);
    ARRIVAL.forEach((name) => removeEventListener(name, ready));
    panel.removeEventListener("focusin", ready);
    clearTimeout(wait);
  };

  if (document.readyState === "complete") afterLoad();
  else addEventListener("load", afterLoad, { once: true });
  ARRIVAL.forEach((name) => addEventListener(name, ready, { passive: true, once: true }));
  panel.addEventListener("focusin", ready, { once: true });
  return stop;
}

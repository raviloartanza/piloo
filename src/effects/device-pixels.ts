// The shared helper that keeps edges on whole device pixels (CLAUDE.md, Code conventions): a 2 px
// frame is 2.5 device pixels at 125% display scaling, and a stroke of that width is blurred at one
// edge. The stylesheet rounds each such length to a whole number of device pixels with CSS
// `round()`, in steps of `--dpx`, which this module keeps on the root element; a length that the
// script itself sets goes through `snap`.

/**
 * A length in CSS pixels, rounded down to a whole number of device pixels and never under one: the
 * way the browser rounds a border, so a stroke drawn by script and the border that takes over from
 * it have the same width.
 */
export const snap = (cssPixels: number, scale = devicePixelRatio) => Math.max(1, Math.floor(cssPixels * scale + 1e-6)) / scale;

/** One device pixel, written as a CSS length: the step the stylesheet rounds to. */
export const deviceStep = (scale: number) => `${+(1 / scale).toFixed(6)}px`;

let watching = false;

/**
 * Sets `--dpx` on the root element to one device pixel, now and each time the display scaling
 * changes (browser zoom, a move to another screen). Safe to call from every module that needs it:
 * the first call starts the watching, for the life of the page.
 */
export function watchDevicePixel() {
  if (watching) return;
  watching = true;
  const apply = () => {
    const scale = devicePixelRatio || 1;
    document.documentElement.style.setProperty("--dpx", deviceStep(scale));
    // This query stops matching when the scaling changes.
    matchMedia(`(resolution: ${scale}dppx)`).addEventListener("change", apply, { once: true });
  };
  apply();
}

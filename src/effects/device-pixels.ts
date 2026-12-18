// The shared helper that puts edges on device pixels (`CLAUDE.md`, Code conventions): at display
// scaling of 125% or 150% a whole CSS pixel is not a whole device pixel, so two neighbours that
// each round their own edge can leave a hairline between them. Every edge comes from one grid line,
// rounded once, and both neighbours use it.

/** A position in CSS pixels, as device pixels on the whole-pixel grid. */
export const snap = (cssPixels: number, dpr: number) => Math.round(cssPixels * dpr);

/** A stroke of `cssPixels` in whole device pixels, at least one. */
export const stroke = (cssPixels: number, dpr: number) => Math.max(1, Math.round(cssPixels * dpr));

/** A position in CSS pixels, moved onto the device-pixel grid and still in CSS pixels. */
export const onGrid = (cssPixels: number, dpr: number) => snap(cssPixels, dpr) / dpr;

/**
 * A length in CSS pixels that is an even number of device pixels, so that a box centred on the page
 * keeps both its edges on pixel boundaries at every display scaling.
 */
export const evenLength = (cssPixels: number, dpr: number) => (2 * Math.round((cssPixels * dpr) / 2)) / dpr;

/**
 * Calls `onChange` when the device pixel ratio changes (a change of display scaling or of browser
 * zoom). A `resolution` media query reports it for the current ratio only, so it is armed again for
 * each new one. Returns the cleanup.
 */
export function watchDevicePixelRatio(onChange: () => void) {
  let query: MediaQueryList | undefined;
  const changed = () => {
    arm();
    onChange();
  };
  const arm = () => {
    query?.removeEventListener("change", changed);
    query = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
    query.addEventListener("change", changed);
  };
  arm();
  return () => query?.removeEventListener("change", changed);
}

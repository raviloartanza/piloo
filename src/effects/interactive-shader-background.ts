import { motionOn, subscribeMotion } from "./motion-engine";

// Interactive Shader Background (TOOLKIT.md) with 1-Bit Dithering, ASCII Effect, and Parallax: the
// living background behind every section (`DESIGN.md`, Effects). The scene is its own chunk and is
// fetched once the page has loaded and its largest paint has settled, so the first screen never waits
// for it; until it arrives the page is plain Black. The scene draws, and this module only wires it
// to the page and to the motion engine, which owns whether motion is on.

/** Milliseconds the page's largest paint must stay unchanged before the scene is fetched. */
const SETTLED = 500;
/** Milliseconds after the load, at most, before the scene is fetched even if no paint has been reported. */
const LATEST = 3000;
/** Milliseconds an idle moment may be waited for before the scene is made anyway. */
const IDLE_TIMEOUT = 1000;

/**
 * Runs `run` after the page has loaded, its largest paint has settled (no new candidate for
 * `SETTLED` ms; the first input ends the paint too), and the browser is idle. Fetching the scene
 * any earlier would put its download and its evaluation in front of the largest paint, which is the
 * heading of the first section, and the mobile Largest Contentful Paint is already near its limit.
 * Returns the cancel.
 */
function afterLargestPaint(run: () => void) {
  // Safari has neither the paint entry nor an idle callback.
  const idle = typeof window.requestIdleCallback === "function";
  const paints = PerformanceObserver.supportedEntryTypes?.includes("largest-contentful-paint");
  const inputs = ["keydown", "pointerdown", "wheel"] as const;
  let observer: PerformanceObserver | undefined;
  let timer: number | undefined;
  let handle: number | undefined;

  const go = () => {
    stopWatching();
    handle = idle ? requestIdleCallback(run, { timeout: IDLE_TIMEOUT }) : window.setTimeout(run, 0);
  };
  const settleIn = (ms: number) => {
    clearTimeout(timer);
    timer = window.setTimeout(go, ms);
  };
  const stopWatching = () => {
    observer?.disconnect();
    clearTimeout(timer);
    removeEventListener("load", watch);
    inputs.forEach((name) => removeEventListener(name, go));
  };
  const watch = () => {
    inputs.forEach((name) => addEventListener(name, go, { once: true, passive: true }));
    settleIn(LATEST);
    if (!paints) return;
    observer = new PerformanceObserver(() => settleIn(SETTLED));
    observer.observe({ type: "largest-contentful-paint", buffered: true });
    settleIn(SETTLED);
  };

  if (document.readyState === "complete") watch();
  else addEventListener("load", watch, { once: true });
  return () => {
    stopWatching();
    if (handle === undefined) return;
    if (idle) cancelIdleCallback(handle);
    else clearTimeout(handle);
  };
}

/** Sets the background up on its fixed canvas. Returns the cleanup. */
export function setupInteractiveShaderBackground(canvas: HTMLCanvasElement) {
  let scene: { setMotion(on: boolean): void; dispose(): void } | undefined;
  let ended = false;

  const stopWaiting = afterLargestPaint(() => {
    void import("@/background/scene")
      .then(({ createScene }) => {
        if (ended) return;
        const style = getComputedStyle(document.documentElement);
        return createScene(canvas, {
          motion: motionOn(),
          fontFamily: style.getPropertyValue("--font-jetbrains"),
          ink: style.getPropertyValue("--color-white"),
          accent: style.getPropertyValue("--color-red"),
        });
      })
      .then((made) => {
        if (!made) return;
        if (ended) made.dispose();
        else {
          scene = made;
          // The visitor may have moved the FX switch while the scene was being made.
          made.setMotion(motionOn());
        }
      })
      // No WebGL, or the chunk did not load: the page keeps its plain Black, and nothing else is hurt.
      .catch(() => undefined);
  });
  const stopListening = subscribeMotion(() => scene?.setMotion(motionOn()));

  return () => {
    ended = true;
    stopWaiting();
    stopListening();
    scene?.dispose();
  };
}

import { createFrameLoop, type FrameHost, type Plan } from "@/background/frame-plan";
import { gsap } from "./motion-engine";

// A frame loop of an effect (`createFrameLoop`, `src/background/frame-plan.ts`) rides the page's
// shared GSAP ticker. GSAP lets the ticker sleep when the only listener left is its own timeline, so
// a loop that is not on the ticker costs the page no frame at all: `wake` puts the loop's callback
// on the ticker, and the loop takes it off itself once its plan rests.

/** The ticker's clock, in milliseconds. */
const tickerNow = () => gsap.ticker.time * 1000;

/** The names of the loops that are on the ticker now. */
const awake = new Set<string>();

/**
 * The root's `data-frame-loops` lists the loops on the ticker, so a reader of the DOM (an end-to-end
 * test) can tell which of them ask for frames: the shared ticker carries other listeners too, so
 * the page's own frame requests cannot be told apart. Written when a loop starts or stops, never
 * in a frame.
 */
function publish(name: string, on: boolean) {
  if (on) awake.add(name);
  else awake.delete(name);
  const root = globalThis.document?.documentElement;
  if (!root) return;
  if (awake.size) root.setAttribute("data-frame-loops", [...awake].join(" "));
  else root.removeAttribute("data-frame-loops");
}

/**
 * A host that puts the loop's frame callback on the ticker from `start` to `stop`. One listener is
 * made here and reused, so a frame creates nothing.
 */
export function tickerHost(name: string): FrameHost {
  let frame: ((time: number) => void) | null = null;
  const listener = (seconds: number) => frame?.(seconds * 1000);
  return {
    start(next) {
      frame = next;
      publish(name, true);
      gsap.ticker.add(listener);
    },
    stop() {
      gsap.ticker.remove(listener);
      frame = null;
      publish(name, false);
    },
  };
}

/**
 * A frame loop named `name` on the page's ticker: it asks for frames only while `plan` says there
 * is something to draw. `name` is unique across the page.
 */
export function createTickerLoop(name: string, plan: () => Plan, draw: (dt: number, run: boolean) => void) {
  return createFrameLoop(tickerHost(name), tickerNow, plan, draw);
}

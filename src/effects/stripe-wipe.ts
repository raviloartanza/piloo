import { gridEdges } from "./device-pixels";
import { gsap, registerSetup } from "./motion-engine";
import { onUnitChange, unitReady } from "./unit-ready";

// Stripe Wipe (TOOLKIT.md): hovering or focusing a row fills it, in 12 thin vertical strips from
// left to right, with the page's White, and the row's text turns dark exactly where a strip has
// passed. Each strip is a fixed window holding a wiper with the fill and a dark copy of the whole
// row, the wiper slid up from below and the copy by the opposite amount, so the dark text never
// moves and is never scaled; nothing but translations runs.

/** The settings of `DESIGN.md` (Effects): 12 strips, 11 ms apart, 0.18 s each. */
export const STRIPS = 12;
export const STRIP_STAGGER = 0.011;
export const STRIP_TIME = 0.18;
const EASE = "power2.out";

/**
 * The strips across a row `width` CSS pixels wide, in CSS pixels: edge to edge on whole device
 * pixels, each running two device pixels under its right neighbour, because the row sits on
 * fractional pixels (layout and scroll), and two touching anti-aliased edges would leave a hairline.
 */
export function stripLayout(width: number, dpr: number) {
  const edges = gridEdges(STRIPS, width, dpr);
  return Array.from({ length: STRIPS }, (_, at) => ({
    left: edges[at] / dpr,
    width: (edges[at + 1] - edges[at] + (at < STRIPS - 1 ? 2 : 0)) / dpr,
  }));
}

type Strip = { progress: { v: number }; wiper: HTMLElement; copy: HTMLElement };

/**
 * Sets up the wipe on one row: the layer of strips is built on first hover or focus, and again
 * when the row's width changes. Returns the cleanup.
 */
export function setupStripeWipe(row: HTMLElement) {
  return registerSetup(({ anim, ctx }) => {
    let hover = false;
    let focus = false;
    let on = false;
    let layer: HTMLElement | undefined;
    let strips: Strip[] = [];
    let builtWidth = 0;

    const render = ({ progress, wiper, copy }: Strip) => {
      wiper.style.transform = `translateY(${progress.v}%)`;
      copy.style.transform = `translateY(${-progress.v}%)`;
    };

    /** A dark, inert copy of the row's content, laid out by the same classes as the row. */
    function copyOfRow(width: number) {
      const copy = document.createElement("span");
      copy.className = `${row.className} wipe-row`;
      copy.style.width = `${width}px`;
      row.childNodes.forEach((node) => {
        if (node instanceof HTMLElement && node.hasAttribute("data-wipe-layer")) return;
        copy.append(node.cloneNode(true));
      });
      return copy;
    }

    function build() {
      const width = row.getBoundingClientRect().width;
      const dpr = window.devicePixelRatio || 1;
      layer = document.createElement("span");
      layer.setAttribute("data-wipe-layer", "");
      layer.setAttribute("aria-hidden", "true");
      layer.inert = true;
      layer.className = "wipe";
      strips = stripLayout(width, dpr).map(({ left, width: stripWidth }) => {
        const frame = document.createElement("span");
        frame.className = "wipe-strip";
        frame.style.left = `${left}px`;
        frame.style.width = `${stripWidth}px`;
        const wiper = document.createElement("span");
        wiper.className = "wipe-wiper";
        const fill = document.createElement("span");
        fill.className = "wipe-fill";
        const copy = document.createElement("span");
        copy.className = "wipe-copy";
        copy.style.left = `${-left}px`;
        copy.style.width = `${width}px`;
        copy.append(copyOfRow(width));
        wiper.append(fill, copy);
        frame.append(wiper);
        layer!.append(frame);
        const strip = { progress: { v: on ? 0 : 100 }, wiper, copy };
        render(strip);
        return strip;
      });
      row.append(layer);
      builtWidth = width;
    }

    function discard() {
      strips.forEach(({ progress }) => gsap.killTweensOf(progress));
      layer?.remove();
      layer = undefined;
      strips = [];
    }

    /** Sends every strip toward full (`want`) or empty, each from where it is now. */
    function go(want: boolean) {
      if (on === want) return;
      on = want;
      if (!layer) {
        if (!want) return;
        build();
        // The copies stand at rest before the row's own change and theirs run together.
        void row.offsetWidth;
      }
      const target = want ? 0 : 100;
      const wipe = layer as HTMLElement;
      wipe.style.visibility = "visible";
      strips.forEach((strip, at) => {
        gsap.killTweensOf(strip.progress);
        const distance = Math.abs(strip.progress.v - target) / 100;
        if (!anim) {
          strip.progress.v = target;
          render(strip);
          return;
        }
        if (distance < 0.001) return;
        ctx.add(() =>
          gsap.to(strip.progress, {
            v: target,
            // A strip turned round mid-way takes the time of what is left of its way.
            duration: STRIP_TIME * (0.45 + 0.55 * distance),
            delay: at * STRIP_STAGGER,
            ease: EASE,
            onUpdate: () => render(strip),
            onComplete: () => {
              if (!on && strips.every(({ progress }) => progress.v >= 99.9)) wipe.style.visibility = "hidden";
            },
          }),
        );
      });
      if (!anim && !want) wipe.style.visibility = "hidden";
    }

    const sync = () => {
      const want = hover || focus;
      // The wipe waits for the row's own entrance to finish.
      if (unitReady(row) || !want) go(want);
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hover = true;
      sync();
    };
    const leave = () => {
      hover = false;
      sync();
    };
    const focusIn = () => {
      focus = row.matches(":focus-visible");
      sync();
    };
    const focusOut = () => {
      focus = false;
      sync();
    };
    row.addEventListener("pointerenter", enter);
    row.addEventListener("pointerleave", leave);
    row.addEventListener("pointercancel", leave);
    row.addEventListener("focusin", focusIn);
    row.addEventListener("focusout", focusOut);
    const stopWatching = onUnitChange(row, sync);
    const resizing = new ResizeObserver(() => {
      if (!layer || Math.abs(row.getBoundingClientRect().width - builtWidth) < 0.5) return;
      const wasOn = on;
      discard();
      if (wasOn) {
        build();
        strips.forEach((strip) => {
          strip.progress.v = 0;
          render(strip);
        });
        layer!.style.visibility = "visible";
      }
    });
    resizing.observe(row);

    return () => {
      row.removeEventListener("pointerenter", enter);
      row.removeEventListener("pointerleave", leave);
      row.removeEventListener("pointercancel", leave);
      row.removeEventListener("focusin", focusIn);
      row.removeEventListener("focusout", focusOut);
      stopWatching();
      resizing.disconnect();
      discard();
    };
  });
}

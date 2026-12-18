import { gsap, motionOn, subscribeMotion } from "./motion-engine";

// Pixel Transition, button form (TOOLKIT.md): hovering or focusing a button fills it with small
// square cells from its bottom-left corner to its top-right, and leaving clears them in the same
// order. One canvas 2D per button, made on first use, drawn on whole device pixels. The rift form,
// which opens the page from the loader, is a later ticket's. This module loads only under a fine
// hovering pointer (`docs/ARCHITECTURE.md`, Loading order).

/** As in `DESIGN.md` (Effects): about 7 px cells; the fill takes 0.33 s from the first cell's start to the last one's end; one cell takes 0.15 s. */
export const CELL = 7;
export const TOTAL = 0.33;
export const DURATION = 0.15;
const EASE = "power2.out";
/** A cell grows from this share of its size to its full size while it fades in. */
const GROW_FROM = 0.6;

/** How many cells a button of `width` × `height` CSS pixels holds. */
export function gridFor(width: number, height: number) {
  return { cols: Math.max(1, Math.round(width / CELL)), rows: Math.max(1, Math.round(height / CELL)) };
}

/** The diagonal of a cell: 0 for the bottom-left cell, counting up to the top-right one. */
export const diagonalOf = (col: number, row: number, rows: number) => col + (rows - 1 - row);

/** Seconds between the starts of two neighbouring diagonals, so the last one ends at `TOTAL`. */
export const staggerFor = (diagonals: number) => (diagonals > 1 ? Math.max(0, TOTAL - DURATION) / (diagonals - 1) : 0);

/**
 * The grid lines of `cells` cells over `length` CSS pixels, in whole device pixels. Each line is
 * rounded once and both cells that meet there use it, so no hairline shows between them.
 */
export const edges = (cells: number, length: number, dpr: number) =>
  Array.from({ length: cells + 1 }, (_, i) => Math.round(((i * length) / cells) * dpr));

/** A cell at `progress` (0 to 1) as a rectangle in device pixels, grown about its centre. */
export function cellRect(xs: number[], ys: number[], col: number, row: number, progress: number) {
  const x0 = xs[col];
  const x1 = xs[col + 1];
  const y0 = ys[row];
  const y1 = ys[row + 1];
  if (progress >= 0.999) return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  const scale = GROW_FROM + (1 - GROW_FROM) * progress;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const halfW = ((x1 - x0) * scale) / 2;
  const halfH = ((y1 - y0) * scale) / 2;
  const left = Math.round(cx - halfW);
  const top = Math.round(cy - halfH);
  return { x: left, y: top, width: Math.max(1, Math.round(cx + halfW) - left), height: Math.max(1, Math.round(cy + halfH) - top) };
}

type Fill = {
  /** Orange cells under a Black label on a filled button; White cells with a Black copy of the label on an outlined one. */
  outlined: boolean;
};

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/**
 * Gives `button` its pixel fill. The label is `.btn-in`. The button carries `data-fill-ready` while
 * the fill is in charge of its hover, which switches off the plain fill of the stylesheet.
 * Returns the cleanup.
 */
export function setupPixelFill(button: HTMLElement, { outlined }: Fill) {
  const label = button.querySelector<HTMLElement>(".btn-in");
  let canvas: HTMLCanvasElement | undefined;
  let context: CanvasRenderingContext2D | undefined;
  let diagonals: { value: number }[] = [];
  let cols = 1;
  let rows = 1;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let gap = 0;
  let fillStyle = "";
  let copy: { text: string; font: string; spacing: string; x: number; y: number; color: string } | null = null;
  let hover = false;
  let focus = false;
  let on = false;
  let built = false;
  let dirty = false;
  let observer: ResizeObserver | undefined;

  /** Where the label's text sits in the canvas, from its own box, font, and letter-spacing, so a dark copy lands on the real glyphs. */
  function measureLabel() {
    if (!label || !context) return null;
    const style = getComputedStyle(label);
    const range = document.createRange();
    range.selectNodeContents(label);
    const text = range.getBoundingClientRect();
    const box = label.getBoundingClientRect();
    if (!text.width) return null;
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if ("letterSpacing" in context) context.letterSpacing = style.letterSpacing;
    const ascent = context.measureText("M").fontBoundingBoxAscent;
    const content = label.textContent ?? "";
    return {
      text: style.textTransform === "uppercase" ? content.toUpperCase() : content,
      font: context.font,
      spacing: style.letterSpacing,
      x: label.offsetLeft + button.clientLeft + (text.left - box.left),
      y: label.offsetTop + button.clientTop + (text.top - box.top) + ascent,
      color: token("--color-black"),
    };
  }

  function build() {
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "px";
      canvas.setAttribute("aria-hidden", "true");
      button.prepend(canvas);
      context = canvas.getContext("2d")!;
    }
    // The border box in layout pixels: neither the drift nor the hover's lift moves or scales it.
    width = button.offsetWidth;
    height = button.offsetHeight;
    dpr = devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ({ cols, rows } = gridFor(width, height));
    const count = cols + rows - 1;
    const previous = diagonals;
    diagonals = Array.from({ length: count }, () => ({ value: previous.length ? (on ? 1 : 0) : 0 }));
    gap = staggerFor(count);
    fillStyle = token(outlined ? "--color-white" : "--color-orange");
    copy = outlined ? measureLabel() : null;
    built = true;
    dirty = true;
    if (!observer) {
      observer = new ResizeObserver(() => {
        if (built && (button.offsetWidth !== width || button.offsetHeight !== height)) {
          diagonals.forEach((diagonal) => gsap.killTweensOf(diagonal));
          build();
        }
      });
      observer.observe(button);
    }
  }

  function draw() {
    if (!canvas || !context) return;
    const g = context;
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = fillStyle;
    const xs = edges(cols, width, dpr);
    const ys = edges(rows, height, dpr);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const progress = diagonals[diagonalOf(col, row, rows)].value;
        if (progress < 0.004) continue;
        const cell = cellRect(xs, ys, col, row, progress);
        g.globalAlpha = progress >= 0.999 ? 1 : progress;
        g.fillRect(cell.x, cell.y, cell.width, cell.height);
      }
    }
    g.globalAlpha = 1;
    if (copy) {
      // The outlined button's label is light: a dark copy of it, drawn only where a cell is, turns it dark as the cells cover it.
      g.save();
      g.globalCompositeOperation = "source-atop";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.font = copy.font;
      if ("letterSpacing" in g) g.letterSpacing = copy.spacing;
      g.textBaseline = "alphabetic";
      g.textAlign = "left";
      g.fillStyle = copy.color;
      g.fillText(copy.text, copy.x, copy.y);
      g.restore();
    }
  }

  const frame = () => {
    if (!dirty) return;
    dirty = false;
    draw();
  };

  /** Sends every diagonal toward full or empty, each from where it is now, after the one before it. */
  function go(next: boolean) {
    if (on === next) return;
    on = next;
    if (!built) {
      if (!next) return;
      build();
    }
    const to = next ? 1 : 0;
    const still = !motionOn();
    diagonals.forEach((diagonal, i) => {
      gsap.killTweensOf(diagonal);
      if (still) {
        diagonal.value = to;
        return;
      }
      const distance = Math.abs(diagonal.value - to);
      if (distance < 0.001) {
        diagonal.value = to;
        return;
      }
      gsap.to(diagonal, {
        value: to,
        duration: DURATION * (0.5 + 0.5 * distance),
        delay: i * gap,
        ease: EASE,
        onUpdate: () => void (dirty = true),
      });
    });
    dirty = true;
  }

  // The button's own entrance is still building its frame and fill: the pixel fill waits for it.
  const ready = () => {
    if (!motionOn()) return true;
    const unit = button.closest<HTMLElement>("[data-unit]");
    return !unit || unit.dataset.entrance === "done";
  };
  const sync = () => {
    if (ready() || (!hover && !focus)) go(hover || focus);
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
    try {
      focus = button.matches(":focus-visible");
    } catch {
      focus = false;
    }
    sync();
    // A focus inside a unit that is still playing shows its final state right after this handler: the fill starts then.
    setTimeout(sync);
  };
  const focusOut = () => {
    focus = false;
    sync();
  };

  button.addEventListener("pointerenter", enter);
  button.addEventListener("pointerleave", leave);
  button.addEventListener("pointercancel", leave);
  button.addEventListener("focusin", focusIn);
  button.addEventListener("focusout", focusOut);
  gsap.ticker.add(frame);
  // Motion switched off in the middle of a fill settles it at once.
  const unsubscribe = subscribeMotion(() => {
    if (motionOn() || !built) return;
    diagonals.forEach((diagonal) => {
      gsap.killTweensOf(diagonal);
      diagonal.value = on ? 1 : 0;
    });
    dirty = true;
  });
  button.setAttribute("data-fill-ready", "");

  return () => {
    unsubscribe();
    gsap.ticker.remove(frame);
    observer?.disconnect();
    diagonals.forEach((diagonal) => gsap.killTweensOf(diagonal));
    button.removeEventListener("pointerenter", enter);
    button.removeEventListener("pointerleave", leave);
    button.removeEventListener("pointercancel", leave);
    button.removeEventListener("focusin", focusIn);
    button.removeEventListener("focusout", focusOut);
    button.removeAttribute("data-fill-ready");
    canvas?.remove();
  };
}

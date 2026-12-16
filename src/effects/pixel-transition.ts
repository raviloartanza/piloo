import { gridEdges } from "./device-pixels";
import { ICONS, type PixelIconName } from "./pixel-icons";
import { gsap, registerSetup } from "./motion-engine";
import { onUnitChange, unitReady } from "./unit-ready";

// Pixel Transition (TOOLKIT.md), button form: hovering or focusing a button fills it with small
// square cells from the bottom-left corner, and leaving clears them in the same order. The rift
// form that opens the page after the loader is another part of the effect and lives with the
// loader.

/** The settings of `DESIGN.md` (Effects): cells of about 7 px, the whole fill in 0.33 s, a cell in 0.15 s. */
export const CELL = 7;
export const TOTAL = 0.33;
export const CELL_TIME = 0.15;
const EASE = "power2.out";
/** A cell grows from this share of its size while it fades in. */
const FIRST_SCALE = 0.6;

/** How a button of this size divides into cells, and how late each diagonal of cells starts. */
export function fillPlan(width: number, height: number) {
  const cols = Math.max(1, Math.round(width / CELL));
  const rows = Math.max(1, Math.round(height / CELL));
  const diagonals = cols + rows - 1;
  return { cols, rows, diagonals, stagger: diagonals > 1 ? (TOTAL - CELL_TIME) / (diagonals - 1) : 0 };
}

/** The diagonal a cell is on: 0 for the bottom-left cell, the last for the top-right one. */
export const diagonalOf = (col: number, row: number, rows: number) => col + (rows - 1 - row);

type Edges = { xs: number[]; ys: number[] };

/**
 * Where a cell is drawn, in device pixels, when its diagonal is `progress` (0 to 1) of the way in:
 * its whole place once it is in, and before that a smaller square about its centre.
 */
export function cellBox({ xs, ys }: Edges, col: number, row: number, progress: number): [number, number, number, number] {
  const [x0, x1, y0, y1] = [xs[col], xs[col + 1], ys[row], ys[row + 1]];
  if (progress >= 0.999) return [x0, y0, x1 - x0, y1 - y0];
  const scale = FIRST_SCALE + (1 - FIRST_SCALE) * progress;
  const [cx, cy, halfW, halfH] = [(x0 + x1) / 2, (y0 + y1) / 2, ((x1 - x0) * scale) / 2, ((y1 - y0) * scale) / 2];
  const [left, right, top, bottom] = [Math.round(cx - halfW), Math.round(cx + halfW), Math.round(cy - halfH), Math.round(cy + halfH)];
  return [left, top, Math.max(1, right - left), Math.max(1, bottom - top)];
}

/** A part of the label the dark copy has to draw again: its text, or an icon, placed inside the label. */
type Ink =
  | { kind: "text"; text: string; font: string; spacing: string; dx: number; dy: number }
  | { kind: "icon"; name: PixelIconName; dx: number; dy: number; width: number; height: number };

type Built = {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  dpr: number;
  width: number;
  height: number;
  plan: ReturnType<typeof fillPlan>;
  edges: Edges;
  /** One tween per diagonal of cells: `v` is how far in it is. */
  diagonals: { v: number }[];
  fill: string;
  /** Set on the outlined button, whose light label turns dark under the cells. */
  ink?: { items: Ink[]; colour: string };
};

/**
 * Sets up the fill on a `.btn`: a canvas over its border box, built on first hover, with cells in
 * the colour of its `--btn-pixel`. On a button with a filled face the cells sit under the label;
 * on the outlined button they sit over its light label, and the canvas draws a dark copy of the
 * label with `source-atop`, so it turns dark cell by cell. Returns the cleanup.
 */
export function setupPixelFill(button: HTMLElement) {
  return registerSetup(({ anim, ctx }) => {
    const inner = button.querySelector<HTMLElement>("[data-btn-in]");
    let hover = false;
    let focus = false;
    let on = false;
    let built: Built | undefined;
    let dirty = false;
    let labelAt = "";

    function measureInk(context: CanvasRenderingContext2D): Built["ink"] {
      if (!inner) return undefined;
      const style = getComputedStyle(inner);
      const rest = inner.getBoundingClientRect();
      const items: Ink[] = [];
      // The text, placed from the box the browser gives it, in its own font and spacing.
      const range = document.createRange();
      const label = inner.querySelector("[data-btn-label]");
      if (label) {
        range.selectNodeContents(label);
        const box = range.getBoundingClientRect();
        const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        context.font = font;
        const ascent = context.measureText("M").fontBoundingBoxAscent;
        const text = style.textTransform === "uppercase" ? label.textContent!.toUpperCase() : label.textContent!;
        items.push({ kind: "text", text, font, spacing: style.letterSpacing, dx: box.left - rest.left, dy: box.top - rest.top + ascent });
      }
      inner.querySelectorAll<SVGElement>("[data-icon]").forEach((icon) => {
        const box = icon.getBoundingClientRect();
        items.push({
          kind: "icon",
          name: icon.dataset.icon as PixelIconName,
          dx: box.left - rest.left,
          dy: box.top - rest.top,
          width: box.width,
          height: box.height,
        });
      });
      return { items, colour: getComputedStyle(button).getPropertyValue("--btn-on-pixel").trim() };
    }

    function drawInk({ context, ink, dpr }: Built) {
      if (!ink || !inner) return;
      const origin = button.getBoundingClientRect();
      const box = inner.getBoundingClientRect();
      const [ox, oy] = [box.left - origin.left, box.top - origin.top];
      labelAt = `${ox}/${oy}`;
      context.save();
      context.globalCompositeOperation = "source-atop";
      context.fillStyle = ink.colour;
      for (const item of ink.items) {
        if (item.kind === "text") {
          context.setTransform(dpr, 0, 0, dpr, 0, 0);
          context.font = item.font;
          if ("letterSpacing" in context) context.letterSpacing = item.spacing;
          context.textBaseline = "alphabetic";
          context.fillText(item.text, ox + item.dx, oy + item.dy);
        } else {
          // The icon's own rectangles, cut on whole device pixels like its real copy.
          context.setTransform(1, 0, 0, 1, 0, 0);
          const { cols, rows, rects } = ICONS[item.name];
          const [x0, y0] = [Math.round((ox + item.dx) * dpr), Math.round((oy + item.dy) * dpr)];
          const [xs, ys] = [gridEdges(cols, item.width, dpr), gridEdges(rows, item.height, dpr)];
          for (const [x, y, w, h] of rects) context.fillRect(x0 + xs[x], y0 + ys[y], xs[x + w] - xs[x], ys[y + h] - ys[y]);
        }
      }
      context.restore();
    }

    function draw() {
      if (!built) return;
      const { context, canvas, plan, edges, diagonals, fill } = built;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = fill;
      for (let row = 0; row < plan.rows; row++) {
        for (let col = 0; col < plan.cols; col++) {
          const progress = diagonals[diagonalOf(col, row, plan.rows)].v;
          if (progress < 0.004) continue;
          context.globalAlpha = progress >= 0.999 ? 1 : progress;
          context.fillRect(...cellBox(edges, col, row, progress));
        }
      }
      context.globalAlpha = 1;
      drawInk(built);
      dirty = false;
    }

    function build() {
      const previous = built;
      const canvas = previous?.canvas ?? document.createElement("canvas");
      if (!previous) {
        canvas.className = "btn-pixels";
        canvas.setAttribute("aria-hidden", "true");
        button.prepend(canvas);
      }
      const box = button.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      // Drawn one to one: a canvas stretched by a fraction of a device pixel blurs its cell edges.
      canvas.style.width = `${canvas.width / dpr}px`;
      canvas.style.height = `${canvas.height / dpr}px`;
      const plan = fillPlan(box.width, box.height);
      const context = canvas.getContext("2d")!;
      const style = getComputedStyle(button);
      built = {
        canvas,
        context,
        dpr,
        width: box.width,
        height: box.height,
        plan,
        edges: { xs: gridEdges(plan.cols, box.width, dpr), ys: gridEdges(plan.rows, box.height, dpr) },
        diagonals: Array.from({ length: plan.diagonals }, () => ({ v: on ? 1 : 0 })),
        fill: style.getPropertyValue("--btn-pixel").trim(),
        ink: button.classList.contains("btn-outlined") ? measureInk(context) : undefined,
      };
      dirty = true;
    }

    /** Sends every diagonal toward full (`want`) or empty, each starting after the one before it. */
    function go(want: boolean) {
      if (on === want) return;
      on = want;
      // The page was zoomed since the canvas was drawn: its cells are cut again for the new scale.
      if (built && built.dpr !== (window.devicePixelRatio || 1)) {
        built.diagonals.forEach((d) => gsap.killTweensOf(d));
        build();
      }
      if (!built) {
        if (!want) return;
        build();
      }
      const target = want ? 1 : 0;
      built!.diagonals.forEach((diagonal, at) => {
        gsap.killTweensOf(diagonal);
        const distance = Math.abs(diagonal.v - target);
        if (!anim || distance < 0.001) {
          diagonal.v = target;
          return;
        }
        ctx.add(() =>
          gsap.to(diagonal, {
            v: target,
            duration: CELL_TIME * (0.5 + 0.5 * distance),
            delay: at * built!.plan.stagger,
            ease: EASE,
            onUpdate: () => void (dirty = true),
          }),
        );
      });
      dirty = true;
    }

    const sync = () => {
      const want = hover || focus;
      // The fill waits for the button's own entrance to finish.
      if (unitReady(button) || !want) go(want);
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
      focus = button.matches(":focus-visible");
      sync();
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
    const stopWatching = onUnitChange(button, sync);

    // The canvas is painted once per frame while anything moved, and once at once when motion is off.
    const tick = () => {
      if (!built) return;
      // The label drifts under the Magnetic Button, and its dark copy has to follow it.
      if (built.ink && inner && (hover || focus || dirty)) {
        const origin = button.getBoundingClientRect();
        const box = inner.getBoundingClientRect();
        if (`${box.left - origin.left}/${box.top - origin.top}` !== labelAt) dirty = true;
      }
      if (dirty) draw();
    };
    gsap.ticker.add(tick);
    const resizing = new ResizeObserver(() => {
      if (!built) return;
      const box = button.getBoundingClientRect();
      if (Math.abs(box.width - built.width) < 0.5 && Math.abs(box.height - built.height) < 0.5) return;
      built.diagonals.forEach((d) => gsap.killTweensOf(d));
      build();
    });
    resizing.observe(button);

    return () => {
      button.removeEventListener("pointerenter", enter);
      button.removeEventListener("pointerleave", leave);
      button.removeEventListener("pointercancel", leave);
      button.removeEventListener("focusin", focusIn);
      button.removeEventListener("focusout", focusOut);
      stopWatching();
      resizing.disconnect();
      gsap.ticker.remove(tick);
      built?.diagonals.forEach((d) => gsap.killTweensOf(d));
      built?.canvas.remove();
    };
  });
}

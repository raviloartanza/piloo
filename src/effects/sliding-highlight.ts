import { onGrid, snap, watchDevicePixelRatio } from "./device-pixels";
import { gsap, motionOn, registerSetup } from "./motion-engine";
import { isScrambling } from "./text-scramble";

// Sliding Highlight (DESIGN.md, Effects) on the island's navigation: one solid Red block sits behind the
// item of the section in view, moved by `translateX()` and `scaleX()` only. The block is laid out
// from the rendered boxes of the number and the label of each item, never from guessed font
// metrics, and measured again whenever something it depends on changes. The navigation's own text
// is always painted in its own colours; the dark text on the block comes from a second,
// `aria-hidden`, inert copy of the navigation in a layer over it, filled with the accent and
// clipped to exactly the block's rectangle, so it can only add dark text where the block is.

/** Pixels, from `DESIGN.md` (Effects): room each side of an item's text, and the block's height. */
export const PAD_X = 10;
export const BLOCK_HEIGHT = 23;
/** The block is this many CSS pixels wide before scaling, so its scale is a plain ratio. */
const BASE_WIDTH = 1000;

/** Seconds and eases, as in `DESIGN.md` (Effects). */
export const GROW = 0.45;
export const GROW_EASE = "expo.out";
export const SLIDE_LEAD = 0.32;
export const SLIDE_LEAD_EASE = "expo.out";
export const SLIDE_TRAIL = 0.36;
export const SLIDE_TRAIL_EASE = "power3.out";
export const TRAIL_DELAY = 0.09;
export const RETRACT = 0.4;
export const RETRACT_EASE = "power3.inOut";

/**
 * The block's left and right edges for an item whose text spans `left` to `right`, in CSS pixels
 * of the same space. Both edges land on whole device pixels: of the nearby widths, the one whose
 * centre falls nearest to the text's centre wins, so the room is equal on both sides.
 */
export function blockEdges(left: number, right: number, dpr: number, padX = PAD_X): [number, number] {
  const centre = (left + right) / 2;
  const wanted = (right - left + 2 * padX) * dpr;
  const nearest = snap(right - left + 2 * padX, dpr);
  let width = 0;
  let start = 0;
  let best = Infinity;
  for (let candidate = nearest - 2; candidate <= nearest + 2; candidate++) {
    // The candidate is a width in device pixels: its left edge, centred on the text, on the grid.
    const at = snap(centre - candidate / (2 * dpr), dpr);
    const score = Math.abs(2 * centre * dpr - 2 * at - candidate) + 0.12 * Math.abs(candidate - wanted);
    if (score < best) {
      best = score;
      width = candidate;
      start = at;
    }
  }
  return [start / dpr, (start + width) / dpr];
}

/**
 * The block's top and height, in the space of `baseline` (where the capitals stand), centred on
 * the capitals, on whole device pixels.
 */
export function blockRows(baseline: number, capHeight: number, dpr: number, height = BLOCK_HEIGHT) {
  const rows = snap(height, dpr);
  const top = snap(onGrid(baseline, dpr) - capHeight / 2 - rows / (2 * dpr), dpr);
  return { top: top / dpr, height: rows / dpr };
}

export type SlidingHighlight = {
  /** The link of the section in view, or `null` at the home position (the block retracts). */
  set(link: HTMLElement | null): void;
  /** Lays the block out again from the boxes as they are now: after the island holds still. */
  sync(): void;
  cleanup(): void;
};

/**
 * Sets up the highlight on the navigation inside `stage`, the box that keeps its own size and place
 * while the island grows round it. Each link holds a number (`[data-nav-number]`) and a label
 * (`[data-nav-label]`).
 */
export function setupSlidingHighlight(stage: HTMLElement): SlidingHighlight {
  const nav = stage.querySelector<HTMLElement>("nav")!;
  const links = [...nav.querySelectorAll<HTMLElement>("a")];
  const partsOf = (link: HTMLElement) => [
    link.querySelector<HTMLElement>("[data-nav-number]")!,
    link.querySelector<HTMLElement>("[data-nav-label]")!,
  ];
  const parts = links.flatMap(partsOf);

  const block = document.createElement("i");
  block.className = "highlight";
  block.setAttribute("aria-hidden", "true");
  block.style.width = `${BASE_WIDTH}px`;
  stage.prepend(block);

  // The dark copy: the same navigation, aria-hidden and inert, over the block's rectangle.
  const layer = document.createElement("div");
  layer.className = "highlight-copy";
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;
  const copy = nav.cloneNode(true) as HTMLElement;
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
  const copyLinks = [...copy.querySelectorAll<HTMLElement>("a")];
  copyLinks.forEach((link) => {
    link.removeAttribute("href");
    link.removeAttribute("aria-current");
    link.removeAttribute("data-cursor");
    link.tabIndex = -1;
  });
  const copyParts = copyLinks.flatMap(partsOf);
  layer.append(copy);
  stage.append(layer);

  // The copy follows what the real text shows (Text Scramble changes a label letter by letter) and
  // which link has the keyboard focus (its ring is drawn again in the layer, above the block). It
  // takes the part's nodes, copied, never markup written as a string.
  const mirror = () =>
    parts.forEach((part, at) => {
      if (copyParts[at].textContent !== part.textContent) {
        copyParts[at].replaceChildren(...Array.from(part.childNodes, (node) => node.cloneNode(true)));
      }
    });
  mirror();
  const mutations = new MutationObserver(mirror);
  parts.forEach((part) => mutations.observe(part, { childList: true, characterData: true, subtree: true }));
  const mirrorFocus = () => links.forEach((link, at) => copyLinks[at].classList.toggle("focus", link.matches(":focus-visible")));
  const mirrorFocusLater = () => requestAnimationFrame(mirrorFocus);
  nav.addEventListener("focusin", mirrorFocus);
  nav.addEventListener("focusout", mirrorFocusLater);

  // A zero-size box on the baseline of each number: its top is the text's own baseline, as laid out.
  const probes = new Map<HTMLElement, HTMLElement>();
  links.forEach((link) => {
    const probe = document.createElement("i");
    probe.className = "baseline";
    probe.setAttribute("aria-hidden", "true");
    partsOf(link)[0].append(probe);
    probes.set(link, probe);
  });

  const dpr = () => window.devicePixelRatio || 1;
  // An offscreen canvas, so no canvas of the page's own holds a font that is only a measure.
  const metrics: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D =
    typeof OffscreenCanvas === "undefined"
      ? document.createElement("canvas").getContext("2d")!
      : new OffscreenCanvas(1, 1).getContext("2d")!;
  /** The cap height of a label in its own font, from the browser's text metrics. */
  const capHeight = (element: HTMLElement) => {
    const style = getComputedStyle(element);
    metrics.font = `${style.fontStyle} ${style.fontWeight} ${parseFloat(style.fontSize) * 8}px ${style.fontFamily}`;
    if ("letterSpacing" in metrics) metrics.letterSpacing = "0px";
    return metrics.measureText("H").actualBoundingBoxAscent / 8;
  };

  /** A label's width as last measured at rest: a label that is scrambling keeps it. */
  const resting = new Map<HTMLElement, number>();
  const scrambling = () => links.some((link) => isScrambling(partsOf(link)[1]));

  /** An item's real boxes in viewport coordinates: the number's left edge and the label's right edge. */
  function boxes(link: HTMLElement) {
    const [number, label] = partsOf(link);
    const numberBox = number.getBoundingClientRect();
    const labelBox = label.getBoundingClientRect();
    const spacing = parseFloat(getComputedStyle(label).letterSpacing) || 0;
    if (!isScrambling(label) || !resting.has(label)) resting.set(label, labelBox.width);
    // The label's box carries the letter-spacing that follows its last character: take it off.
    return { left: numberBox.left, right: labelBox.left + resting.get(label)! - spacing, cap: capHeight(number) };
  }

  let top = 0;
  let height = 0;
  /** The block's edges for a link, in the stage's coordinates; and the rows every item shares. */
  function place(link: HTMLElement) {
    const navBox = nav.getBoundingClientRect();
    const stageBox = stage.getBoundingClientRect();
    const { left, right, cap } = boxes(link);
    // The baseline relative to the link's own top, so an entrance's translateY does not matter.
    const base = probes.get(link)!.getBoundingClientRect().top - link.getBoundingClientRect().top;
    const [from, to] = blockEdges(left, right, dpr());
    const rows = blockRows(navBox.top + link.offsetTop + base, cap, dpr());
    height = rows.height;
    top = rows.top - stageBox.top;
    return [from - stageBox.left, to - stageBox.left] as const;
  }

  // The navigation is centred with a translate of -50%, which can leave the text's baseline on a
  // fraction of a pixel that the browser rounds its own way: it is moved by the fraction.
  const snapNav = () => {
    nav.style.setProperty("--ny", "0px");
    const box = nav.getBoundingClientRect();
    const first = links[0];
    const base = box.top + first.offsetTop + (probes.get(first)!.getBoundingClientRect().top - first.getBoundingClientRect().top);
    const shift = `${(onGrid(base, dpr()) - base).toFixed(3)}px`;
    nav.style.setProperty("--ny", shift);
    copy.style.setProperty("--ny", shift);
  };
  const lay = (link: HTMLElement) => {
    snapNav();
    const edges = place(link);
    block.style.top = `${top}px`;
    block.style.height = `${height}px`;
    return edges;
  };

  // The two edges are plain numbers; the engine tweens them and the block's transform and the
  // layer's clip are written on each update.
  const edges = { left: 0, right: 0 };
  const render = () => {
    const width = edges.right - edges.left;
    const shown = width > 0.4;
    const visibility = shown ? "visible" : "hidden";
    if (block.style.visibility !== visibility) {
      block.style.visibility = visibility;
      layer.style.visibility = visibility;
    }
    block.style.transform = `translateX(${edges.left}px) scaleX(${Math.max(0, width) / BASE_WIDTH})`;
    if (shown) {
      layer.style.clipPath = `inset(${top}px calc(100% - ${edges.right}px) calc(100% - ${top + height}px) ${edges.left}px)`;
    }
  };

  let context: gsap.Context | undefined;
  const animating = () => !!context && motionOn();
  const track = (build: () => void) => context!.add(build);
  const tweenEdge = (edge: "left" | "right", to: number, duration: number, ease: string, delay = 0) =>
    gsap.to(edges, { [edge]: to, duration, delay, ease, onUpdate: render });
  const done = () => {
    block.classList.remove("running");
    render();
  };

  let active: HTMLElement | null = null;

  function moveTo(left: number, right: number, grow: boolean) {
    gsap.killTweensOf(edges);
    if (!animating() || (edges.left === left && edges.right === right)) {
      edges.left = left;
      edges.right = right;
      block.classList.remove("running");
      render();
      return;
    }
    block.classList.add("running");
    track(() => {
      if (grow) {
        // The first appearance grows from the item's left edge.
        edges.left = left;
        edges.right = left;
        render();
        tweenEdge("right", right, GROW, GROW_EASE).eventCallback("onComplete", done);
      } else if (right >= edges.right || left >= edges.left) {
        // Moving right: the right edge leads.
        tweenEdge("right", right, SLIDE_LEAD, SLIDE_LEAD_EASE);
        tweenEdge("left", left, SLIDE_TRAIL, SLIDE_TRAIL_EASE, TRAIL_DELAY).eventCallback("onComplete", done);
      } else {
        tweenEdge("left", left, SLIDE_LEAD, SLIDE_LEAD_EASE);
        tweenEdge("right", right, SLIDE_TRAIL, SLIDE_TRAIL_EASE, TRAIL_DELAY).eventCallback("onComplete", done);
      }
    });
  }

  function set(link: HTMLElement | null) {
    if (link === active) return;
    const previous = active;
    active = link;
    links.forEach((item) => {
      if (item === active) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });
    if (!active) {
      // The home position: the block retracts to the left, its right edge sweeping back.
      gsap.killTweensOf(edges);
      if (!animating()) {
        edges.right = edges.left;
        render();
        return;
      }
      block.classList.add("running");
      track(() => void tweenEdge("right", edges.left, RETRACT, RETRACT_EASE).eventCallback("onComplete", done));
      return;
    }
    const [left, right] = lay(active);
    moveTo(left, right, !previous || edges.right - edges.left < 0.4);
  }

  // Measured again: the signature is what the geometry depends on, so an observation that changes
  // nothing does nothing.
  const signature = () =>
    `${links.map((link) => partsOf(link).map((part) => part.getBoundingClientRect().width.toFixed(2)).join(",")).join("|")}@${dpr()}x${innerWidth}`;
  let lastSignature = "";
  function sync() {
    gsap.killTweensOf(edges);
    block.classList.remove("running");
    resting.clear();
    lastSignature = signature();
    if (active) {
      const [left, right] = lay(active);
      edges.left = left;
      edges.right = right;
    } else {
      lay(links[0]);
      edges.right = edges.left;
    }
    render();
  }
  const syncAtRest = () => {
    if (!scrambling()) sync();
  };

  addEventListener("resize", syncAtRest);
  void document.fonts.ready.then(syncAtRest);
  document.fonts.addEventListener("loadingdone", syncAtRest);
  let frame = 0;
  const resizes = new ResizeObserver(() => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!scrambling() && signature() !== lastSignature) sync();
    });
  });
  [nav, stage, ...links, ...parts].forEach((element) => resizes.observe(element));
  const stopWatchingDpr = watchDevicePixelRatio(syncAtRest);

  // The block belongs to the engine's matchMedia context, so a change of the FX switch or of the
  // preference reverts its tweens; it is laid out whole again each time.
  const stopSetup = registerSetup(({ ctx }) => {
    context = ctx;
    sync();
    return () => {
      context = undefined;
    };
  });

  return {
    set,
    sync,
    cleanup() {
      stopSetup();
      stopWatchingDpr();
      removeEventListener("resize", syncAtRest);
      document.fonts.removeEventListener("loadingdone", syncAtRest);
      cancelAnimationFrame(frame);
      resizes.disconnect();
      mutations.disconnect();
      nav.removeEventListener("focusin", mirrorFocus);
      nav.removeEventListener("focusout", mirrorFocusLater);
      gsap.killTweensOf(edges);
      block.remove();
      layer.remove();
      probes.forEach((probe) => probe.remove());
      nav.style.removeProperty("--ny");
      links.forEach((link) => link.removeAttribute("aria-current"));
    },
  };
}

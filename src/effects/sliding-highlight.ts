import { activeIndex, baselineShift, blockBox, blockEdges, layoutUnit, type Edges } from "./highlight-geometry";
import { gsap, registerSetup } from "./motion-engine";

// Sliding Highlight (TOOLKIT.md) on the header's navigation: one Red block over the item of the
// section in view. It grows from the item's left edge, slides to the next item (its leading edge
// first), and retracts to the left when the hero is back in view. The block moves by `transform`
// alone. The navigation's text stays plain text; a Black copy of it lies over the block and is
// clipped to the block's edges, so the text inside the block is Black and the rest is untouched.

/** Seconds, as in `DESIGN.md` (Effects, Sliding Highlight). */
export const GROW = 0.45;
export const SLIDE_LEAD = 0.32;
export const SLIDE_TRAIL = 0.36;
export const TRAIL_DELAY = 0.09;
export const RETRACT = 0.4;
const GROW_EASE = "expo.out";
const LEAD_EASE = "expo.out";
const TRAIL_EASE = "power3.out";
const RETRACT_EASE = "power3.inOut";

/**
 * The block is this wide and this tall in CSS pixels, and scaled to its width and height, so the
 * scales are plain ratios and every edge comes from the transform. A layout box is rounded to
 * 1/64 px, which at 125% and 150% leaves a row of device pixels half covered along an edge.
 */
const BASE_WIDTH = 1000;
const BASE_HEIGHT = 100;
/** Below this width in CSS pixels the block is not there. */
const GONE = 0.4;

export type Move = "grow" | "slide" | "retract";

/**
 * The timeline of one move of the block, whose edges are the plain numbers in `edges`; `onUpdate`
 * draws each frame. A grow starts from the item's left edge and the right edge leaves it; a slide
 * moves the leading edge, which is the one on the side it goes to, and the trailing edge follows
 * 0.09 s later; a retract sweeps the right edge back to the left one.
 */
export function moveBlock(edges: Edges, to: Edges, move: Move, onUpdate: () => void, onComplete: () => void) {
  const timeline = gsap.timeline({ onUpdate, onComplete });
  if (move === "grow") {
    edges.left = to.left;
    edges.right = to.left;
    timeline.to(edges, { right: to.right, duration: GROW, ease: GROW_EASE }, 0);
  } else if (move === "retract") {
    timeline.to(edges, { right: edges.left, duration: RETRACT, ease: RETRACT_EASE }, 0);
  } else {
    const [lead, trail] = to.left >= edges.left ? (["right", "left"] as const) : (["left", "right"] as const);
    timeline
      .to(edges, { [lead]: to[lead], duration: SLIDE_LEAD, ease: LEAD_EASE }, 0)
      .to(edges, { [trail]: to[trail], duration: SLIDE_TRAIL, ease: TRAIL_EASE }, TRAIL_DELAY);
  }
  return timeline;
}

/** The height of a capital in `element`'s font, from the browser's own text metrics. */
function capHeight(pen: CanvasRenderingContext2D, element: HTMLElement) {
  const { fontStyle, fontWeight, fontSize, fontFamily } = getComputedStyle(element);
  // Measured at 8 times the size, so the font's small-size rounding does not count.
  const scale = 8;
  pen.font = `${fontStyle} ${fontWeight} ${parseFloat(fontSize) * scale}px ${fontFamily}`;
  return pen.measureText("H").actualBoundingBoxAscent / scale;
}

/**
 * Arms the block over `nav`'s links, one for each section in `ids`, in page order. `block` is the
 * `aria-hidden` element the highlight moves; it is a child of the fixed header, whose left edge is
 * the window's, so every edge is a window position. `ink` is the `aria-hidden` Black copy of the
 * navigation that lies over the block, laid out as the navigation is; its clip is the block. Motion
 * off places the block at once. Returns the cleanup.
 */
export function setupSlidingHighlight(nav: HTMLElement, block: HTMLElement, ink: HTMLElement, ids: readonly string[]) {
  const header = block.parentElement!;
  const items = ids.flatMap((id) => {
    const section = document.getElementById(id);
    const link = nav.querySelector<HTMLElement>(`a[href="#${id}"]`);
    const number = link?.querySelector<HTMLElement>(".nav-number");
    const label = link?.querySelector<HTMLElement>(".nav-label");
    return section && link && number && label ? [{ section, link, number, label }] : [];
  });
  if (!items.length) return () => {};

  return registerSetup(({ anim, ctx }) => {
    /** Where the block is now, as plain numbers the timeline tweens. */
    const edges: Edges = { left: 0, right: 0 };
    /** Each item's block, as last measured, and the top and height all of them share. */
    let blocks: Edges[] = [];
    let box = { top: 0, height: 0 };
    /** The copy's left edge in the window and its width, as last measured. */
    let copy = { left: 0, width: 0 };
    /** Whether each section's top has passed the line in the middle of the viewport, as last read. */
    const passed = items.map(() => false);
    let active = -1;
    let seen = false;
    let ended = false;
    let timeline: gsap.core.Timeline | undefined;

    nav.setAttribute("data-highlight", "");
    block.style.width = `${BASE_WIDTH}px`;
    block.style.height = `${BASE_HEIGHT}px`;
    const pen = document.createElement("canvas").getContext("2d")!;
    // A zero-size box on the first number's baseline: the text's own baseline, as the browser laid it out.
    const probe = document.createElement("i");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "display:inline-block;width:0;height:0";
    items[0].number.append(probe);

    const setOffset = (value: string) => {
      nav.style.setProperty("--ny", value);
      ink.style.setProperty("--ny", value);
    };

    /** Reads the boxes the browser laid the text out in, and works out every item's block from them. */
    const measure = () => {
      const dpr = devicePixelRatio || 1;
      const origin = header.getBoundingClientRect();
      blocks = items.map(({ number, label }) => {
        const letterSpacing = parseFloat(getComputedStyle(label).letterSpacing) || 0;
        return blockEdges(
          {
            left: number.getBoundingClientRect().left - origin.left,
            // The label's box ends with the letter-spacing that follows its last character.
            right: label.getBoundingClientRect().right - origin.left - letterSpacing,
          },
          dpr,
        );
      });
      // An item's top is the navigation's top, so the baseline holds whatever the item is doing.
      // The text's own baseline is put on a whole device pixel (`--ny` moves the navigation, and
      // the copy with it, by the difference), and the block is centred on the capitals standing on it.
      setOffset("0px");
      const { link, label } = items[0];
      const baseline = layoutUnit(
        nav.getBoundingClientRect().top - origin.top + (probe.getBoundingClientRect().top - link.getBoundingClientRect().top),
      );
      const shift = baselineShift(baseline, dpr);
      setOffset(`${shift}px`);
      box = blockBox(baseline + shift, capHeight(pen, label), dpr);
      const { left, width } = ink.getBoundingClientRect();
      copy = { left: left - origin.left, width };
    };

    const render = () => {
      const width = Math.max(0, edges.right - edges.left);
      block.toggleAttribute("data-shown", width > GONE);
      block.style.transform = `translate(${edges.left}px, ${box.top}px) scale(${width / BASE_WIDTH}, ${box.height / BASE_HEIGHT})`;
      // The copy shows through a window with the block's edges (the copy's own box starts at `copy.left`).
      // The window is tall enough to hold an item that is still dropping in.
      ink.style.clipPath = `inset(-30px ${copy.width - (edges.right - copy.left)}px -30px ${edges.left - copy.left}px)`;
    };

    /** The final state: the block where it belongs for `index`, at once. */
    const place = (index: number) => {
      timeline?.kill();
      timeline = undefined;
      block.removeAttribute("data-moving");
      if (index < 0) edges.right = edges.left;
      else Object.assign(edges, blocks[index]);
      render();
    };

    const follow = (index: number) => {
      if (!anim) return place(index);
      const move: Move = index < 0 ? "retract" : edges.right - edges.left < GONE ? "grow" : "slide";
      if (index < 0 && edges.right - edges.left < GONE) return place(index);
      ctx.add(() => {
        timeline?.kill();
        block.setAttribute("data-moving", "");
        timeline = moveBlock(edges, index < 0 ? edges : blocks[index], move, render, () => place(index));
      });
    };

    const update = () => {
      const next = activeIndex(passed);
      if (next === active && seen) return;
      const first = !seen;
      seen = true;
      active = next;
      items.forEach(({ link }, index) => {
        if (index === next) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      // The first look at the page, and the FX switch coming back, place the block where it belongs.
      if (first) place(next);
      else follow(next);
    };

    // The observer says when a section crosses the line in the middle of the viewport. A jump can
    // pass a section the observer never sees cross, so each report reads every section's place.
    const line = new IntersectionObserver(
      (records) => {
        const middle = records.at(-1)!.rootBounds?.bottom ?? innerHeight / 2;
        items.forEach(({ section }, index) => {
          passed[index] = section.getBoundingClientRect().top <= middle;
        });
        update();
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach(({ section }) => line.observe(section));

    // Measured again whenever what it depends on changes: a font arrives, a box is resized, the
    // window changes, or the display scaling does.
    const sync = () => {
      if (ended) return;
      measure();
      place(active);
    };
    void document.fonts.ready.then(sync);
    document.fonts.addEventListener("loadingdone", sync);
    addEventListener("resize", sync);
    const sizes = new ResizeObserver(sync);
    [nav, ink, ...items.flatMap(({ link, number, label }) => [link, number, label])].forEach((e) => sizes.observe(e));
    // A media query on the current ratio reports a change of it, and is armed again for the new one.
    let scaling: MediaQueryList;
    const scalingChanged = () => {
      watchScaling();
      sync();
    };
    const watchScaling = () => {
      scaling = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
      scaling.addEventListener("change", scalingChanged, { once: true });
    };
    watchScaling();
    measure();

    return () => {
      ended = true;
      timeline?.kill();
      line.disconnect();
      sizes.disconnect();
      document.fonts.removeEventListener("loadingdone", sync);
      removeEventListener("resize", sync);
      scaling.removeEventListener("change", scalingChanged);
      probe.remove();
      items.forEach(({ link }) => link.removeAttribute("aria-current"));
      block.removeAttribute("data-shown");
      block.removeAttribute("data-moving");
      nav.removeAttribute("data-highlight");
      nav.style.removeProperty("--ny");
      ink.style.removeProperty("--ny");
      ink.style.removeProperty("clip-path");
    };
  });
}

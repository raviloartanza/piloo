import { subscribeMotion } from "@/effects/motion-engine";
import type { Brain, Stage } from "./brain";

// The page's part of the cat: the native button over it (hidden until the cat has landed), its
// speech bubble, and the visitor's input on the way to the cat's brain. Both elements are server
// markup (`src/components/cat/cat.tsx`); text is set as text, never as markup.

/** What the stage reads of the cat's place on screen. */
export type StageView = { rect: { l: number; t: number; w: number; h: number }; bubble: { x: number; y: number } };

/** How far the bubble keeps from the window's edges and from the island at the top (px), and how far above the head it sits. */
const BUBBLE_EDGE = 8;
const BUBBLE_TOP = 70;
const BUBBLE_LIFT = 16;
/** The bubble's tail keeps this far from the bubble's corners. */
const TAIL_EDGE = 18;

/**
 * The page's part of the cat: `hit`, a native button over the cat (hidden until the cat has landed),
 * and `bubble`, its speech bubble, a decoration. Both are placed from the cat's place on screen.
 */
export function createStage(hit: HTMLElement, bubble: HTMLElement, view: StageView): Stage {
  const text = bubble.querySelector<HTMLElement>("[data-cat-text]")!;
  const heart = bubble.querySelector<SVGElement>("[data-cat-heart]")!;
  const tail = bubble.querySelector<HTMLElement>(".bubble-tail")!;
  let available = false;
  let shown = false;
  // The bubble's size is the text's, so it is measured once when the text is set.
  let width = 0;
  let height = 0;
  // What was last written, so an unchanged place writes nothing.
  let hitX = NaN;
  let hitY = NaN;
  let hitW = NaN;
  let hitH = NaN;
  let bubbleX = NaN;
  let bubbleY = NaN;
  let tailX = NaN;

  function placeBubble() {
    const x = Math.round(Math.min(Math.max(view.bubble.x - width / 2, BUBBLE_EDGE), document.documentElement.clientWidth - width - BUBBLE_EDGE));
    const y = Math.round(Math.max(BUBBLE_TOP, view.bubble.y - height - BUBBLE_LIFT));
    if (x !== bubbleX || y !== bubbleY) {
      bubbleX = x;
      bubbleY = y;
      bubble.style.transform = `translate(${x}px, ${y}px)`;
    }
    const left = Math.min(Math.max(view.bubble.x - x, TAIL_EDGE), width - TAIL_EDGE);
    if (left !== tailX) {
      tailX = left;
      tail.style.left = `${left}px`;
    }
  }

  return {
    say(line, isHeart) {
      text.textContent = isHeart ? "" : line;
      heart.toggleAttribute("data-off", !isHeart);
      bubble.dataset.show = "";
      width = bubble.offsetWidth;
      height = bubble.offsetHeight;
      shown = true;
      placeBubble();
    },
    clearSay() {
      shown = false;
      delete bubble.dataset.show;
    },
    label(name) {
      if (hit.getAttribute("aria-label") !== name) hit.setAttribute("aria-label", name);
    },
    available(on) {
      available = on;
      hit.hidden = !on;
      if (on) hitX = hitY = hitW = hitH = NaN;
    },
    place() {
      if (available) {
        const { l, t, w, h } = view.rect;
        const x = Math.round(l);
        const y = Math.round(t);
        const rw = Math.round(w);
        const rh = Math.round(h);
        if (x !== hitX || y !== hitY) {
          hitX = x;
          hitY = y;
          hit.style.transform = `translate(${x}px, ${y}px)`;
        }
        if (rw !== hitW || rh !== hitH) {
          hitW = rw;
          hitH = rh;
          hit.style.width = `${rw}px`;
          hit.style.height = `${rh}px`;
        }
      }
      if (shown) placeBubble();
    },
  };
}

/** Anything the visitor does counts as input to the cat: a sleeping cat wakes, and the idle clock starts again. */
const INPUTS = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;

/** Wires the button to the cat's brain, and the page's input and motion changes to it. Returns the cleanup. */
export function wireCat(hit: HTMLElement, brain: Brain) {
  const activity = () => brain.activity();
  INPUTS.forEach((name) => addEventListener(name, activity, { passive: true }));
  const click = () => brain.click();
  const enter = (event: PointerEvent) => brain.hover(true, event.pointerType);
  const leave = () => {
    brain.hover(false, "mouse");
    brain.release();
  };
  const down = (event: PointerEvent) => brain.press(event.pointerType);
  const up = () => brain.release();
  const move = (event: PointerEvent) => brain.move(event.pointerType, Math.hypot(event.movementX || 0, event.movementY || 0));
  hit.addEventListener("click", click);
  hit.addEventListener("pointerenter", enter);
  hit.addEventListener("pointerleave", leave);
  hit.addEventListener("pointerdown", down);
  hit.addEventListener("pointerup", up);
  hit.addEventListener("pointercancel", up);
  hit.addEventListener("pointermove", move);
  const stopMotion = subscribeMotion(() => brain.motionChanged());
  return () => {
    INPUTS.forEach((name) => removeEventListener(name, activity));
    hit.removeEventListener("click", click);
    hit.removeEventListener("pointerenter", enter);
    hit.removeEventListener("pointerleave", leave);
    hit.removeEventListener("pointerdown", down);
    hit.removeEventListener("pointerup", up);
    hit.removeEventListener("pointercancel", up);
    hit.removeEventListener("pointermove", move);
    stopMotion();
    brain.dispose();
  };
}

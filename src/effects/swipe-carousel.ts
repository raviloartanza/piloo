import { gsap } from "./motion-engine";

// Swipe Carousel (TOOLKIT.md), the native-scroller form: a row of slots in a scroller that snaps,
// so touch and trackpad momentum, Tab, and `scrollTo` stay the browser's own. A mouse cannot drag a
// native scroller, so a handler for mouse pointers moves `scrollLeft` with the pointer and carries
// the release to the nearest slot. The arrow keys, Home, and End move one slot or to either end.

/** The size and the dimming of a slot a whole slot's width or more from the front (`DESIGN.md` gives the slot's own size, which the front slot keeps). */
export const SIDE_SCALE = 0.92;
export const SIDE_DIM = 0.46;
/** Seconds of the release velocity that the row is carried on after the pointer lets go. */
const THROW = 0.22;
/** Pixels the pointer must move before a press becomes a drag. */
const DRAG_THRESHOLD = 6;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** The slot whose centre the row has reached, from the row's `scrollLeft` and the distance between two slots. */
export const nearestIndex = (scrollLeft: number, step: number, count: number) => clamp(Math.round(scrollLeft / step), 0, count - 1);

/** Where a released drag comes to rest: the slot the row would reach carried on at `velocity` (pixels a second of `scrollLeft`). */
export const releaseIndex = (scrollLeft: number, velocity: number, step: number, count: number) =>
  nearestIndex(scrollLeft + velocity * THROW, step, count);

/** How slot `index` looks while the row stands at `position` (in slots): the front one whole, the others receding. */
export function focusOf(position: number, index: number) {
  const distance = Math.min(Math.abs(index - position), 1);
  return { scale: 1 - (1 - SIDE_SCALE) * (1 - (1 - distance) ** 2), dim: SIDE_DIM * distance };
}

export type SwipeCarouselOptions = {
  /** The scroller. */
  stage: HTMLElement;
  /** The slots, in order; each gets `--scale` and `--dim`, and holds at most one focusable element. */
  slots: HTMLElement[];
  /** Whether motion is on: when off, slots keep their size and the row jumps instead of gliding. */
  anim: boolean;
  /** The setup's context, which a glide after a drag is made in. */
  ctx: gsap.Context;
  /** Called with the index (from 0) of the slot in front, at the start and each time it changes. */
  onChange(index: number): void;
};

/** Wires the carousel. Returns `index()`, the slot in front, and the cleanup. */
export function setupSwipeCarousel({ stage, slots, anim, ctx, onChange }: SwipeCarouselOptions) {
  const count = slots.length;
  let step = 1;
  let index = -1;
  const applied: string[] = [];

  const measure = () => {
    // Not `offsetLeft`, which rounds to a whole CSS pixel: nine slots on, that would be nine pixels off.
    step = count > 1 ? slots[1].getBoundingClientRect().left - slots[0].getBoundingClientRect().left : stage.clientWidth;
  };

  const update = () => {
    const position = stage.scrollLeft / step;
    slots.forEach((slot, order) => {
      const { scale, dim } = focusOf(position, order);
      const look = `${anim ? scale.toFixed(4) : "1"} ${dim.toFixed(3)}`;
      if (applied[order] === look) return;
      applied[order] = look;
      slot.style.setProperty("--scale", anim ? scale.toFixed(4) : "1");
      slot.style.setProperty("--dim", dim.toFixed(3));
    });
    const front = nearestIndex(stage.scrollLeft, step, count);
    if (front !== index) {
      index = front;
      onChange(front);
    }
  };

  const focusable = (order: number) => slots[order].querySelector<HTMLElement>("[tabindex]");
  const goTo = (order: number, smooth = true) =>
    stage.scrollTo({ left: clamp(order, 0, count - 1) * step, behavior: smooth && anim ? "smooth" : "auto" });
  const focused = () => slots.findIndex((slot) => slot.contains(document.activeElement));
  const move = (order: number) => {
    const next = clamp(order, 0, count - 1);
    goTo(next);
    focusable(next)?.focus({ preventScroll: true });
  };

  const abort = new AbortController();
  const { signal } = abort;

  let frame = 0;
  stage.addEventListener(
    "scroll",
    () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    },
    { passive: true, signal },
  );

  stage.addEventListener(
    "keydown",
    (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const from = focused() >= 0 ? focused() : index;
      const target = { ArrowRight: from + 1, ArrowLeft: from - 1, Home: 0, End: count - 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      move(target);
    },
    { signal },
  );

  // Tab brings a slot to the front; a click does not, so a press that starts a drag is not fought.
  stage.addEventListener(
    "focusin",
    (event) => {
      const order = focused();
      if (order >= 0 && (event.target as Element).matches(":focus-visible")) goTo(order);
    },
    { signal },
  );

  // A mouse drags the row by hand, with the snapping off, and a release carries it to a slot.
  const proxy = { x: 0 };
  let glide: gsap.core.Tween | undefined;
  let drag: { id: number; x: number; left: number; moved: boolean; lastX: number; lastTime: number; speed: number } | null = null;
  let afterDrag = false;

  const endDrag = () => {
    delete stage.dataset.dragging;
    glide = undefined;
  };
  const stopGlide = () => {
    glide?.kill();
    if (glide) endDrag();
  };
  const carryTo = (order: number) => {
    const target = order * step;
    if (!anim || target === stage.scrollLeft) {
      stage.scrollLeft = target;
      endDrag();
      return;
    }
    proxy.x = stage.scrollLeft;
    const slotsToGo = Math.abs(target - proxy.x) / step;
    glide = ctx.add(() =>
      gsap.to(proxy, {
        x: target,
        duration: clamp(0.35 + slotsToGo * 0.25, 0.35, 1),
        ease: "power3.out",
        onUpdate: () => void (stage.scrollLeft = proxy.x),
        onComplete: endDrag,
      }),
    );
  };

  stage.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      stopGlide();
      measure();
      drag = { id: event.pointerId, x: event.clientX, left: stage.scrollLeft, moved: false, lastX: event.clientX, lastTime: performance.now(), speed: 0 };
    },
    { signal },
  );
  stage.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const moved = event.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(moved) < DRAG_THRESHOLD) return;
        drag.moved = true;
        stage.setPointerCapture(event.pointerId);
        stage.dataset.dragging = "";
      }
      stage.scrollLeft = drag.left - moved;
      const now = performance.now();
      const interval = Math.max(1, now - drag.lastTime);
      drag.speed = drag.speed * 0.7 + ((event.clientX - drag.lastX) / interval) * 1000 * 0.3;
      drag.lastX = event.clientX;
      drag.lastTime = now;
    },
    { signal },
  );
  const release = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { moved, speed } = drag;
    drag = null;
    if (!moved) return;
    // The click that ends a drag belongs to the drag, not to what lay under the pointer.
    afterDrag = true;
    setTimeout(() => (afterDrag = false), 0);
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    carryTo(releaseIndex(stage.scrollLeft, -speed, step, count));
  };
  stage.addEventListener("pointerup", release, { signal });
  stage.addEventListener("pointercancel", release, { signal });
  stage.addEventListener(
    "click",
    (event) => {
      if (!afterDrag) return;
      event.stopPropagation();
      event.preventDefault();
    },
    { capture: true, signal },
  );
  // A touch or the wheel takes the row back from a glide.
  stage.addEventListener("touchstart", stopGlide, { passive: true, signal });
  stage.addEventListener("wheel", stopGlide, { passive: true, signal });

  const sizes = new ResizeObserver(() => {
    measure();
    update();
  });
  sizes.observe(stage);
  measure();
  update();

  return {
    index: () => index,
    cleanup() {
      abort.abort();
      sizes.disconnect();
      cancelAnimationFrame(frame);
      glide?.kill();
      endDrag();
      slots.forEach((slot) => {
        slot.style.removeProperty("--scale");
        slot.style.removeProperty("--dim");
      });
    },
  };
}

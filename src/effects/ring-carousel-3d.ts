import { cardCursor } from "./cursor-labels";
import { advanceGlide, startGlide, type Glide } from "./ring-glide";
import { raiseLiveActivity } from "./live-activity";
import { setupProjectPreview, type Preview } from "./project-preview";
import { mod, placeInRing, placeInRow, slotStep, wrapDistance } from "./ring-placement";
import { setupSlotArt, type SlotArt } from "./slot-art";
import { createTickerLoop } from "./ticker-host";

// Ring Carousel 3D (TOOLKIT.md, `DESIGN.md` Effects): the projects' ring. The position stays in a
// native scroller with scroll snap, so touch, trackpad, the arrow keys, `scrollTo`, and Tab work
// natively; the slots are not in its flow. A sticky scene holds them in one grid cell and this
// module writes each slot's `transform` from its signed distance to the front slot, on each scroll
// frame and only when the position changed (`ring-placement.ts` holds the geometry). At rest the
// front slot has no transform. With motion off the same scroller is a plain flat row. The ring asks
// for frames only while it moves: a scroll of the scroller is one frame request each, a mouse
// drag's release is a glide on the page's ticker only until it lands, and at rest there is none. It
// also raises two live activities (GLOSSARY.md): the slot that holds a project names it when it
// comes to the front, and the card's link says where it opens.

/** The scroller holds this many turns of snap markers and re-centres by one turn after it has rested, so the ring loops. */
const TURNS = 3;
/** Seconds without a scroll before the ring is looked at: at rest, it is put back in the middle turn. */
const RECENTRE_AFTER = 0.14;
/** A mouse that has moved this far (CSS pixels) since it was pressed is dragging, and a click will not follow. */
const DRAG_FROM = 6;
/** The position is at rest when it is this near a slot (in slots). */
const AT_REST = 0.02;
/** The ring's position in slots, kept when the setup runs again (the FX switch), so it does not jump back to the first slot. */
const positions = new WeakMap<HTMLElement, number>();

export const pad = (value: number) => String(value).padStart(2, "0");
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Writes a card's word for the Thinking Orb Cursor (`DESIGN.md`, Effects), when it is not the one it has. */
function setCursor(card: HTMLElement, label: string | undefined) {
  if (card.getAttribute("data-cursor") === (label ?? null)) return;
  if (label) card.setAttribute("data-cursor", label);
  else card.removeAttribute("data-cursor");
}

export type Ring = {
  /** The living numbers of the empty slots, in slot order (null for a filled slot). */
  readonly arts: (SlotArt | null)[];
  readonly slots: HTMLElement[];
  /** The index of the front slot, 0 based. */
  index(): number;
  /** The slots on show, the front one first: the entrance plays on these. */
  order(): number[];
  /** Measures the scroller again and places every slot. */
  relayout(): void;
  cleanup(): void;
};

/**
 * Sets the ring up on its server-rendered markup. `host` holds the counter, the tick bar, and the
 * region (`[data-ring]`) with the scroller, the reel, the track, and the slots. `flat` is the plain
 * row of motion off. `onRest` is told the index of the slot the ring has come to rest on, and -1
 * when it moves again (Tilt Card leans the front card only while the ring rests); with motion off it
 * is told nothing. Returns the ring and its cleanup.
 */
export function setupRingCarousel3d(
  host: HTMLElement,
  { flat, onRest }: { flat: boolean; onRest?: (index: number) => void },
): Ring {
  const region = host.querySelector<HTMLElement>("[data-ring]")!;
  const stage = region.querySelector<HTMLElement>("[data-ring-stage]")!;
  const reel = region.querySelector<HTMLElement>("[data-reel]")!;
  const track = region.querySelector<HTMLElement>("[data-track]")!;
  const slots = [...track.querySelectorAll<HTMLElement>("[data-slot]")];
  // The card each slot holds: the Thinking Orb Cursor's word for it follows the slot's place.
  const cards = slots.map((slot) => slot.querySelector<HTMLElement>(".card")!);
  const filled = cards.map((card) => card.hasAttribute("data-card-link"));
  const n = slots.length;
  const current = host.querySelector<HTMLElement>("[data-count-current]")!;
  const ticks = [...host.querySelectorAll<HTMLElement>("[data-ticks] > i")];
  const link = track.querySelector<HTMLElement>("[data-card-link]");
  region.dataset.ring = flat ? "flat" : "3d";

  // The preview of each filled slot (null for an empty one): it plays while its slot is drawn.
  const previews: (Preview | null)[] = slots.map((slot) => {
    const video = slot.querySelector<HTMLVideoElement>("video[data-preview]");
    return video ? setupProjectPreview(video, { motion: !flat, near: host }) : null;
  });

  const art = setupSlotArt([...track.querySelectorAll<HTMLCanvasElement>("canvas[data-n]")], { still: flat });
  const arts = slots.map((slot) => art.arts.find((a) => a.canvas.closest("[data-slot]") === slot) ?? null);

  // One snap marker per rest position.
  const total = TURNS * n;
  const base = n;
  const marks = Array.from({ length: total }, () => {
    const mark = document.createElement("span");
    mark.className = "ring-snap";
    mark.setAttribute("aria-hidden", "true");
    reel.append(mark);
    return mark;
  });

  // ---- geometry
  let step = 1;
  let cardWidth = 1;
  const behavior = (smooth: boolean): ScrollBehavior => (smooth && !flat ? "smooth" : "auto");
  const measure = () => {
    // The position in slots survives a change of step.
    const keep = step > 1 ? stage.scrollLeft / step : base + mod(positions.get(host) ?? 0, n);
    cardWidth = slots[0].offsetWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    // The front slot's left edge on a whole pixel.
    track.style.setProperty("--x0", `${Math.round((stage.clientWidth - cardWidth) / 2)}px`);
    // The plain row has one card plus the gap per slot; the ring one slot of the circle.
    const next = flat ? Math.round(cardWidth + gap) : slotStep(cardWidth, n);
    const width = stage.clientWidth + (total - 1) * next;
    if (next !== step || reel.style.width !== `${width}px`) {
      step = next;
      reel.style.width = `${width}px`;
      marks.forEach((mark, k) => void (mark.style.left = `${k * step}px`));
      stage.scrollLeft = keep * step;
    }
  };
  const position = () => stage.scrollLeft / step;
  const indexNow = () => mod(Math.round(position()), n);

  // `goal` is where a keyboard glide is heading, so a held or repeated arrow key keeps stepping from the goal and not from wherever the glide has got to.
  // It may lie past the first or last turn: the glide then reaches the end of the scroller, jumps one
  // turn back (the turns look the same), and goes on.
  let goal: number | null = null;
  const wrapGoal = () => {
    if (goal === null) return false;
    const shift = goal < 0 && position() < 1 ? n : goal > total - 1 && position() > total - 2 ? -n : 0;
    if (!shift) return false;
    stage.scrollLeft += shift * step;
    goal += shift;
    update(true);
    return true;
  };
  /** Sends the scroller towards the goal. */
  const aim = (how: ScrollBehavior) => {
    while (wrapGoal());
    stage.scrollTo({ left: clamp(goal!, 0, total - 1) * step, behavior: how });
  };
  const goAbsolute = (target: number, smooth = true) => {
    measure();
    goal = target;
    aim(behavior(smooth));
  };
  const goTo = (index: number, smooth = true) => {
    measure();
    const from = goal ?? Math.round(position());
    goAbsolute(from + wrapDistance(index - mod(from, n), n), smooth);
  };
  const goBy = (delta: number) => {
    measure();
    goAbsolute((goal ?? Math.round(position())) + delta);
  };

  // ---- placing the slots
  const distances: number[] = slots.map(() => 0);
  let lastPosition = Number.NaN;
  let front = -1;
  let rested = -1;

  const update = (force = false) => {
    const now = position();
    if (!force && now === lastPosition) return;
    lastPosition = now;
    const where = now - base;
    slots.forEach((slot, i) => {
      let d = wrapDistance(i - where, n);
      // At rest the front slot has no transform at all: crisp text on whole pixels.
      if (Math.abs(d) < 0.002) d = 0;
      distances[i] = d;
      const placed = flat ? placeInRow(d, step) : placeInRing(d, cardWidth, n);
      const hidden = "hidden" in placed && placed.hidden;
      const back = "back" in placed && placed.back;
      if (slot.style.transform !== placed.transform) slot.style.transform = placed.transform;
      slot.style.setProperty("--dim", placed.veil.toFixed(3));
      slot.style.zIndex = String(placed.z);
      slot.toggleAttribute("data-far", hidden);
      slot.toggleAttribute("data-back", back);
      setCursor(cards[i], cardCursor(d, filled[i]));
      const art = arts[i];
      if (art) {
        art.front = d === 0;
        art.held = hidden;
      }
      previews[i]?.hold(hidden);
    });
    const index = indexNow();
    if (index !== front) {
      const first = front < 0;
      front = index;
      // A slot that holds a project says the host of its address when it comes to the front; the first placement says nothing.
      const named = slots[index].dataset.frontActivity;
      if (!first && named) raiseLiveActivity({ text: named });
      current.textContent = pad(index + 1);
      ticks.forEach((tick, i) => {
        tick.dataset.tick = i < index ? "past" : i === index ? "now" : "";
      });
    }
    // At rest on a slot: the front card may lean toward a pointer (Tilt Card); a motion off row never does.
    const at = !flat && Math.abs(now - Math.round(now)) < AT_REST ? index : -1;
    if (at !== rested) {
      rested = at;
      onRest?.(at);
    }
  };

  // ---- a looping ring re-centres once it rests: a jump of one whole turn that looks like nothing
  let recentreTimer = 0;
  let touching = false;
  let drag: { id: number; x0: number; left0: number; moved: boolean; lastX: number; lastT: number; v: number } | null = null;
  let glide: Glide | null = null;
  let justDragged = false;
  // Set when the ring has stood still between two slots for one look; the next look that finds it
  // still (no scroll in between) takes it that nothing is going to finish the turn.
  let stood = false;
  const later = () => window.setTimeout(recentre, RECENTRE_AFTER * 1000);
  const recentre = () => {
    if (drag || glide || touching) return;
    const aimed = goal !== null && Math.abs(position() - goal) > AT_REST;
    if (aimed || Math.abs(position() - Math.round(position())) > AT_REST) {
      // Native snapping, or a keyboard move, is still on its way. If the ring has stood still for two
      // looks it has stopped short (a focus scrolled the card into view and left it between two slots):
      // finish the move it was making, or the turn to the nearest slot.
      if (stood) {
        if (aimed) aim("instant");
        else stage.scrollTo({ left: Math.round(position()) * step, behavior: "instant" });
        stood = false;
      } else stood = true;
      recentreTimer = later();
      return;
    }
    stood = false;
    // At rest there is nothing left to go to: a goal kept past a re-centre would be a turn out.
    goal = null;
    const rest = Math.round(position());
    // A few pixels short of the slot (an interrupted glide leaves that): the front card is not flat
    // until it is exact, so the last of the way is made at once.
    if (Math.abs(stage.scrollLeft - rest * step) >= 0.5) stage.scrollLeft = rest * step;
    const shift = rest < n ? n : rest >= 2 * n ? -n : 0;
    if (shift) {
      stage.scrollLeft += shift * step;
      update(true);
    }
  };
  const recentreSoon = () => {
    clearTimeout(recentreTimer);
    recentreTimer = later();
  };

  let frame = 0;
  const onScroll = () => {
    stood = false;
    if (goal !== null && Math.abs(position() - goal) < 0.01) goal = null;
    // A glide that has reached the end of the scroller with the goal past it goes on from one turn in.
    else if (wrapGoal()) aim(behavior(true));
    if (!frame) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    }
    recentreSoon();
  };
  const onTouchStart = () => {
    touching = true;
    goal = null;
  };
  const onTouchEnd = () => void (touching = false);
  const onWheel = () => void (goal = null);

  // ---- keyboard: the arrow keys step slot by slot (the row has no buttons); Home and End jump to the first and the last
  const onKey = (event: KeyboardEvent, refocus: boolean) => {
    const move =
      event.key === "ArrowRight"
        ? () => goBy(1)
        : event.key === "ArrowLeft"
          ? () => goBy(-1)
          : event.key === "Home"
            ? () => goTo(0)
            : event.key === "End"
              ? () => goTo(n - 1)
              : null;
    if (!move) return;
    event.preventDefault();
    move();
    // From the link of a card the ring turns away from, the keys go on from the scroller.
    if (refocus) stage.focus({ preventScroll: true });
  };
  const onStageKey = (event: KeyboardEvent) => {
    if (event.target === stage) onKey(event, false);
  };
  const onLinkKey = (event: KeyboardEvent) => onKey(event, true);

  // ---- a press on a card that is not at the front only brings it to the front (a side card's link is not followed); the front card's link opens as any link does.
  // Whether the card was at the front is read when the press begins: pressing a link focuses it, and focus already brings its slot to the front before the click arrives.
  let pressedSide = false;
  const onPress = (event: PointerEvent) => {
    const slot = (event.target as Element).closest<HTMLElement>("[data-slot]");
    pressedSide = !!slot && slots.indexOf(slot) !== indexNow();
  };
  const onClick = (event: MouseEvent) => {
    const slot = (event.target as Element).closest<HTMLElement>("[data-slot]");
    const side = pressedSide;
    pressedSide = false;
    // Detail 0: a click the keyboard made (Enter on a focused link): the focused card is at the front already.
    if (!slot || !side || event.detail === 0) return;
    event.preventDefault();
    goTo(slots.indexOf(slot));
  };
  // A click that opens the card's link says where it opens. It is heard after `onClick`, which stops a side card's link.
  const onOpen = (event: MouseEvent) => {
    const opened = (event.target as Element).closest<HTMLAnchorElement>("[data-card-link]");
    if (opened && !event.defaultPrevented) raiseLiveActivity({ text: `Opening ${opened.host}`, icon: true });
  };
  const onFocusIn = (event: FocusEvent) => {
    const slot = (event.target as Element).closest<HTMLElement>("[data-slot]");
    if (slot) goTo(slots.indexOf(slot), false);
  };

  // ---- mouse drag with momentum: a critically damped spring carries the release to the nearest slot (touch and trackpad scroll natively)
  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    glide = null;
    goal = null;
    measure();
    drag = { id: event.pointerId, x0: event.clientX, left0: stage.scrollLeft, moved: false, lastX: event.clientX, lastT: performance.now(), v: 0 };
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x0;
    if (!drag.moved) {
      if (Math.abs(dx) < DRAG_FROM) return;
      drag.moved = true;
      stage.setPointerCapture(event.pointerId);
      stage.dataset.dragging = "";
    }
    stage.scrollLeft = drag.left0 - dx;
    update();
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastT);
    drag.v = drag.v * 0.7 + (((event.clientX - drag.lastX) / dt) * 1000) * 0.3;
    drag.lastX = event.clientX;
    drag.lastT = now;
  };
  const onRelease = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const released = drag;
    drag = null;
    if (!released.moved) return;
    justDragged = true;
    setTimeout(() => void (justDragged = false), 0);
    try {
      stage.releasePointerCapture(event.pointerId);
    } catch {
      // It was not captured.
    }
    glide = startGlide(stage.scrollLeft, -released.v, step, total);
    if (flat) {
      // With motion off the ring jumps.
      stage.scrollLeft = glide.target;
      glide = null;
      delete stage.dataset.dragging;
      update();
      recentreSoon();
    } else glideLoop.wake();
  };
  const onDragClick = (event: MouseEvent) => {
    if (justDragged) {
      event.stopPropagation();
      event.preventDefault();
    }
  };
  // The glide is on the ticker only while there is one: `glide` is set by a release and cleared where
  // it lands or a new press takes the ring, and the loop stops itself on the frame that finds none.
  const glideLoop = createTickerLoop(
    "ring",
    () => (glide ? "run" : "rest"),
    (dt) => {
      if (!glide) return;
      const going = advanceGlide(glide, dt);
      stage.scrollLeft = glide.x;
      update();
      if (!going) {
        glide = null;
        delete stage.dataset.dragging;
        recentreSoon();
      }
    },
  );

  const relayout = () => {
    measure();
    update(true);
  };

  stage.addEventListener("scroll", onScroll, { passive: true });
  stage.addEventListener("touchstart", onTouchStart, { passive: true });
  stage.addEventListener("touchend", onTouchEnd, { passive: true });
  stage.addEventListener("touchcancel", onTouchEnd, { passive: true });
  stage.addEventListener("wheel", onWheel, { passive: true });
  stage.addEventListener("keydown", onStageKey);
  link?.addEventListener("keydown", onLinkKey);
  track.addEventListener("pointerdown", onPress, true);
  track.addEventListener("click", onClick);
  track.addEventListener("click", onOpen);
  track.addEventListener("focusin", onFocusIn);
  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", onRelease);
  stage.addEventListener("pointercancel", onRelease);
  stage.addEventListener("click", onDragClick, true);
  addEventListener("resize", relayout);

  measure();
  update(true);

  return {
    arts,
    slots,
    index: indexNow,
    order() {
      return slots
        .map((_, i) => i)
        .filter((i) => !slots[i].hasAttribute("data-far"))
        .sort((a, b) => Math.abs(distances[a]) - Math.abs(distances[b]));
    },
    relayout,
    cleanup() {
      positions.set(host, Math.round(position()) - base);
      cancelAnimationFrame(frame);
      clearTimeout(recentreTimer);
      glideLoop.pause();
      removeEventListener("resize", relayout);
      stage.removeEventListener("scroll", onScroll);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchend", onTouchEnd);
      stage.removeEventListener("touchcancel", onTouchEnd);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("keydown", onStageKey);
      link?.removeEventListener("keydown", onLinkKey);
      track.removeEventListener("pointerdown", onPress, true);
      track.removeEventListener("click", onClick);
      track.removeEventListener("click", onOpen);
      track.removeEventListener("focusin", onFocusIn);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", onRelease);
      stage.removeEventListener("pointercancel", onRelease);
      stage.removeEventListener("click", onDragClick, true);
      art.cleanup();
      previews.forEach((preview) => preview?.cleanup());
      if (drag?.moved) {
        try {
          stage.releasePointerCapture(drag.id);
        } catch {
          // It was not captured.
        }
      }
      drag = null;
      glide = null;
      marks.forEach((mark) => mark.remove());
      reel.style.removeProperty("width");
      track.style.removeProperty("--x0");
      delete stage.dataset.dragging;
      region.dataset.ring = "";
      ticks.forEach((tick) => void delete tick.dataset.tick);
      for (const slot of slots) {
        for (const name of ["transform", "z-index", "--dim"]) slot.style.removeProperty(name);
        slot.removeAttribute("data-far");
        slot.removeAttribute("data-back");
      }
    },
  };
}

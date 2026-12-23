import { onGrid } from "./device-pixels";
import { gsap, motionOn } from "./motion-engine";

// Stripe Wipe (DESIGN.md, Effects), the window build: when a mouse rests on a link row, or keyboard focus
// reaches it, a White fill rises in 12 thin vertical strips from left to right, and the row's text
// turns dark exactly where each strip has passed. Each strip is a fixed window holding a wiper (the
// fill) and a dark, inert copy of the row, slid the opposite way by the same amount, so the copy
// never moves against the page and nothing is scaled or clipped. Every strip is its own tween from
// where it is, so a wipe turns round in the middle without a jump. This module loads only under a
// fine hovering pointer (`docs/ARCHITECTURE.md`, Loading order).

/** As in `DESIGN.md` (Effects): 12 strips, each growing in 0.18 s, 11 ms apart, so the wipe takes 0.3 s. */
export const STRIPS = 12;
export const STRIP_DURATION = 0.18;
export const STRIP_APART = 0.011;
const EASE = "power2.out";
/** Each strip runs this many device pixels under its right neighbour, so a row on fractional pixels shows no hairline. */
export const OVERLAP = 2;
/** A strip that has less far to go takes less time, down to this share of a full strip's. */
const SHORTEST = 0.45;

/** The seconds one strip takes to go `distance` (0 to 1) of the way: a turned-round wipe loses no time and shows no jump. */
export const stripDuration = (distance: number) => STRIP_DURATION * (SHORTEST + (1 - SHORTEST) * distance);

/**
 * The strips of a row `width` CSS pixels wide: each one's left edge and width in CSS pixels, with
 * every edge on a whole device pixel and every strip but the last running `OVERLAP` pixels under the next.
 */
export function stripEdges(width: number, dpr: number, count = STRIPS) {
  return Array.from({ length: count }, (_, i) => {
    const left = onGrid((i * width) / count, dpr);
    const right = onGrid(((i + 1) * width) / count, dpr);
    return { left, width: right - left + (i < count - 1 ? OVERLAP / dpr : 0) };
  });
}

type Strip = { offset: { v: number }; strip: HTMLElement; wiper: HTMLElement; copy: HTMLElement };

/** The copy a strip holds: the row as it is, with nothing in it that can be read, focused, or followed. */
function copyOf(row: HTMLElement) {
  const copy = row.cloneNode(true) as HTMLElement;
  for (const name of copy.getAttributeNames()) if (name !== "class") copy.removeAttribute(name);
  copy.querySelectorAll("[data-wipe-layer]").forEach((layer) => layer.remove());
  copy.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
  return copy;
}

function setupRow(row: HTMLElement, ready: () => boolean) {
  let hover = false;
  let focus = false;
  let on = false;
  let built = false;
  let layer: HTMLElement | undefined;
  let strips: Strip[] = [];
  let width = 0;

  const render = ({ offset, wiper, copy }: Strip) => {
    wiper.style.transform = `translateY(${offset.v}%)`;
    copy.style.transform = `translateY(${-offset.v}%)`;
  };

  function build() {
    const dpr = window.devicePixelRatio || 1;
    width = row.getBoundingClientRect().width;
    const box = document.createElement("span");
    box.dataset.wipeLayer = "";
    box.setAttribute("aria-hidden", "true");
    box.inert = true;
    strips = stripEdges(width, dpr).map(({ left, width: stripWidth }) => {
      const strip = document.createElement("span");
      strip.dataset.wipeStrip = "";
      strip.style.left = `${left}px`;
      strip.style.width = `${stripWidth}px`;
      const wiper = document.createElement("span");
      wiper.dataset.wipeWiper = "";
      const fill = document.createElement("span");
      fill.dataset.wipeFill = "";
      const copy = document.createElement("span");
      copy.dataset.wipeCopy = "";
      copy.style.left = `${-left}px`;
      copy.style.width = `${width}px`;
      copy.append(copyOf(row));
      wiper.append(fill, copy);
      strip.append(wiper);
      box.append(strip);
      const made = { offset: { v: 100 }, strip, wiper, copy };
      render(made);
      return made;
    });
    layer = box;
    row.append(box);
    built = true;
  }

  function discard() {
    strips.forEach(({ offset }) => gsap.killTweensOf(offset));
    layer?.remove();
    layer = undefined;
    strips = [];
    built = false;
    delete row.dataset.wiping;
  }

  const mark = (isOn: boolean) => {
    row.toggleAttribute("data-wiped", isOn);
    strips.forEach(({ copy }) => copy.firstElementChild?.toggleAttribute("data-wiped", isOn));
  };

  /** A strip has arrived: once none is left moving the layer rests, and a row that is off hides it. */
  function settled() {
    if (strips.some(({ offset }) => gsap.isTweening(offset))) return;
    delete row.dataset.wiping;
    if (!on && strips.every(({ offset }) => offset.v >= 99.9)) layer!.style.visibility = "hidden";
  }

  /** Sends every strip toward full (on) or empty (off), each starting after the one on its left. */
  function go(next: boolean) {
    if (on === next) return;
    on = next;
    if (!built) {
      if (!on) {
        mark(false);
        return;
      }
      build();
      // The copies rest where they are drawn before the row and the copies move together.
      void row.offsetWidth;
    }
    mark(on);
    const to = on ? 0 : 100;
    const still = !motionOn();
    layer!.style.visibility = "visible";
    strips.forEach((made, i) => {
      gsap.killTweensOf(made.offset);
      if (still) {
        made.offset.v = to;
        render(made);
        return;
      }
      const distance = Math.abs(made.offset.v - to) / 100;
      if (distance < 0.001) return;
      row.dataset.wiping = "";
      gsap.to(made.offset, {
        v: to,
        duration: stripDuration(distance),
        delay: i * STRIP_APART,
        ease: EASE,
        onUpdate: () => render(made),
        onComplete: settled,
      });
    });
    if (still && !on) layer!.style.visibility = "hidden";
  }

  // The row's own entrance is still building it: the wipe waits for it.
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
  const focused = () => {
    focus = row.matches(":focus-visible");
    sync();
  };
  const blurred = () => {
    focus = false;
    sync();
  };
  row.addEventListener("pointerenter", enter);
  row.addEventListener("pointerleave", leave);
  row.addEventListener("pointercancel", leave);
  row.addEventListener("focusin", focused);
  row.addEventListener("focusout", blurred);
  row.dataset.wipeReady = "";

  // A row that changes width gets its strips cut again.
  const observer = new ResizeObserver(() => {
    if (!built || Math.abs(row.getBoundingClientRect().width - width) <= 0.5) return;
    const wasOn = on;
    discard();
    on = false;
    if (wasOn) go(true);
  });
  observer.observe(row);

  return () => {
    observer.disconnect();
    row.removeEventListener("pointerenter", enter);
    row.removeEventListener("pointerleave", leave);
    row.removeEventListener("pointercancel", leave);
    row.removeEventListener("focusin", focused);
    row.removeEventListener("focusout", blurred);
    discard();
    mark(false);
    delete row.dataset.wipeReady;
  };
}

/**
 * Gives each row the wipe. `ready` says whether the rows' entrance has finished: until it has, a
 * hover or focus waits. Returns the cleanup, which puts every row back as it was.
 */
export function setupStripeWipe(rows: HTMLElement[], ready: () => boolean) {
  const cleanups = rows.map((row) => setupRow(row, ready));
  return () => cleanups.forEach((cleanup) => cleanup());
}

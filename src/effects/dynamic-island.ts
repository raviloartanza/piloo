import { evenLength, onGrid, watchDevicePixelRatio } from "./device-pixels";
import {
  atRest,
  clamp,
  createSpring,
  HEIGHT_SPRING,
  HOVER_IN,
  HOVER_OUT,
  islandBox,
  looks,
  MAX_FRAME,
  settle,
  stepEase,
  stepSpring,
  WIDTH_SPRING,
  type Look,
} from "./island-springs";
import { gsap, motionOn, registerSetup } from "./motion-engine";
import { setupSlidingHighlight } from "./sliding-highlight";
import { release, scramble, SECTION_DURATION, setScrambleText, setupHoverScramble, showScrambleText } from "./text-scramble";

// Dynamic Island (TOOLKIT.md): the header, one floating box at the top centre. On a laptop it rests
// as the mini island and opens into the full header on hover or keyboard focus; on a tablet and a
// phone it is always full. Its size is not a tween: two springs hold it (the width and the height,
// the height a little bouncier), and every width, height, position, and opacity is a function of
// them (`island-springs.ts`), so a reversal in the middle of a morph continues with its velocity.
// The markup is the full header, so a page without script is complete.

/** Seconds, as in `DESIGN.md` (Effects): the digits of the section's number roll in this time. */
export const DIGIT_ROLL = 0.3;
const DIGIT_ROLL_EASE = "power3.out";
/** How far a digit travels, in pixels, as it rolls out and in. */
const DIGIT_TRAVEL = 16;
/** The mini island's room, in pixels, round its text: logo, gaps, and the island's right padding. */
const MINI_ROOM = 60 + 8 + 18 + 16;
/** The brand's distance from the island's inside left edge, in pixels, on a laptop. */
const BRAND_LEFT = 14;
/** The scroll-progress line grows in whole cells of this many pixels, inset 8 px each side (`scaleX`). */
const PROGRESS_CELL = 4;
const PROGRESS_INSET = 16;
/** The island on a laptop: 1024 px and wider with a fine pointer; otherwise it is a touch layout. */
const TOUCH = "(max-width: 1023.98px), (pointer: coarse)";
const FINE = "(hover: hover) and (pointer: fine)";
/** The thin band near the middle of the viewport in which a section counts as in view. */
const BAND = "-45% 0px -50% 0px";

/** One place on the page that the island names: a section, or the home position above them. */
export type Position = { id: string; number: string; title: string };

/**
 * Sets up the island on `host`, the `<header>` that holds its markup, for the page's `positions`
 * (the home position first, then each section in page order). Returns the cleanup.
 */
export function setupDynamicIsland(host: HTMLElement, positions: readonly Position[]) {
  const part = <T extends HTMLElement>(name: string) => host.querySelector<T>(`[data-${name}]`)!;
  const wordmark = part("wordmark");
  const mini = part("mini");
  const stage = part("stage");
  const clock = part("clock");
  const tools = part("tools");
  const progress = part("progress");
  const status = part("status");
  const name = part("name");
  const digits = [...host.querySelectorAll<HTMLElement>("[data-digit]")];

  const touchQuery = matchMedia(TOUCH);
  const fineQuery = matchMedia(FINE);
  const springs = { width: createSpring(WIDTH_SPRING), height: createSpring(HEIGHT_SPRING) };
  const all = Object.values(springs);

  // What the page and the visitor say now.
  let touch = touchQuery.matches;
  let dpr = window.devicePixelRatio || 1;
  let miniWidth = 258;
  let touchWidth = 360;
  let shift = 64;
  let hovered = false;
  let focused = false;
  let section = 0;
  let scrolled = 0;
  let shownScale = -1;
  let ticking = false;
  let context: gsap.Context | undefined;
  let key = "";
  let box = { width: 0, height: 0, top: 0 };

  const nameChars = Math.max(...positions.map(({ title }) => title.length));
  const highlight = setupSlidingHighlight(stage);
  const hover = fineQuery.matches ? setupHoverScramble(host, () => context) : () => {};

  // ---- geometry: the widths that depend on text are measured, never guessed (fonts, scaling)
  function measure() {
    dpr = window.devicePixelRatio || 1;
    // The layout changes kind (a laptop window made narrow, a tablet made wide) at the resize, which
    // comes before the media query's own event: it is handled here, once, so the island is never
    // left in one kind's state with the other kind's size.
    const kindChanged = touch !== touchQuery.matches;
    touch = touchQuery.matches;
    if (kindChanged) {
      hovered = focused = false;
      all.forEach(settle);
    }
    // The corner steps, the border, and the shadow are whole device pixels at every display scaling.
    host.style.setProperty("--u", `${onGrid(2, dpr)}px`);
    host.style.setProperty("--sh", `${onGrid(3, dpr)}px`);
    const cell = digits[0].getBoundingClientRect().width || 8;
    name.style.width = `${Math.ceil(nameChars * cell)}px`;
    if (touch) {
      touchWidth = evenLength(Math.floor(Math.min(document.documentElement.clientWidth - 16, 640)), dpr);
      springs.width.x = springs.width.target = 1;
      springs.height.x = springs.height.target = 1;
    } else {
      const clockWidth = Math.ceil(clock.getBoundingClientRect().width);
      const toolsWidth = Math.ceil(tools.getBoundingClientRect().width);
      miniWidth = evenLength(Math.ceil(MINI_ROOM + (nameChars + digits.length) * cell + clockWidth), dpr);
      shift = toolsWidth + 8;
    }
    key = "";
    host.dataset.state = full() ? "full" : "mini";
    host.dataset.ready = "";
    paint();
    if (kindChanged) retarget();
  }

  // ---- the paint: every value is a function of the springs
  const written = new WeakMap<HTMLElement, string>();
  function put(element: HTMLElement, { opacity, x, y }: Look) {
    const o = Math.round(opacity * 1000) / 1000;
    const tx = x ? onGrid(x, dpr) : 0;
    const ty = y ? onGrid(y, dpr) : 0;
    const value = `${o} ${tx} ${ty}`;
    if (written.get(element) === value) return;
    written.set(element, value);
    element.style.opacity = o === 1 ? "" : String(o);
    element.style.transform = tx || ty ? `translate(${tx}px, ${ty}px)` : "";
  }

  function paint() {
    const motion = motionOn();
    // With motion off the size swaps at once and only the contents ease, for about 0.12 s.
    const width = motion ? springs.width.x : springs.width.target;
    const height = motion ? springs.height.x : springs.height.target;
    box = islandBox(width, height, { touch, miniWidth, touchWidth, dpr });
    const next = `${box.width}|${box.height}|${box.top}`;
    if (next !== key) {
      key = next;
      host.style.width = `${box.width}px`;
      host.style.height = `${box.height}px`;
      host.style.top = `${box.top}px`;
      host.style.setProperty("--hc", `${box.height - 2 * onGrid(2, dpr)}px`);
      if (!touch) {
        // The logo's corner on a whole device pixel at every display scaling, as its rows are.
        const corner = (document.documentElement.clientWidth - box.width) / 2 + onGrid(2, dpr) + BRAND_LEFT;
        host.style.setProperty("--bx", `${(onGrid(corner, dpr) - corner).toFixed(3)}px`);
      }
    }
    const look = looks(springs.width.x, touch, shift);
    put(wordmark, look.wordmark);
    put(mini, look.mini);
    put(clock, look.clock);
    put(stage, look.stage);
    put(tools, look.tools);
    // A part that is not shown takes no pointer.
    for (const [element, shown] of [
      [stage, look.stage.opacity > 0.5],
      [tools, look.tools.opacity > 0.5],
    ] as const) {
      const events = shown ? "" : "none";
      if (element.style.pointerEvents !== events) element.style.pointerEvents = events;
    }
    paintProgress();
  }

  // The line is as wide as the island less its inset, and scaled from its left edge to a whole
  // number of cells: `transform` only, as every effect's motion is.
  function paintProgress() {
    const full = box.width - PROGRESS_INSET;
    const cells = Math.round((scrolled * full) / PROGRESS_CELL) * PROGRESS_CELL;
    const scale = full > 0 ? cells / full : 0;
    if (scale === shownScale) return;
    shownScale = scale;
    progress.style.transform = scale ? `scaleX(${scale})` : "";
  }

  // ---- the springs on the engine's ticker, idle at rest
  function frame(_time: number, deltaTime: number) {
    const step = motionOn() ? stepSpring : stepEase;
    const dt = Math.min(MAX_FRAME, deltaTime / 1000);
    all.forEach((spring) => step(spring, dt));
    const rest = all.every(atRest);
    if (rest) all.forEach(settle);
    paint();
    if (rest) {
      stop();
      // The island holds still: the highlight is laid out again.
      highlight.sync();
    }
  }
  // `data-moving` is on the host while the springs run: a reader of the DOM can tell a size that
  // holds still from one that only looks it, in the middle of a frame that took long.
  function start() {
    if (ticking) return;
    ticking = true;
    host.dataset.moving = "";
    gsap.ticker.add(frame);
  }
  function stop() {
    if (!ticking) return;
    ticking = false;
    host.removeAttribute("data-moving");
    gsap.ticker.remove(frame);
  }
  /** The island at its final size at once. */
  function finish() {
    stop();
    all.forEach(settle);
    key = "";
    paint();
    highlight.sync();
  }

  // ---- the targets
  const full = () => touch || hovered || focused;
  function retarget() {
    const open = full() ? 1 : 0;
    springs.width.target = springs.height.target = open;
    host.dataset.state = open ? "full" : "mini";
    start();
  }

  // ---- hover intent and focus
  const timers = { open: 0, shut: 0, focusShut: 0 };
  const fine = () => fineQuery.matches && !touch;
  const beginHover = () => {
    clearTimeout(timers.shut);
    timers.shut = 0;
    if (hovered || timers.open) return;
    timers.open = window.setTimeout(() => {
      timers.open = 0;
      hovered = true;
      retarget();
    }, HOVER_IN * 1000);
  };
  const onPointerEnter = (event: PointerEvent) => {
    if (fine() && event.pointerType !== "touch") beginHover();
  };
  const onPointerLeave = () => {
    clearTimeout(timers.open);
    timers.open = 0;
    if (!hovered || timers.shut) return;
    timers.shut = window.setTimeout(() => {
      timers.shut = 0;
      hovered = false;
      retarget();
    }, HOVER_OUT * 1000);
  };
  const focusIn = (target: Element) => {
    if (!fine() || !target.matches(":focus-visible")) return;
    clearTimeout(timers.focusShut);
    timers.focusShut = 0;
    if (!focused) {
      focused = true;
      retarget();
    }
  };
  const onFocusIn = (event: FocusEvent) => focusIn(event.target as Element);
  const onFocusOut = (event: FocusEvent) => {
    if (event.relatedTarget && host.contains(event.relatedTarget as Node)) return;
    clearTimeout(timers.focusShut);
    timers.focusShut = window.setTimeout(() => {
      timers.focusShut = 0;
      focused = false;
      retarget();
    }, HOVER_OUT * 1000);
  };
  host.addEventListener("pointerenter", onPointerEnter);
  host.addEventListener("pointerleave", onPointerLeave);
  host.addEventListener("focusin", onFocusIn);
  host.addEventListener("focusout", onFocusOut);
  // A pointer already resting on the island, or focus already inside it, when the script arrives
  // sends no event of its own.
  if (fine() && host.matches(":hover")) beginHover();
  if (host.contains(document.activeElement)) focusIn(document.activeElement!);

  // ---- the section in view: the number's digits roll, the name scrambles, a status line says it
  const say = (text: string) => {
    status.textContent = "";
    requestAnimationFrame(() => void (status.textContent = text));
  };
  const setDigits = (number: string) =>
    digits.forEach((cell, at) => {
      const digit = document.createElement("span");
      digit.textContent = number[at];
      cell.replaceChildren(digit);
    });

  function showSection(index: number) {
    if (index === section) return;
    const before = positions[section];
    const next = positions[index];
    const direction = index > section ? 1 : -1;
    const animate = !!context && motionOn();
    section = index;
    digits.forEach((cell, at) => {
      if (before.number[at] === next.number[at]) return;
      const olds = [...cell.children];
      const fresh = document.createElement("span");
      fresh.textContent = next.number[at];
      cell.append(fresh);
      if (!animate) {
        olds.forEach((old) => old.remove());
        return;
      }
      context!.add(() => {
        gsap.fromTo(fresh, { y: direction * DIGIT_TRAVEL }, { y: 0, duration: DIGIT_ROLL, ease: DIGIT_ROLL_EASE });
        olds.forEach((old) => {
          gsap.killTweensOf(old);
          gsap.to(old, { y: -direction * DIGIT_TRAVEL, duration: DIGIT_ROLL, ease: DIGIT_ROLL_EASE, onComplete: () => old.remove() });
        });
      });
    });
    if (animate) scramble(name, { to: next.title, duration: SECTION_DURATION, force: true, context });
    else setScrambleText(name, next.title);
    say(`${next.number} ${next.title}`);
  }

  const links = [...stage.querySelectorAll<HTMLAnchorElement>("nav a")];
  function mark(id: string) {
    const index = Math.max(0, positions.findIndex((position) => position.id === id));
    highlight.set(links.find((link) => link.getAttribute("href") === `#${id}`) ?? null);
    showSection(index);
  }
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) mark(entry.target.id);
      }),
    { rootMargin: BAND },
  );
  positions.forEach(({ id }) => {
    const element = document.getElementById(id);
    if (element) observer.observe(element);
  });

  // ---- the scroll-progress line
  const progressNow = () => {
    const room = document.documentElement.scrollHeight - innerHeight;
    return room > 0 ? clamp(scrollY / room, 0, 1) : 0;
  };
  const onScroll = () => {
    scrolled = progressNow();
    paintProgress();
  };
  const onVisible = () => {
    if (!document.hidden) onScroll();
  };
  addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisible);

  // ---- start
  setDigits(positions[0].number);
  setScrambleText(name, positions[0].title);
  scrolled = progressNow();
  measure();
  void document.fonts.ready.then(measure);
  document.fonts.addEventListener("loadingdone", measure);
  addEventListener("resize", measure);
  const stopWatchingDpr = watchDevicePixelRatio(measure);
  // The media query can change with no resize (a pointer that turns coarse): measure sees the change.
  touchQuery.addEventListener("change", measure);

  // The motion engine's context: a change of the FX switch or of the preference reverts the digit
  // rolls and runs this again, and with motion off the island is at its final size at once.
  const stopSetup = registerSetup(({ anim, ctx }) => {
    context = ctx;
    setDigits(positions[section].number);
    setScrambleText(name, positions[section].title);
    // A scramble the context reverted leaves the text it started from.
    host.querySelectorAll<HTMLElement>("[data-scramble]").forEach(showScrambleText);
    if (!anim) finish();
    return () => {
      context = undefined;
    };
  });

  return () => {
    stopSetup();
    stop();
    highlight.cleanup();
    hover();
    release(name);
    observer.disconnect();
    clearTimeout(timers.open);
    clearTimeout(timers.shut);
    clearTimeout(timers.focusShut);
    host.removeEventListener("pointerenter", onPointerEnter);
    host.removeEventListener("pointerleave", onPointerLeave);
    host.removeEventListener("focusin", onFocusIn);
    host.removeEventListener("focusout", onFocusOut);
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", measure);
    document.removeEventListener("visibilitychange", onVisible);
    document.fonts.removeEventListener("loadingdone", measure);
    touchQuery.removeEventListener("change", measure);
    stopWatchingDpr();
    host.removeAttribute("data-ready");
    host.removeAttribute("data-state");
    host.removeAttribute("data-moving");
    host.removeAttribute("style");
    for (const element of [wordmark, mini, clock, stage, tools]) element.removeAttribute("style");
    progress.removeAttribute("style");
  };
}

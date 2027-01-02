import { evenLength, onGrid, watchDevicePixelRatio } from "./device-pixels";
import { createDrop } from "./island-drop";
import { createField, type FieldFrame, type Pointer, type Tone } from "./island-field";
import {
  atRest,
  clamp,
  createSpring,
  ENTRANCE_SPRING,
  FULL_HEIGHT,
  FULL_WIDTH,
  HEIGHT_SPRING,
  HOVER_IN,
  HOVER_OUT,
  islandBox,
  isFull,
  LIVE_DURATION,
  LIVE_WAIT,
  looks,
  MAX_FRAME,
  MINI_HEIGHT,
  navShift,
  NOT_OPEN,
  settle,
  stateOf,
  stepEase,
  stepSpring,
  targetsOf,
  TOP,
  TOP_TOUCH,
  waitsToShow,
  WIDTH_SPRING,
  type Interaction,
  type Layout,
  type Look,
  type Spring,
} from "./island-springs";
import { onLiveActivity, raiseLiveActivity, type LiveActivity } from "./live-activity";
import { channels, loadPalette } from "./palette";
import { gsap, motionOn, onFailure, registerSetup, whenUncovered } from "./motion-engine";
import { setupSlidingHighlight } from "./sliding-highlight";
import { release, scramble, SECTION_DURATION, setScrambleText, setupHoverScramble, showScrambleText } from "./text-scramble";

// Dynamic Island (DESIGN.md, Effects): the header, one floating box at the top centre. In every window it
// rests as the mini island and opens into the full header: on hover or keyboard focus where the
// window is 768 px wide at least and has a fine pointer that can hover (a laptop's), on a tap or
// keyboard focus in any other (a phone's, a tablet's, any touch screen's). Its
// size is not a tween: springs hold it (the opening and the entrance, each with a width and a height,
// the height a little bouncier, and a live activity, which has a width only), and every width,
// height, position, and opacity is a function of them (`island-springs.ts`), so a reversal in the middle of a morph continues with
// its velocity. It arrives once per load out of a droplet (`island-drop.ts`), a soft dither field
// lives behind its contents (`island-field.ts`), and a live activity reshapes it for a moment, on
// every window (`live-activity.ts`). The markup is the full header, so a page without script is
// complete.

/** Seconds, as in `DESIGN.md` (Effects): the digits of the section's number roll in this time. */
export const DIGIT_ROLL = 0.3;
const DIGIT_ROLL_EASE = "power3.out";
/** How far a digit travels, in pixels, as it rolls out and in. */
const DIGIT_TRAVEL = 16;
/** The mini island's room, in pixels, round its text: logo, gaps, and the island's right padding. */
const MINI_ROOM = 60 + 8 + 18 + 16;
/** The logo's distance from the island's inside left edge, in pixels, in every window. */
const LOGO_LEFT = 14;
/**
 * Where the groups of the full island stand, in pixels from the inside's edges (`island.css`): the
 * brand's box starts `brandLeft` from the left (a touch layout's box holds its own padding), the clock
 * rests `clockRight` from the right and the FX switch `toolsRight`.
 */
const EDGES = {
  laptop: { brandLeft: 14, clockRight: 14, toolsRight: 8 },
  touch: { brandLeft: 0, clockRight: 14, toolsRight: 4 },
} as const;
/** The room between the clock and the FX switch once the clock has moved left of it. */
const CLOCK_SPACE = 14;
/** The scroll-progress line grows in whole cells of this many pixels, inset 8 px each side (`scaleX`). */
const PROGRESS_CELL = 4;
const PROGRESS_INSET = 16;
/** The island opens by a hover in a window 768 px wide at least that has a pointer which is fine and can hover; in any other it opens by a tap. */
const HOVER = "(min-width: 768px) and (hover: hover) and (pointer: fine)";
/** The laptop's layout is 1024 px and wider with no coarse pointer; any other window has the touch layout. */
const LAPTOP = "(min-width: 1024px) and (not (pointer: coarse))";
/** The full island has room for the clock from 900 px. */
const CLOCK = "(min-width: 900px)";
const FINE = "(hover: hover) and (pointer: fine)";
/** The thin band near the middle of the viewport in which a section counts as in view. */
const BAND = "-45% 0px -50% 0px";
/** The droplet lands this far below the middle of the island's resting place, and the island's room round a live line's text: logo side, arrow, right padding. */
const GROUND_BELOW = 5;
const LIVE_ROOM = 60 + 18;
const LIVE_ARROW = 20;
/** Seconds: the fill turns from White to Black as the island takes over, after a short lead. */
const SEED_FADE = 0.34;
const SEED_LEAD = 0.03;
const SEED_EASE = "power2.out";
/** Seconds the island stays shut before it shows an activity that waited for it. */
const RELEASE_DELAY = 0.16;
/** How near the pointer leans the field: pixels beyond the island's edges. */
const LEAN_REACH = { x: 90, y: 70 };

/** One place on the page that the island names: a section, or the home position above them. */
export type Position = { id: string; number: string; title: string };

/**
 * Sets up the island on `host`, the `<header>` that holds its markup, for the page's `positions`
 * (the home position first, then each section in page order). Returns the cleanup.
 */
export function setupDynamicIsland(host: HTMLElement, positions: readonly Position[], dropCanvas: HTMLCanvasElement) {
  const part = <T extends HTMLElement>(name: string) => host.querySelector<T>(`[data-${name}]`)!;
  const opener = part<HTMLButtonElement>("open");
  const brand = part("brand");
  const wordmark = part("wordmark");
  const mini = part("mini");
  const stage = part("stage");
  const clock = part("clock");
  const tools = part("tools");
  const progress = part("progress");
  const status = part("status");
  const name = part("name");
  const liveLine = part("live-line");
  const liveText = part("live-text");
  const digits = [...host.querySelectorAll<HTMLElement>("[data-digit]")];

  const queries = [matchMedia(HOVER), matchMedia(LAPTOP), matchMedia(CLOCK)] as const;
  const [hoverQuery, laptopQuery, clockQuery] = queries;
  const layoutNow = (): Layout => ({ laptop: laptopQuery.matches, keepsClock: clockQuery.matches });
  const springs = {
    width: createSpring(WIDTH_SPRING),
    height: createSpring(HEIGHT_SPRING),
    live: createSpring(WIDTH_SPRING),
    entrance: createSpring(ENTRANCE_SPRING),
    entranceHeight: createSpring(ENTRANCE_SPRING),
  };
  const all: Spring[] = Object.values(springs);

  loadPalette(getComputedStyle(document.documentElement));
  const field = createField(part<HTMLCanvasElement>("field"), { base: channels("black"), red: channels("red"), redLight: channels("redLight") });
  const drop = createDrop(dropCanvas);

  // What the page and the visitor say now.
  let layout = layoutNow();
  let tap = !hoverQuery.matches;
  let dpr = window.devicePixelRatio || 1;
  let miniWidth = 258;
  let fullWidth = FULL_WIDTH;
  let liveWidth = 300;
  let shift = 64;
  // What opens the island: a hovering pointer, the keyboard's focus, a tap on the mini island (until a
  // choice, a tap outside, or Escape).
  const interaction: Interaction = { ...NOT_OPEN };
  let liveOn = false;
  // The entrance plays once per load: `entering` from its start to the island taking over, `entered` after.
  let entering = false;
  let entered = false;
  let seedTween: gsap.core.Tween | undefined;
  // An activity that arrived while the island was open waits to be shown once it has shut.
  let pending: (Required<LiveActivity> & { at: number }) | null = null;
  let section = 0;
  let scrolled = 0;
  let shownScale = -1;
  let ticking = false;
  let context: gsap.Context | undefined;
  let key = "";
  let box = { width: 0, height: 0, top: 0 };
  const pointer = { x: 0, y: 0, inside: false, type: "mouse" };

  const nameChars = Math.max(...positions.map(({ title }) => title.length));
  const highlight = setupSlidingHighlight(stage);
  const hover = matchMedia(FINE).matches ? setupHoverScramble(host, () => context) : () => {};

  // ---- geometry: the widths that depend on text are measured, never guessed (fonts, scaling)
  function measure() {
    dpr = window.devicePixelRatio || 1;
    // The layout changes (a laptop window made narrow, a tablet made wide) at the resize, which comes
    // before the media query's own event: it is handled here, once, so the island is never left in
    // one layout's state with the other layout's size.
    const now = layoutNow();
    const opensByTap = !hoverQuery.matches;
    const changed = layout.laptop !== now.laptop || tap !== opensByTap;
    layout = now;
    tap = opensByTap;
    if (changed) {
      Object.assign(interaction, NOT_OPEN);
      retarget();
      all.forEach(settle);
    }
    // The corner steps, the border, and the shadow are whole device pixels at every display scaling.
    const u = onGrid(2, dpr);
    host.style.setProperty("--u", `${u}px`);
    host.style.setProperty("--sh", `${onGrid(3, dpr)}px`);
    const cell = digits[0].getBoundingClientRect().width || 8;
    name.style.width = `${Math.ceil(nameChars * cell)}px`;
    fullWidth = layout.laptop ? FULL_WIDTH : evenLength(Math.floor(Math.min(document.documentElement.clientWidth - 16, FULL_WIDTH)), dpr);
    const clockBox = clock.getBoundingClientRect();
    const toolsWidth = Math.ceil(tools.getBoundingClientRect().width);
    // The mini island is as wide as its text (never wider than the window lets it be).
    miniWidth = Math.min(evenLength(Math.ceil(MINI_ROOM + (nameChars + digits.length) * cell + Math.ceil(clockBox.width)), dpr), fullWidth);
    const edges = layout.laptop ? EDGES.laptop : EDGES.touch;
    shift = edges.toolsRight + toolsWidth + CLOCK_SPACE - edges.clockRight;
    // The navigation is centred in the free space between the left group (the logo and the wordmark)
    // and the right group (the clock and the switch, or the switch alone where the full island has no
    // clock), not in the island.
    const inside = fullWidth - 2 * u;
    const left = edges.brandLeft + brand.getBoundingClientRect().width;
    const right = inside - (layout.keepsClock ? edges.clockRight + shift + clockBox.width : edges.toolsRight + tools.getBoundingClientRect().width);
    const navX = onGrid(navShift(left, right, inside), dpr);
    if (`${navX}px` !== host.style.getPropertyValue("--nx")) {
      host.style.setProperty("--nx", `${navX}px`);
      highlight.sync();
    }
    // The live line's width is measured from its text, and the field covers the full island.
    showLine(liveText.textContent ?? "", liveLine.hasAttribute("data-icon"));
    field.resize(fullWidth, FULL_HEIGHT, dpr);
    key = "";
    host.dataset.state = stateOf(liveOn, interaction);
    host.dataset.ready = "";
    paint();
    if (entered && motionOn()) field.drawNow(box.width, box.height);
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
    element.style.opacity = String(o);
    element.style.transform = tx || ty ? `translate(${tx}px, ${ty}px)` : "";
  }

  function paint() {
    const motion = motionOn();
    // With motion off the size swaps at once and only the contents ease, for about 0.12 s.
    const size = (spring: Spring) => (motion ? spring.x : spring.target);
    box = islandBox(
      {
        width: size(springs.width),
        height: size(springs.height),
        live: size(springs.live),
        entrance: size(springs.entrance),
        entranceHeight: size(springs.entranceHeight),
      },
      // With motion off a live activity shows its text in the width the island rests at.
      {
        laptop: layout.laptop,
        miniWidth,
        fullWidth,
        liveWidth: motion ? liveWidth : miniWidth,
        dpr,
      },
    );
    const next = `${box.width}|${box.height}|${box.top}`;
    if (next !== key) {
      key = next;
      host.style.width = `${box.width}px`;
      host.style.height = `${box.height}px`;
      host.style.top = `${box.top}px`;
      host.style.setProperty("--hc", `${box.height - 2 * onGrid(2, dpr)}px`);
      // The logo's corner on a whole device pixel at every display scaling, as its rows are.
      const corner = (document.documentElement.clientWidth - box.width) / 2 + onGrid(2, dpr) + LOGO_LEFT;
      host.style.setProperty("--bx", `${(onGrid(corner, dpr) - corner).toFixed(3)}px`);
    }
    const look = looks({ width: springs.width.x, live: springs.live.x, entrance: springs.entrance.x }, layout.keepsClock, shift);
    put(brand, look.brand);
    put(wordmark, look.wordmark);
    put(mini, look.mini);
    put(clock, look.clock);
    put(stage, look.stage);
    put(tools, look.tools);
    put(liveLine, look.live);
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
  // `data-moving` is on the host while the springs run or the droplet has yet to hand over to the
  // island: a reader of the DOM can tell a size that holds still from one that only looks it, in the
  // middle of a frame that took long.
  const markMoving = () => host.toggleAttribute("data-moving", ticking || entering);
  function start() {
    if (ticking) return;
    ticking = true;
    markMoving();
    gsap.ticker.add(frame);
  }
  function stop() {
    if (!ticking) return;
    ticking = false;
    markMoving();
    gsap.ticker.remove(frame);
  }

  // ---- the entrance: a droplet, then the swell. Once per load, at the signal of the page opening.
  const restTop = () => (layout.laptop ? TOP : TOP_TOUCH);
  /** The island takes over, White, out of the seed cell the droplet squared up into, and its fill turns Black. */
  function arrive() {
    entering = false;
    entered = true;
    host.dataset.in = "";
    retarget();
    markMoving();
    field.drawNow(box.width, box.height);
    syncField();
    // A pointer that rested where the island appears sent no event.
    if (!tap && host.matches(":hover")) beginHover();
    const turn = () => {
      seedTween = gsap.to(host, {
        "--seed": 0,
        duration: SEED_FADE,
        delay: SEED_LEAD,
        ease: SEED_EASE,
        onComplete: () => {
          host.style.removeProperty("--seed");
          seedTween = undefined;
        },
      });
    };
    if (context) context.add(turn);
    else host.style.removeProperty("--seed");
  }
  function enter() {
    entering = true;
    host.style.setProperty("--seed", "1");
    markMoving();
    const centre = restTop() + MINI_HEIGHT / 2;
    drop.play({ groundY: centre + GROUND_BELOW, centerY: centre, onSwell: arrive });
  }
  /** The island at its final size at once: no droplet, and an entrance cut short is over. */
  function finish() {
    drop.kill();
    seedTween?.kill();
    seedTween = undefined;
    host.style.removeProperty("--seed");
    entering = false;
    entered = true;
    host.dataset.in = "";
    retarget();
    stop();
    all.forEach(settle);
    key = "";
    paint();
    markMoving();
    highlight.sync();
    syncField();
  }

  // ---- the targets (`island-springs.ts` says what each state is)
  const full = () => isFull(interaction);
  function retarget() {
    const { open, live } = targetsOf(liveOn, interaction);
    springs.width.target = springs.height.target = open;
    springs.live.target = live;
    springs.entrance.target = springs.entranceHeight.target = entered ? 1 : 0;
    host.dataset.state = stateOf(liveOn, interaction);
    opener.setAttribute("aria-expanded", String(full()));
    start();
  }

  // ---- hover intent and focus
  const timers = { open: 0, shut: 0, focusShut: 0, live: 0, release: 0 };
  const beginHover = () => {
    clearTimeout(timers.shut);
    timers.shut = 0;
    if (interaction.hovered || timers.open) return;
    timers.open = window.setTimeout(() => {
      timers.open = 0;
      interaction.hovered = true;
      retarget();
    }, HOVER_IN * 1000);
  };
  const onPointerEnter = (event: PointerEvent) => {
    if (!tap && event.pointerType !== "touch") beginHover();
  };
  const onPointerLeave = () => {
    clearTimeout(timers.open);
    timers.open = 0;
    if (!interaction.hovered || timers.shut) return;
    timers.shut = window.setTimeout(() => {
      timers.shut = 0;
      interaction.hovered = false;
      retarget();
      releasePending();
    }, HOVER_OUT * 1000);
  };
  // Set while a script moves the focus itself, which opens nothing.
  let moving = false;
  const focusIn = (target: Element) => {
    if (moving || !target.matches(":focus-visible")) return;
    clearTimeout(timers.focusShut);
    timers.focusShut = 0;
    if (!interaction.focused) {
      interaction.focused = true;
      retarget();
    }
  };
  const onFocusIn = (event: FocusEvent) => focusIn(event.target as Element);
  const onFocusOut = (event: FocusEvent) => {
    if (event.relatedTarget && host.contains(event.relatedTarget as Node)) return;
    clearTimeout(timers.focusShut);
    timers.focusShut = window.setTimeout(() => {
      timers.focusShut = 0;
      interaction.focused = false;
      retarget();
      releasePending();
    }, HOVER_OUT * 1000);
  };

  // ---- a tap: where the island opens by one, the mini island is one control that opens it, and it
  // shuts at a choice, a tap outside, Escape, or a tap on the FX switch. Each is a plain event on the
  // host or the page.
  /** Shuts the island at once, whatever opened it, and shows an activity that waited. */
  function shut() {
    clearTimeout(timers.open);
    clearTimeout(timers.shut);
    clearTimeout(timers.focusShut);
    timers.open = timers.shut = timers.focusShut = 0;
    if (!full()) return;
    Object.assign(interaction, NOT_OPEN);
    retarget();
    releasePending();
  }
  const onClick = (event: MouseEvent) => {
    if (!tap) return;
    const target = event.target as Element;
    if (target.closest("[data-open]")) {
      if (full()) shut();
      else {
        interaction.opened = true;
        retarget();
      }
    } else if (target.closest("a, .fx-switch")) {
      // A section or the top chosen, or the FX switch pressed: the island shuts, and the switch's own
      // activity (`FX on`, `FX off`) is then shown at once.
      shut();
    }
  };
  const onPointerDown = (event: PointerEvent) => {
    if (tap && interaction.opened && !host.contains(event.target as Node)) shut();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !tap || !full()) return;
    const inside = host.contains(document.activeElement);
    shut();
    // Focus that was inside stays on the island's one control, which opens nothing as it receives it.
    if (inside) {
      moving = true;
      opener.focus({ preventScroll: true });
      moving = false;
    }
  };
  host.addEventListener("click", onClick);
  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("keydown", onKeyDown);

  host.addEventListener("pointerenter", onPointerEnter);
  host.addEventListener("pointerleave", onPointerLeave);
  host.addEventListener("focusin", onFocusIn);
  host.addEventListener("focusout", onFocusOut);
  // A pointer already resting on the island, or focus already inside it, when the script arrives
  // sends no event of its own.
  if (!tap && host.matches(":hover")) beginHover();
  if (host.contains(document.activeElement)) focusIn(document.activeElement!);

  // ---- the section in view: the number's digits roll, the name scrambles, a status line says it
  const say = (text: string) => {
    status.textContent = "";
    requestAnimationFrame(() => void (status.textContent = text));
  };
  const toneOf = ({ id }: Position): Tone => (id === "projects" || id === "contacts" ? id : "hero");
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
    field.setTone(toneOf(next), !animate);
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

  // ---- live activities: any part of the page raises one as a DOM event on the root
  /** Puts a line in the live line and measures the island's width for it, from its text. */
  function showLine(text: string, icon: boolean) {
    liveText.textContent = text;
    liveLine.toggleAttribute("data-icon", icon);
    const width = Math.ceil(liveText.getBoundingClientRect().width);
    liveWidth = evenLength(LIVE_ROOM + width + (icon ? LIVE_ARROW : 0), dpr);
  }
  function activity({ text, icon }: Required<LiveActivity>, queued = false) {
    say(text);
    // Before the island has arrived there is nothing to reshape: the status line has said it.
    if (!entered) return;
    if (!queued) field.ripple();
    // An activity waits while the island is open, and shows once it has shut.
    if (waitsToShow(interaction)) {
      pending = { text, icon, at: performance.now() };
      return;
    }
    pending = null;
    showLine(text, icon);
    liveOn = true;
    host.toggleAttribute("data-activity", true);
    clearTimeout(timers.live);
    timers.live = window.setTimeout(() => {
      liveOn = false;
      host.toggleAttribute("data-activity", false);
      retarget();
    }, LIVE_DURATION * 1000);
    retarget();
  }
  /** Called once the island has shut: shows the activity that waited, unless it waited more than 8 s. */
  function releasePending() {
    const waiting = pending;
    if (!waiting || full()) return;
    pending = null;
    if (performance.now() - waiting.at >= LIVE_WAIT * 1000) return;
    clearTimeout(timers.release);
    timers.release = window.setTimeout(() => {
      if (!full()) activity(waiting, true);
    }, RELEASE_DELAY * 1000);
  }
  const stopLiveActivities = onLiveActivity(document.documentElement, activity);

  // ---- the field: about 22 frames a second, on the ticker only while it has something to draw
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.type = event.pointerType;
    pointer.inside = true;
  };
  const onPointerOut = () => void (pointer.inside = false);
  addEventListener("pointermove", onPointerMove, { passive: true });
  addEventListener("blur", onPointerOut);
  document.documentElement.addEventListener("pointerleave", onPointerOut);
  // One frame object and one pointer object, rewritten every frame: the loop creates nothing per frame.
  const lean: Pointer = { x: 0, y: 0 };
  const fieldState: FieldFrame = { morphing: false, pointer: null, width: 0, height: 0 };
  /** The pointer from the island's centre when it is a mouse near enough to lean the field. */
  function nearPointer(): Pointer | null {
    if (tap || !pointer.inside || pointer.type !== "mouse") return null;
    lean.x = pointer.x - document.documentElement.clientWidth / 2;
    lean.y = pointer.y - (box.top + box.height / 2);
    return Math.abs(lean.x) < box.width / 2 + LEAN_REACH.x && Math.abs(lean.y) < box.height / 2 + LEAN_REACH.y ? lean : null;
  }
  const fieldFrame = (_time: number, deltaTime: number) => {
    fieldState.morphing = ticking;
    fieldState.pointer = nearPointer();
    fieldState.width = box.width;
    fieldState.height = box.height;
    field.tick(deltaTime / 1000, fieldState);
  };
  let fieldRuns = false;
  /** The field is on the ticker only while the island has arrived, motion is on, and the tab is visible. */
  function syncField() {
    const run = entered && motionOn() && !document.hidden;
    if (run === fieldRuns) return;
    fieldRuns = run;
    if (run) gsap.ticker.add(fieldFrame);
    else gsap.ticker.remove(fieldFrame);
  }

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
    syncField();
    if (!document.hidden) onScroll();
  };
  addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisible);

  // ---- start
  // The failsafe in `island.css` shows the island whole after 3 s when the script has not measured it
  // by then. An island the visitor already sees is never hidden again to play a droplet: it takes
  // its final size at once (the page's own loader hides it behind its cover, which is no failsafe).
  const shownByFailsafe = motionOn() && !document.documentElement.hasAttribute("data-loader") && getComputedStyle(host).visibility === "visible";
  if (shownByFailsafe) host.dataset.in = "";
  setDigits(positions[0].number);
  setScrambleText(name, positions[0].title);
  scrolled = progressNow();
  measure();
  void document.fonts.ready.then(measure);
  document.fonts.addEventListener("loadingdone", measure);
  addEventListener("resize", measure);
  const stopWatchingDpr = watchDevicePixelRatio(measure);
  // The media query can change with no resize (a pointer that turns coarse): measure sees the change.
  queries.forEach((query) => query.addEventListener("change", measure));

  // The motion engine's context: a change of the FX switch or of the preference reverts the digit
  // rolls and runs this again, and with motion off the island is at its final size at once.
  let motionWas: boolean | undefined;
  const stopSetup = registerSetup(({ anim, ctx }) => {
    context = ctx;
    setDigits(positions[section].number);
    setScrambleText(name, positions[section].title);
    // A scramble the context reverted leaves the text it started from.
    host.querySelectorAll<HTMLElement>("[data-scramble]").forEach(showScrambleText);
    field.setStill(!anim);
    // The droplet plays once per load, when the page is open and the loader's cover is gone (the page
    // opens in the middle of the dive, with the island still hidden); an entrance cut short by the FX
    // switch is over, and one that played is never played again.
    let stopWaiting = () => {};
    if (!anim || shownByFailsafe) finish();
    else if (!entered && !entering)
      stopWaiting = whenUncovered(() => {
        if (!entered && !entering) enter();
      });
    syncField();
    // Motion turned off or on after the page opened, by the FX switch or by the system's preference,
    // is said as a live activity like any other.
    if (motionWas !== undefined && motionWas !== anim) raiseLiveActivity({ text: anim ? "FX on" : "FX off" });
    motionWas = anim;
    return () => {
      stopWaiting();
      context = undefined;
    };
  });
  // After an uncaught error the island shows at its final size, with the page's units.
  const stopFailure = onFailure(finish);

  return () => {
    stopSetup();
    stopFailure();
    stopLiveActivities();
    stop();
    drop.kill();
    seedTween?.kill();
    if (fieldRuns) gsap.ticker.remove(fieldFrame);
    fieldRuns = false;
    removeEventListener("pointermove", onPointerMove);
    removeEventListener("blur", onPointerOut);
    document.documentElement.removeEventListener("pointerleave", onPointerOut);
    highlight.cleanup();
    hover();
    release(name);
    observer.disconnect();
    clearTimeout(timers.open);
    clearTimeout(timers.shut);
    clearTimeout(timers.focusShut);
    clearTimeout(timers.live);
    clearTimeout(timers.release);
    host.removeEventListener("click", onClick);
    document.removeEventListener("pointerdown", onPointerDown, true);
    document.removeEventListener("keydown", onKeyDown);
    host.removeEventListener("pointerenter", onPointerEnter);
    host.removeEventListener("pointerleave", onPointerLeave);
    host.removeEventListener("focusin", onFocusIn);
    host.removeEventListener("focusout", onFocusOut);
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", measure);
    document.removeEventListener("visibilitychange", onVisible);
    document.fonts.removeEventListener("loadingdone", measure);
    queries.forEach((query) => query.removeEventListener("change", measure));
    stopWatchingDpr();
    for (const attribute of ["data-ready", "data-state", "data-moving", "data-in", "data-activity", "style"]) host.removeAttribute(attribute);
    for (const element of [brand, wordmark, mini, clock, stage, tools, liveLine]) element.removeAttribute("style");
    opener.setAttribute("aria-expanded", "false");
    progress.removeAttribute("style");
  };
}

import { gsap } from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { FX_KEY, ownFailure, type Failure } from "./pre-paint";
import { stepFor, type Step } from "./replay";

// Text Scramble (DESIGN.md, Effects) is built on this plugin: 4 kB compressed, registered with the core
// because the island's section name and its labels scramble on any device. SplitText (3.6 kB
// compressed) is registered with it, because the hero's tagline splits the moment the page opens;
// ScrollTrigger is the one plugin that waits (`onView`).
gsap.registerPlugin(ScrambleTextPlugin, SplitText);

export { gsap, SplitText };

// The one owner of motion state (CLAUDE.md, Code conventions). The root element's `data-fx` holds the
// visitor's choice and `data-motion` what the page does; `pre-paint.ts` sets both before first paint
// and this module keeps them true afterwards. No other module reads the reduced-motion preference
// or the FX switch.

const REDUCED = "(prefers-reduced-motion: reduce)";
const root = () => document.documentElement;

export type MotionState = {
  /** The visitor's choice on the FX switch. */
  fx: boolean;
  /** The reduced-motion preference, which overrides the choice without changing it. */
  reduced: boolean;
};

/** What the server renders: FX on, which is the state of a first visit. */
export const serverMotionState: MotionState = { fx: true, reduced: false };

let state = serverMotionState;
const listeners = new Set<() => void>();
let watching = false;

/** The current state; the same object until something changes, as `useSyncExternalStore` needs. */
export function getMotionState(): MotionState {
  const next = { fx: root().dataset.fx !== "off", reduced: matchMedia(REDUCED).matches };
  if (next.fx !== state.fx || next.reduced !== state.reduced) state = next;
  return state;
}

/** Whether the page animates now. */
export const motionOn = () => {
  const { fx, reduced } = getMotionState();
  return fx && !reduced;
};

const syncRoot = () => root().setAttribute("data-motion", motionOn() ? "on" : "off");
const notify = () => listeners.forEach((listener) => listener());

export function subscribeMotion(listener: () => void) {
  listeners.add(listener);
  if (!watching) {
    watching = true;
    // The preference can change while the page is open.
    matchMedia(REDUCED).addEventListener("change", () => {
      syncRoot();
      notify();
    });
  }
  return () => void listeners.delete(listener);
}

/** The FX switch: stores the choice, shows it on the root, and runs every setup again. */
export function setFx(on: boolean) {
  try {
    localStorage.setItem(FX_KEY, on ? "on" : "off");
  } catch {
    // Storage is blocked: the choice holds until the page closes.
  }
  root().setAttribute("data-fx", on ? "on" : "off");
  syncRoot();
  gsap.matchMediaRefresh();
  notify();
}

// ---- what has been shown, and every unit's way to show it at once

const played = new Set<string>();
const finals = new Set<() => void>();
// After an uncaught error nothing may wait hidden or return to its start state again.
let failed = false;

/** Runs every unit's final-state function, so nothing is left hidden. */
function bail() {
  failed = true;
  finals.forEach((final) => {
    try {
      final();
    } catch {
      // Keep going: the other units still have to show themselves.
    }
  });
}

/**
 * Registers a part that is not a unit (the island) to show its final state after an uncaught error,
 * with the units'. Returns what removes it.
 */
export function onFailure(final: () => void) {
  finals.add(final);
  return () => void finals.delete(final);
}

let guarded = false;
function guard() {
  if (guarded) return;
  guarded = true;
  // From here the engine shows the final states itself; until now `pre-paint.ts` was the failsafe.
  root().setAttribute("data-engine", "");
  // Only an uncaught error in the page's own code: one from a script another party inserted changes nothing.
  addEventListener("error", (event: Failure) => {
    if (ownFailure(event, location.origin)) bail();
  });
  addEventListener("unhandledrejection", bail);
}

export type Unit = {
  readonly host: HTMLElement;
  /** Whether this unit has been shown at least once in this page load. */
  readonly shown: boolean;
  /** `wait` under the CSS start state, `run` while it plays, `done` once it shows its final state. */
  readonly state: "wait" | "run" | "done";
  /** Shows the finished look at once. Safe to call again. */
  final(): void;
  /** Marks the host as playing, which ends its CSS start state. */
  begin(): void;
  /** Returns the unit to its hidden start state, as if it had not played; it stays remembered as shown. */
  reset(): void;
  /** Removes the unit's hooks. */
  dispose(): void;
};

/**
 * An animated unit: a host element with a name. Its final state runs, besides at the end of its
 * entrance, when motion is off, on `focusin` inside it, when it is reached at speed, and on an
 * uncaught error. `finish` undoes whatever the entrance did to the unit's parts, and stops the
 * entrance if it is still running; it is told whether the unit is going to its final state (`true`)
 * or back to its start state (`false`). The host carries `data-entrance`: absent while it waits (the CSS
 * start state), `run` while it plays, `done` after.
 */
export function createUnit(name: string, host: HTMLElement, finish: (done: boolean) => void): Unit {
  guard();
  host.dataset.unit = name;
  const unit: Unit = {
    host,
    get shown() {
      return played.has(name);
    },
    get state() {
      return (host.dataset.entrance as Unit["state"] | undefined) ?? "wait";
    },
    begin() {
      host.dataset.entrance = "run";
    },
    final() {
      finish(true);
      host.dataset.entrance = "done";
      played.add(name);
    },
    reset() {
      finish(false);
      delete host.dataset.entrance;
    },
    dispose() {
      finals.delete(unit.final);
      host.removeEventListener("focusin", unit.final);
      // A unit cut short while playing waits again, under its CSS start state.
      if (unit.state === "run") unit.reset();
    },
  };
  finals.add(unit.final);
  host.addEventListener("focusin", unit.final);
  return unit;
}

// ---- setups

export type SetupArgs = {
  /** Whether motion is on: no reduced-motion preference and the FX switch on. */
  anim: boolean;
  /** The context every tween and trigger of a play must be made inside, through `ctx.add`. */
  ctx: gsap.Context;
};

// While the loader runs, the root carries `data-loader` (set by `pre-paint.ts`) and the page behind
// it is closed: no setup starts, so no entrance plays unseen. `data-loader` is `on` while the film
// plays and `dive` while the camera goes through the logo. The loader opens the page in the middle
// of the dive, so the hero arrives as the camera does, and takes the cover away at its end; when
// motion goes off, an uncaught error, or the failsafe shows every final state, it does both at once.

let opened = false;

/** Whether the page is open: the loader has opened it, is gone, or was never due. */
export const pageOpen = () => opened || !root().hasAttribute("data-loader");

/** Whether the dive has begun, or the page is open: the background's clock for its first shooting star starts here. */
export const diveBegun = () => root().getAttribute("data-loader") !== "on";

/** The film is over and the camera starts into the logo: the page starts to show, and stays closed. */
export function beginDive() {
  if (!pageOpen()) root().setAttribute("data-loader", "dive");
}

/** A dive cut short before the page opened, the loader waiting to play again: the cover is whole again. */
export function cancelDive() {
  if (root().getAttribute("data-loader") === "dive") root().setAttribute("data-loader", "on");
}

const waitingForPage = new Set<() => void>();

/**
 * Runs the first of the waiting starts now and each further one in a task of its own, in the order
 * they were added, taking each from the set as its turn comes. The page opens in the middle of the
 * dive, and all of the setups in one task would stop it for a frame or several.
 */
export function oneByOne(waiting: Set<() => void>) {
  const [start] = waiting;
  if (!start) return;
  waiting.delete(start);
  start();
  if (waiting.size) setTimeout(() => oneByOne(waiting));
}

/** Opens the page: the setups that waited for it start, in the order they were registered. */
export function openPage() {
  opened = true;
  oneByOne(waitingForPage);
}

const waitingForCover = new Set<() => void>();

/** Opens the page, if it is not open, and takes the loader's cover away. */
export function uncover() {
  openPage();
  root().removeAttribute("data-loader");
  const waiting = [...waitingForCover];
  waitingForCover.clear();
  waiting.forEach((run) => run());
}

/** Runs `run` once the loader's cover is gone, at once if it is. Returns what takes it back. */
export function whenUncovered(run: () => void) {
  if (root().hasAttribute("data-loader")) waitingForCover.add(run);
  else run();
  return () => void waitingForCover.delete(run);
}

/**
 * Registers an effect's setup. It runs now and again each time the FX switch or the preference
 * changes; GSAP reverts what the previous run made first. Returns the cleanup to call on unmount.
 * The first run waits until the page is open, unless the setup is `early`, as the loader's own is.
 */
export function registerSetup(setup: (args: SetupArgs) => void | (() => void), { early = false } = {}) {
  const media = gsap.matchMedia();
  const start = () =>
    media.add({ reduce: REDUCED, ok: "(prefers-reduced-motion: no-preference)" }, (ctx) =>
      setup({ anim: !!ctx.conditions?.ok && root().dataset.fx !== "off", ctx }),
    );
  if (early || pageOpen()) start();
  else waitingForPage.add(start);
  return () => {
    waitingForPage.delete(start);
    media.revert();
  };
}

// ---- entrances on scroll

const inViewport = (element: Element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < innerHeight;
};

// A trigger that fires after a jump of nearly half a screen in one scroll event (an anchor link, a
// scrollbar drag), or at a high speed (a fast flick), means its unit has been scrolled past: it
// shows its final state instead of playing.
let jumpedAt = -Infinity;
let watchingScroll = false;
function watchScroll() {
  if (watchingScroll) return;
  watchingScroll = true;
  let lastY = scrollY;
  addEventListener(
    "scroll",
    () => {
      if (Math.abs(scrollY - lastY) > innerHeight * 0.45) jumpedAt = performance.now();
      lastY = scrollY;
    },
    { passive: true },
  );
}
const fastJump = (trigger: ScrollTrigger) =>
  performance.now() - jumpedAt < 150 || Math.abs(trigger.getVelocity()) > 2200;

export type ViewUnit = {
  unit: Unit;
  /** Plays the entrance; `index` is the place among the units that arrived together. */
  play(index: number): void;
};

/** Scrolling down, a unit arrives when its top reaches this share of the viewport. */
const REACH = 0.88;
/** Scrolling up, it arrives when its bottom reaches this share. */
const REACH_UP = 0.12;

// The first screen needs GSAP's core and the small ScrambleTextPlugin, and no scroll plugin, so ScrollTrigger (18 kB compressed) is fetched
// after the page has settled: at the first scroll, key press, or touch, or after a pause if the
// visitor does nothing. It is the engine's only dynamic import.
const SETTLE = 2500;
let scrollTrigger: Promise<typeof ScrollTrigger> | undefined;
let loaded: typeof ScrollTrigger | undefined;
function loadScrollTrigger() {
  scrollTrigger ??= import("gsap/ScrollTrigger").then(({ ScrollTrigger: plugin }) => {
    gsap.registerPlugin(plugin);
    loaded = plugin;
    return plugin;
  });
  return scrollTrigger;
}

function whenSettled(run: () => void) {
  const events = ["scroll", "wheel", "touchstart", "keydown", "pointerdown"] as const;
  let timer = 0;
  const go = () => {
    events.forEach((name) => removeEventListener(name, go));
    clearTimeout(timer);
    run();
  };
  events.forEach((name) => addEventListener(name, go, { passive: true, once: true }));
  timer = window.setTimeout(go, SETTLE);
  return () => {
    events.forEach((name) => removeEventListener(name, go));
    clearTimeout(timer);
  };
}

/**
 * Plays each unit each time it comes into view (`DESIGN.md`, Motion, Replay): scrolling down, when
 * its top reaches 88% of the viewport; scrolling up, when its bottom reaches 12%. Once wholly out of
 * view a unit returns to its hidden start state, so nothing vanishes in sight, and one reached in a
 * jump shows its final state instead of playing. `replay.ts` holds the rules.
 *
 * Call it inside the setup's context. When the setup runs again, after the FX switch or the
 * preference came back, what is in view keeps its final state and the rest returns to its start
 * state. It returns what to call when the setup ends.
 */
export function onView(ctx: gsap.Context, units: ViewUnit[]) {
  watchScroll();
  const startedAt = performance.now();
  const byElement = new Map<Element, ViewUnit>(units.map((view) => [view.unit.host, view]));

  const apply = (view: ViewUnit, step: Step, place = 0) => {
    // After an uncaught error everything shows and stays shown.
    if (failed) {
      if (step === "play" || step === "final") view.unit.final();
      return;
    }
    if (step === "play") view.play(place);
    else if (step === "final") view.unit.final();
    else if (step === "reset") view.unit.reset();
  };

  /** Takes stock of every unit where the page stands now. */
  const stock = (mode: { setup: boolean; jumped: boolean }) => {
    let place = 0;
    for (const view of units) {
      const { host } = view.unit;
      const step = stepFor(
        view.unit,
        { inViewport: inViewport(host), pastLine: host.getBoundingClientRect().top <= innerHeight * REACH },
        mode,
      );
      apply(view, step, step === "play" ? place++ : 0);
    }
  };
  stock({ setup: true, jumped: false });

  const arm = (plugin: typeof ScrollTrigger) => {
    const elements = units.map((view) => view.unit.host);
    // The trigger says its line was reached, so `pastLine` holds even where the page's end clamps it.
    const enter = (reached: Element[], triggers: ScrollTrigger[]) => {
      const jumped = fastJump(triggers[0]);
      reached.forEach((element, place) => {
        const view = byElement.get(element);
        if (view) {
          apply(view, stepFor(view.unit, { inViewport: inViewport(element), pastLine: true }, { setup: false, jumped }), place);
        }
      });
    };
    const leave = (gone: Element[]) => {
      gone.forEach((element) => {
        const view = byElement.get(element);
        if (view) apply(view, "reset");
      });
    };
    ctx.add(() => {
      // Clamped, so a unit near either end of the page still reaches its line.
      plugin.batch(elements, {
        start: `clamp(top ${REACH * 100}%)`,
        end: `clamp(bottom ${REACH_UP * 100}%)`,
        interval: 0.04,
        batchMax: 8,
        onEnter: enter,
        onEnterBack: enter,
      });
      // Wholly out of view, below or above: the viewport's edges are this trigger's lines.
      plugin.batch(elements, { start: "top bottom", end: "bottom top", onLeave: leave, onLeaveBack: leave });
    });
  };

  let ended = false;
  let stopWaiting = () => {};
  if (loaded) arm(loaded);
  else {
    stopWaiting = whenSettled(() => {
      void loadScrollTrigger().then((plugin) => {
        if (ended) return;
        // The page may have moved while the plugin loaded.
        stock({ setup: false, jumped: jumpedAt > startedAt });
        arm(plugin);
      });
    });
  }
  return () => {
    ended = true;
    stopWaiting();
  };
}

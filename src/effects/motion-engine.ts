import { gsap } from "gsap";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { FX_KEY } from "./pre-paint";

export { gsap };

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

/** Runs every unit's final-state function, so nothing is left hidden. */
function bail() {
  finals.forEach((final) => {
    try {
      final();
    } catch {
      // Keep going: the other units still have to show themselves.
    }
  });
}

let guarded = false;
function guard() {
  if (guarded) return;
  guarded = true;
  // From here the engine shows the final states itself; until now `pre-paint.ts` was the failsafe.
  root().setAttribute("data-engine", "");
  addEventListener("error", bail);
  addEventListener("unhandledrejection", bail);
}

export type Unit = {
  /** Shows the finished look at once. Safe to call again. */
  final(): void;
  /** Marks the host as playing, which ends its CSS start state. */
  begin(): void;
  /** Whether this unit has been shown already in this visit. */
  readonly shown: boolean;
};

/**
 * An animated unit: a host element with a name. Its final state runs, besides at the end of its
 * entrance, when motion is off, on `focusin` inside it, when it is scrolled past, and on an
 * uncaught error. `finish` undoes whatever the entrance did to the unit's parts. The host carries
 * `data-entrance`: absent while it waits (the CSS start state), `run` while it plays, `done` after.
 * The returned `dispose` removes the unit's hooks.
 */
export function createUnit(name: string, host: HTMLElement, finish: () => void): Unit & { dispose(): void } {
  guard();
  host.dataset.unit = name;
  const unit = {
    get shown() {
      return played.has(name);
    },
    begin() {
      host.dataset.entrance = "run";
    },
    final() {
      finish();
      host.dataset.entrance = "done";
      played.add(name);
    },
    dispose() {
      finals.delete(unit.final);
      host.removeEventListener("focusin", unit.final);
      // A unit cut short while playing waits again, under its CSS start state.
      if (!played.has(name)) delete host.dataset.entrance;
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

/**
 * Registers an effect's setup. It runs now and again each time the FX switch or the preference
 * changes; GSAP reverts what the previous run made first. Returns the cleanup to call on unmount.
 */
export function registerSetup(setup: (args: SetupArgs) => void | (() => void)) {
  const media = gsap.matchMedia();
  media.add({ reduce: REDUCED, ok: "(prefers-reduced-motion: no-preference)" }, (ctx) =>
    setup({ anim: !!ctx.conditions?.ok && root().dataset.fx !== "off", ctx }),
  );
  return () => media.revert();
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
  el: Element;
  /** Plays the entrance; `index` is the place among the units that arrived together. */
  play(index: number): void;
  /** Shows the finished look at once. */
  final(): void;
};

const REACH = 0.88;

// The first screen needs GSAP's core and no plugin, so ScrollTrigger (18 kB compressed) is fetched
// after the page has settled: at the first scroll, key press, or touch, or after a pause if the
// visitor does nothing. It is the engine's only dynamic import.
const SETTLE = 2500;
let scrollTrigger: Promise<typeof ScrollTrigger> | undefined;
function loadScrollTrigger() {
  scrollTrigger ??= import("gsap/ScrollTrigger").then(({ ScrollTrigger: plugin }) => {
    gsap.registerPlugin(plugin);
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
 * Plays each unit once, when its top reaches 88% of the viewport. A unit already past that line
 * when this runs plays at once, or shows its final state when it is above the viewport. Units that
 * arrive together share a batch, and one passed in a jump shows its final state instead of playing.
 * Call it inside the setup's context; it returns what to call when the setup ends.
 */
export function onView(ctx: gsap.Context, units: ViewUnit[]) {
  watchScroll();
  const startedAt = performance.now();
  let waiting = units;
  let index = 0;
  // `jumped`: the page was scrolled in a jump while the plugin loaded, so a unit now in view was
  // scrolled to, not scrolled into, and shows its final state.
  const sort = (jumped: boolean) => {
    const later: ViewUnit[] = [];
    for (const unit of waiting) {
      if (unit.el.getBoundingClientRect().top > innerHeight * REACH) later.push(unit);
      else if (inViewport(unit.el) && !jumped) unit.play(index++);
      else unit.final();
    }
    waiting = later;
  };
  sort(false);
  if (!waiting.length) return () => {};

  let ended = false;
  const stopWaiting = whenSettled(() => {
    void loadScrollTrigger().then((plugin) => {
      if (ended) return;
      // The page may have moved while the plugin loaded.
      index = 0;
      sort(jumpedAt > startedAt);
      if (!waiting.length) return;
      const byElement = new Map(waiting.map((unit) => [unit.el, unit]));
      ctx.add(() =>
        plugin.batch(
          waiting.map((unit) => unit.el),
          {
            // Clamped, so a unit near the end of the page still reaches the line.
            start: `clamp(top ${REACH * 100}%)`,
            end: "max",
            once: true,
            interval: 0.04,
            batchMax: 8,
            onEnter: (elements, triggers) => {
              const jumped = fastJump(triggers[0]);
              elements.forEach((element, place) => {
                const unit = byElement.get(element);
                if (!unit) return;
                if (jumped || !inViewport(element)) unit.final();
                else unit.play(place);
              });
            },
          },
        ),
      );
    });
  });
  return () => {
    ended = true;
    stopWaiting();
  };
}

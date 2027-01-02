import { releaseBackground, sceneSettledWithin } from "@/background/scene-ready";
import { watchDevicePixelRatio } from "./device-pixels";
import { createPainter } from "./loader-canvas";
import { FILM_LENGTH, HOLD_FROM, layoutFor, pushAt, type Layout } from "./loader-film";
import { DIVE_LENGTH, openAt, type DiveStart } from "./logo-dive";
import { beginDive, cancelDive, createUnit, gsap, openPage, pageOpen, registerSetup, uncover } from "./motion-engine";
import { LOADER_KEY } from "./pre-paint";

// Motion Logo Loader and Logo Dive (DESIGN.md, Effects): one canvas, sized to the screen in device
// pixels, redrawn by one GSAP tween whose value is the film's time in seconds. The film
// (`loader-film.ts`) runs to its end and holds; once the page's fonts and its background are there
// the camera goes through the logo (`logo-dive.ts`) and the canvas is left empty where the page
// shows. The page opens in the middle of the dive, which starts the hero; the cover goes, and the
// page is usable, when the dive has ended.

/** Seconds the dive waits for the background scene after the film, and never longer: a scene that starts and does not draw gives way to the empty background. */
const SCENE_WAIT = 3;
/** Seconds before the film's end at which the page's readiness is asked, so that a ready page is dived into with no wait at all. */
const ASK_EARLY = 0.1;
/** Seconds after which the page opens whatever happens, in case the film cannot finish. */
const FAILSAFE = 20;
/** The progress bar reports the film's progress in steps of this many percent. */
const STEP = 5;
/** The moments of motion blur a frame takes at most, and what a screen that cannot keep up takes. */
const MOMENTS = 51;
const FEWER_MOMENTS = 15;
/** This many late frames (over this many seconds each) and the blur takes fewer moments. */
const LATE = 1 / 40;
const LATE_FRAMES = 4;

/** What the loader's markup holds (`components/loader/loader.tsx`). */
const CANVAS = "canvas";
const PROGRESS = "[data-loader-progress]";

/** The page behind the loader: every element of the body but the loader itself and the scripts. */
const pageBehind = (loader: Element) => [...document.body.children].filter((element) => element !== loader && element.tagName !== "SCRIPT");

/**
 * The faces of the first screen (the name, the tagline and the buttons, the wordmark, the island's
 * labels). A font task that fails does not hold the page: the failsafe is the only limit on them.
 */
function fontsLoaded(style: CSSStyleDeclaration) {
  const face = (variable: string) => style.getPropertyValue(variable).trim();
  const faces = [
    `700 100px ${face("--font-pixelify")}`,
    `400 16px ${face("--font-jetbrains")}`,
    `500 20px ${face("--font-jetbrains")}`,
    `700 13px ${face("--font-jetbrains")}`,
    `400 12px ${face("--font-departure")}`,
    `700 22px ${face("--font-antonio")}`,
  ];
  return Promise.all(faces.map((font) => document.fonts.load(font))).then(() => document.fonts.ready);
}

/**
 * A page opened at an anchor is dived into at that section. The browser scrolls there by itself, but
 * on a narrow window its scroll can stop short, when it runs before the page has its final layout.
 * Nothing else moves the page behind the cover, so the place is set here, before the window opens.
 */
function goToAnchor() {
  const id = location.hash.slice(1);
  if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
}

/** Sets up the loader inside `host`: its canvas and its progress bar. Returns the cleanup. */
export function setupMotionLogoLoader(host: HTMLElement) {
  const canvas = host.querySelector<HTMLCanvasElement>(CANVAS)!;
  const progressBar = host.querySelector<HTMLElement>(PROGRESS)!;

  return registerSetup(
    ({ anim }) => {
      // Not due this load (seen in this tab, or motion off from the start), or the page is already open.
      if (pageOpen()) return;

      let stop = () => {};
      let behind: Element[] = [];
      let opened = false;
      // The loader is over, or cut short: the page opens, and nothing of it keeps running.
      const unit = createUnit("loader", host, () => {
        stop();
        behind.forEach((element) => ((element as HTMLElement).inert = false));
        releaseBackground();
        uncover();
      });

      // The preference came on while the loader was running: the page opens at once.
      if (!anim) {
        unit.final();
        return unit.dispose;
      }

      unit.begin();
      behind = pageBehind(host);
      behind.forEach((element) => ((element as HTMLElement).inert = true));

      const style = getComputedStyle(document.documentElement);
      const fonts = fontsLoaded(style);
      const clock = { time: 0 };
      let layout: Layout;
      let opensAt = 0;
      let closed = false;
      let dive: { from: number; start: DiveStart } | null = null;
      /** The film's time when the page was found ready, once it has been. */
      let readyAt: number | null = null;
      let asked = false;
      let percent = -1;
      let previous = 0;
      let late = 0;

      /** The page counts the film as seen only when it ran to its end. */
      const finish = (completed: boolean) => {
        if (completed) {
          try {
            sessionStorage.setItem(LOADER_KEY, "seen");
          } catch {
            // Storage is blocked: the loader plays again on the next load.
          }
        }
        unit.final();
      };

      let painter: ReturnType<typeof createPainter>;

      const draw = () => {
        if (closed) return;
        const { time } = clock;
        const most = late < LATE_FRAMES ? MOMENTS : FEWER_MOMENTS;
        try {
          if (time >= HOLD_FROM) releaseBackground();
          if (!asked && time >= FILM_LENGTH - ASK_EARLY) {
            asked = true;
            void Promise.allSettled([fonts, sceneSettledWithin(SCENE_WAIT + ASK_EARLY)]).then(() => (readyAt = clock.time));
          }
          if (!dive && readyAt !== null && time >= FILM_LENGTH) {
            // A page that was ready before the film ended is dived into from its very end.
            const from = readyAt < FILM_LENGTH ? FILM_LENGTH : time;
            const push = pushAt(from);
            dive = { from, start: { push, rate: (push - pushAt(from - 0.01)) / 0.01 } };
            goToAnchor();
            beginDive();
          }
          if (dive) {
            const u = time - dive.from;
            if (u >= DIVE_LENGTH) return finish(true);
            if (!opened && u >= opensAt) {
              opened = true;
              openPage();
            }
            painter.dive(layout, u, dive.start, most);
          } else painter.film(layout, time, most);
        } catch (error) {
          // A frame that cannot be drawn must not hold the page shut.
          console.error(error);
          finish(false);
          return;
        }
        const steps = Math.min(100, Math.round(((time / FILM_LENGTH) * 100) / STEP) * STEP);
        if (steps !== percent) {
          percent = steps;
          progressBar.setAttribute("aria-valuenow", String(steps));
        }
      };

      /** Sizes the canvas in whole device pixels; its CSS size is exactly that many device pixels. */
      const fit = () => {
        layout = layoutFor(host.clientWidth || innerWidth, host.clientHeight || innerHeight, devicePixelRatio);
        opensAt = openAt(layout);
        canvas.width = layout.Wd;
        canvas.height = layout.Hd;
        canvas.style.width = `${layout.Wd / layout.dpr}px`;
        canvas.style.height = `${layout.Hd / layout.dpr}px`;
        draw();
      };

      const failsafe = window.setTimeout(unit.final, FAILSAFE * 1000);
      let tween: gsap.core.Tween | undefined;
      let stopWatching = () => {};
      stop = () => {
        closed = true;
        tween?.kill();
        clearTimeout(failsafe);
        removeEventListener("resize", fit);
        stopWatching();
      };

      try {
        painter = createPainter(canvas, style);
        addEventListener("resize", fit);
        // Browser zoom, or a window moved to another screen.
        stopWatching = watchDevicePixelRatio(fit);
        fit();
        tween = gsap.to(clock, {
          time: FAILSAFE,
          duration: FAILSAFE,
          ease: "none",
          onUpdate: () => {
            const passed = clock.time - previous;
            previous = clock.time;
            late = passed > LATE ? late + 1 : late < LATE_FRAMES ? Math.max(0, late - 1) : late;
            draw();
          },
        });
      } catch (error) {
        console.error(error);
        finish(false);
      }

      return () => {
        stop();
        // Interrupted after the page had opened behind the dive: it stays open, and the cover goes.
        if (opened) uncover();
        else cancelDive();
        behind.forEach((element) => ((element as HTMLElement).inert = false));
        // Interrupted, not finished: the loader waits again, and the next setup runs it from the start.
        // Without the state the unit holds, `dispose` would reset it, and a reset opens the page.
        delete host.dataset.entrance;
        unit.dispose();
      };
    },
    { early: true },
  );
}

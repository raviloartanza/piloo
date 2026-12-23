import { sceneSettledWithin } from "@/background/scene-ready";
import { buildFilm, createFilm, FILM_LENGTH } from "./loader-film";
import { layoutFor, type Layout } from "./loader-layout";
import { col, loadPalette } from "./loader-palette";
import { beginRift, cancelRift, createUnit, gsap, openPage, pageOpen, registerSetup } from "./motion-engine";
import { createRift, type Rift } from "./pixel-transition-rift";
import { LOADER_KEY } from "./pre-paint";

// Motion Logo Loader (DESIGN.md, Effects): one canvas 2D, sized to the screen in device pixels, redrawn by
// one GSAP timeline whose update draws the frame for its time (`loader-film.ts`). When the film ends
// the rift (Pixel Transition, `pixel-transition-rift.ts`) draws the film's last frame into its own
// bitmap and opens on exactly that frame, once the page's fonts and its background scene are there;
// the page opens a beat after the rift's last block, and the hero and the island start together.

/** Seconds the film waits for Departure Mono, the face of the editor's chips, and never longer. */
const FONT_WAIT = 1.5;
/** Seconds the rift waits for the background scene after the film, and never longer: a scene that starts and does not draw gives way to the empty background. */
const SCENE_WAIT = 3;
/** Seconds after which the page opens whatever happens, in case the film cannot finish. */
const FAILSAFE = 40;
/** The progress bar reports the film's progress in steps of this many percent. */
const STEP = 5;
/** Seconds between the rift's last block and the page opening, in which only the living background shows (`DESIGN.md`, Motion). */
const BEAT = 0.2;

/** What the loader's markup holds (`components/loader/loader.tsx`). */
const CANVAS = "canvas";
const PROGRESS = "[data-loader-progress]";

/** The page behind the loader: every element of the body but the loader itself and the scripts. */
const pageBehind = (loader: Element) => [...document.body.children].filter((element) => element !== loader && element.tagName !== "SCRIPT");

/**
 * What the rift waits for, besides the film: the faces of the first screen (the name, the tagline
 * and the buttons, the wordmark, the island's labels), and the background scene, where there is one,
 * for `SCENE_WAIT` at most. A font task that fails does not hold the page: the 40 s failsafe is the
 * only limit on the faces.
 */
function pageReady(style: CSSStyleDeclaration) {
  const face = (variable: string) => style.getPropertyValue(variable).trim();
  const faces = [
    `700 100px ${face("--font-pixelify")}`,
    `400 16px ${face("--font-jetbrains")}`,
    `500 20px ${face("--font-jetbrains")}`,
    `700 13px ${face("--font-jetbrains")}`,
    `400 12px ${face("--font-departure")}`,
    `700 22px ${face("--font-antonio")}`,
  ];
  const fonts = Promise.all(faces.map((font) => document.fonts.load(font))).then(() => document.fonts.ready);
  return Promise.allSettled([fonts, sceneSettledWithin(SCENE_WAIT)]);
}

/** Sets up the loader inside `host`: its canvas and its progress bar. Returns the cleanup. */
export function setupMotionLogoLoader(host: HTMLElement) {
  const canvas = host.querySelector<HTMLCanvasElement>(CANVAS)!;
  const progressBar = host.querySelector<HTMLElement>(PROGRESS)!;

  return registerSetup(
    ({ anim, ctx }) => {
      // Not due this load (seen in this tab, or motion off from the start), or the page is already open.
      if (pageOpen()) return;

      let stop = () => {};
      let behind: Element[] = [];
      // The film is over, or cut short: the page opens, and nothing of the loader keeps running.
      const unit = createUnit("loader", host, () => {
        stop();
        behind.forEach((element) => ((element as HTMLElement).inert = false));
        openPage();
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
      const face = style.getPropertyValue("--font-departure").trim();
      loadPalette(style);
      const film = createFilm(face);
      const timeline = gsap.timeline({ paused: true });
      let context: CanvasRenderingContext2D | null = null;
      let layout: Layout | null = null;
      let closed = false;
      /** The film is over, whether it ran to its end or a frame of it could not be drawn: the screen holds its last frame. */
      let over = false;
      let percent = -1;
      let rift: Rift | undefined;
      let beat = 0;

      const render = () => {
        if (!context || !layout || closed) return;
        try {
          if (over || timeline.time() >= FILM_LENGTH) film.final(context, layout);
          else film.draw(context, layout, timeline.time());
        } catch (error) {
          // A frame that cannot be drawn must not hold the page shut: the film ends here, on its last frame.
          console.error(error);
          endFilm(false);
          return;
        }
        const steps = Math.round((timeline.progress() * 100) / STEP) * STEP;
        if (steps !== percent) {
          percent = steps;
          progressBar.setAttribute("aria-valuenow", String(steps));
        }
      };

      /** Sizes the canvas in whole device pixels; its CSS size is exactly that many device pixels. */
      const fit = () => {
        layout = layoutFor(host.clientWidth || innerWidth, host.clientHeight || innerHeight, devicePixelRatio);
        canvas.width = layout.Wd;
        canvas.height = layout.Hd;
        canvas.style.width = `${layout.Wd / layout.dpr}px`;
        canvas.style.height = `${layout.Hd / layout.dpr}px`;
        film.resize(layout);
        render();
      };
      // A resize, and a change of the screen's pixel ratio (browser zoom, a window moved to another screen).
      let watching: MediaQueryList | null = null;
      const onRatio = () => {
        fit();
        watch();
      };
      const watch = () => {
        watching = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
        watching.addEventListener("change", onRatio, { once: true });
      };
      addEventListener("resize", fit);
      watch();

      const failsafe = window.setTimeout(unit.final, FAILSAFE * 1000);
      stop = () => {
        closed = true;
        timeline.kill();
        clearTimeout(failsafe);
        clearTimeout(beat);
        rift?.dispose();
        removeEventListener("resize", fit);
        watching?.removeEventListener("change", onRatio);
      };

      /** The page opens: the hero and the island start together. The film counts as seen only when it ran to its end. */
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

      /** The rift draws the film's last frame into its bitmap and opens the page from it, then the beat passes. */
      const openFromRift = (completed: boolean) => {
        const now = layout!;
        rift = createRift({ layout: now, black: col("black"), paint: (g) => film.final(g, now) });
        rift.open(beginRift).then(
          () => void (beat = window.setTimeout(() => finish(completed), BEAT * 1000)),
          (error) => {
            // A frame of the rift that cannot be drawn must not hold the page shut either.
            console.error(error);
            finish(false);
          },
        );
      };

      /**
       * The film is over: it ran to its end (`completed`), or a frame could not be drawn and it ends
       * on its last frame, which the screen shows now. The rift then waits for the page's fonts and
       * its background scene, and opens on that last frame.
       */
      const endFilm = (completed: boolean) => {
        if (over || closed) return;
        over = true;
        if (!completed) {
          timeline.pause();
          render();
        }
        void pageReady(style).then(() => {
          if (!closed) openFromRift(completed);
        });
      };

      // The film starts once its face is there, or after a short wait, so it never draws a stand-in face for long.
      const face400 = Promise.race([
        document.fonts.load(`400 12px ${face}`).catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, FONT_WAIT * 1000)),
      ]);
      void face400.then(() => {
        if (closed) return;
        // After the wait, so a canvas that is not drawn yet is not an opaque rectangle of the wrong Black.
        context = canvas.getContext("2d", { alpha: false })!;
        ctx.add(() => {
          timeline.eventCallback("onUpdate", render).eventCallback("onComplete", () => endFilm(true));
          buildFilm(timeline, film.state);
          fit();
          timeline.play(0);
        });
      });

      return () => {
        stop();
        cancelRift();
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

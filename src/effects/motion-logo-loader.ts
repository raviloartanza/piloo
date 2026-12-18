import { buildFilm, createFilm, FILM_LENGTH } from "./loader-film";
import { layoutFor, type Layout } from "./loader-layout";
import { loadPalette } from "./loader-palette";
import { createUnit, gsap, openPage, pageOpen, registerSetup } from "./motion-engine";
import { LOADER_KEY } from "./pre-paint";

// Motion Logo Loader (TOOLKIT.md): one canvas 2D, sized to the screen in device pixels, redrawn by
// one GSAP timeline whose update draws the frame for its time (`loader-film.ts`). When the film ends
// the page opens by itself; the rift that will open it from the film's last frame is a later ticket.

/** Seconds the film waits for Departure Mono, the face of the editor's chips, and never longer. */
const FONT_WAIT = 1.5;
/** Seconds after which the page opens whatever happens, in case the film cannot finish. */
const FAILSAFE = 40;
/** The progress bar reports the film's progress in steps of this many percent. */
const STEP = 5;

/** What the loader's markup holds (`components/loader/loader.tsx`). */
const CANVAS = "canvas";
const PROGRESS = "[data-loader-progress]";

/** The page behind the loader: every element of the body but the loader itself and the scripts. */
const pageBehind = (loader: Element) => [...document.body.children].filter((element) => element !== loader && element.tagName !== "SCRIPT");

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
      let percent = -1;

      const render = () => {
        if (!context || !layout || closed) return;
        try {
          if (timeline.time() >= FILM_LENGTH) film.final(context, layout);
          else film.draw(context, layout, timeline.time());
        } catch (error) {
          // A frame that cannot be drawn must not hold the page shut.
          console.error(error);
          unit.final();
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
        removeEventListener("resize", fit);
        watching?.removeEventListener("change", onRatio);
      };

      const finish = () => {
        try {
          sessionStorage.setItem(LOADER_KEY, "seen");
        } catch {
          // Storage is blocked: the loader plays again on the next load.
        }
        unit.final();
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
          timeline.eventCallback("onUpdate", render).eventCallback("onComplete", finish);
          buildFilm(timeline, film.state);
          fit();
          timeline.play(0);
        });
      });

      return () => {
        stop();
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

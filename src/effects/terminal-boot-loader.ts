import { ROW, layoutFor, type Layout } from "./boot-layout";
import { drawPanel, type Art, type Palette, type PanelState } from "./boot-panel";
import { READY, clamp, clockProgress, readyAt, schedule, smooth, stepProgress, typedAt } from "./boot-timeline";
import { createUnit, openPage, pageOpen, registerSetup } from "./motion-engine";
import { LOADER_KEY } from "./pre-paint";

// Terminal Boot Loader (TOOLKIT.md): a terminal window in the middle of the dimmed page that types
// its commands, builds the PILOO banner in an ASCII frame, runs a progress bar, and waits on one
// launch line. One canvas 2D redraws the whole panel every frame from the clock (`boot-panel.ts`),
// so every state is a function of the seconds since the run began. Until the rift arrives, a launch
// opens the page at once.

/** A task that has not finished by then counts as done, so a stalled request cannot hold the page shut. */
const TASK_LIMIT = 20;
/** The canvas never draws at more than this many device pixels to a CSS pixel. */
const MAX_DPR = 3;
/** Seconds the launch line's underline takes to draw, and the rate at which its focus and hover ease. */
const UNDERLINE_DRAW = 0.5;
const UNDERLINE_EASE = 14;
/** The longest step of a frame, so a stalled tab does not make the progress jump. */
const MAX_STEP = 0.06;

/** What the loader's markup holds (`components/loader/loader.tsx`). */
const PANEL = "[data-loader-panel]";
const CANVAS = "canvas";
const LAUNCH = "[data-loader-launch]";
const PROGRESS = "[data-loader-progress]";

const read = (style: CSSStyleDeclaration, name: string) => style.getPropertyValue(name).trim();

function palette(style: CSSStyleDeclaration): Palette {
  return {
    panel: read(style, "--color-panel"),
    panel2: read(style, "--color-panel-2"),
    line: read(style, "--color-line"),
    lineDim: read(style, "--color-line-dim"),
    white: read(style, "--color-white"),
    dim: read(style, "--color-ink-dim"),
    mute: read(style, "--color-ink-mute"),
    red: read(style, "--color-red"),
    redText: read(style, "--color-red-text"),
  };
}

/** The page's own work the progress waits for: the faces of the panel, the logo, and the page's load. */
function tasks(mono: string, wordmark: string, logo: HTMLImageElement) {
  const settled = (task: Promise<unknown>) =>
    Promise.race([task, new Promise((resolve) => setTimeout(resolve, TASK_LIMIT * 1000))]).catch(() => {});
  return [
    settled(document.fonts.load(`400 16px ${mono}`)),
    settled(document.fonts.load(`700 16px ${wordmark}`)),
    settled(logo.decode()),
    settled(
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((resolve) => addEventListener("load", resolve, { once: true })),
    ),
  ];
}

/** The page behind the loader: every element of the body but the loader itself and the scripts. */
const pageBehind = (loader: Element) => [...document.body.children].filter((element) => element !== loader && element.tagName !== "SCRIPT");

/**
 * Sets up the loader inside `host`: its panel, canvas, launch button, and progress bar. `version`
 * is the site's version, which the `--version` command prints. Returns the cleanup.
 */
export function setupTerminalBootLoader(host: HTMLElement, version: string) {
  const panel = host.querySelector<HTMLElement>(PANEL)!;
  const canvas = panel.querySelector<HTMLCanvasElement>(CANVAS)!;
  const launchLine = host.querySelector<HTMLButtonElement>(LAUNCH)!;
  const progressBar = host.querySelector<HTMLElement>(PROGRESS)!;

  return registerSetup(
    ({ anim }) => {
      // Not due this load (seen in this tab, or motion off from the start), or already launched.
      if (pageOpen()) return;

      let stop = () => {};
      let closed = false;
      let behind: Element[] = [];
      // The unit's host is the panel, not the loader: focus entering a unit shows its final state, and
      // the launch line's button takes focus when it appears, which must not launch the page.
      const unit = createUnit("loader", panel, () => {
        stop();
        behind.forEach((element) => ((element as HTMLElement).inert = false));
        launchLine.blur();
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
      const mono = read(style, "--font-jetbrains");
      const wordmark = read(style, "--font-antonio");
      const logo = new Image();
      logo.src = "/piloo_white.svg";
      const colors = palette(style);
      const work = tasks(mono, wordmark, logo);
      const ready = Promise.all(work.slice(0, 3));
      let finished = 0;
      work.forEach((task) => void task.then(() => finished++));

      let layout: Layout | null = null;
      let art: Art | null = null;
      let last: PanelState | null = null;
      const context = canvas.getContext("2d")!;

      const answer = `piloo ${version}`;
      const paint = (state: PanelState) => {
        last = state;
        if (layout && art) drawPanel(context, layout, art, state);
      };

      const size = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
        layout = layoutFor(host.clientWidth || innerWidth, host.clientHeight || innerHeight, dpr);
        art = {
          palette: colors,
          mono,
          wordmark,
          logo: logo.complete && logo.naturalWidth ? logo : null,
          schedule: schedule(layout.columns, answer),
          answer,
        };
        canvas.width = layout.width;
        canvas.height = layout.height;
        Object.assign(panel.style, {
          left: `${layout.left / dpr}px`,
          top: `${layout.top / dpr}px`,
          width: `${layout.width / dpr}px`,
          height: `${layout.height / dpr}px`,
        });
        // The launch line's button lies exactly over the line, and the cursor after it.
        Object.assign(launchLine.style, {
          left: `${(layout.left + layout.x(0)) / dpr - 6}px`,
          top: `${(layout.top + layout.y(ROW.ready)) / dpr}px`,
          width: `${(READY.length + 1) * layout.cw + 12}px`,
          height: `${layout.lh}px`,
        });
        if (last) paint(last);
      };
      let started = false;
      let frame = 0;
      let launched = false;
      let queued = false;
      let typed = false;
      let shown = false;
      let hover = false;
      let percent = -1;
      const underline = { drawn: 0, focus: 0, hover: 0 };

      const launch = () => {
        if (launched || !shown) return;
        // A press while the line is still typing launches at its last character.
        if (!typed) {
          queued = true;
          return;
        }
        launched = true;
        try {
          sessionStorage.setItem(LOADER_KEY, "seen");
        } catch {
          // Storage is blocked: the loader plays again on the next load.
        }
        unit.final();
      };
      const onKey = (event: KeyboardEvent) => {
        if (event.key !== "Enter" || event.repeat || !shown || launched) return;
        event.preventDefault();
        launch();
      };
      const onPointer = (event: PointerEvent) => void (hover = event.pointerType === "mouse");
      const onLeave = () => void (hover = false);
      addEventListener("keydown", onKey);
      addEventListener("resize", size);
      // The line is a button, and a click or a tap anywhere else on the loader launches too.
      host.addEventListener("click", launch);
      launchLine.addEventListener("pointerenter", onPointer);
      launchLine.addEventListener("pointerleave", onLeave);

      stop = () => {
        closed = true;
        cancelAnimationFrame(frame);
        removeEventListener("keydown", onKey);
        removeEventListener("resize", size);
        host.removeEventListener("click", launch);
        launchLine.removeEventListener("pointerenter", onPointer);
        launchLine.removeEventListener("pointerleave", onLeave);
      };

      const run = () => {
        started = true;
        size();
        const begun = performance.now();
        let before = begun;
        let progress = 0;
        let doneAt: number | null = null;
        host.dataset.stage = "run";

        const tick = (now: number) => {
          const dt = clamp((now - before) / 1000, 0, MAX_STEP);
          before = now;
          const time = Math.max(0, (now - begun) / 1000);
          const { run: runAt } = art!.schedule;
          // The target is the lesser of the work really done and the minimum-duration clock.
          const target = Math.min(finished / work.length, clockProgress(time - runAt));
          if (time > runAt) progress = stepProgress(progress, target, dt);
          if (doneAt === null && progress >= 0.9999 && target >= 1) doneAt = time;

          if (doneAt !== null && !shown && time >= readyAt(doneAt)) {
            // The line starts to type: the button appears and takes focus.
            shown = true;
            launchLine.hidden = false;
            host.dataset.stage = "ready";
            launchLine.focus({ preventScroll: true });
          }
          if (shown && !typed && time >= typedAt(doneAt!)) {
            typed = true;
            host.dataset.stage = "typed";
            if (queued) launch();
          }
          if (launched) return;
          if (typed) {
            underline.drawn = Math.min(1, underline.drawn + dt / UNDERLINE_DRAW);
            const ease = 1 - Math.exp(-UNDERLINE_EASE * dt);
            underline.focus += ((document.activeElement === launchLine && launchLine.matches(":focus-visible") ? 1 : 0) - underline.focus) * ease;
            underline.hover += ((hover ? 1 : 0) - underline.hover) * ease;
          }
          const steps = Math.round(progress * 20) * 5;
          if (steps !== percent) {
            percent = steps;
            progressBar.setAttribute("aria-valuenow", String(steps));
          }
          paint({
            time,
            progress,
            readyAt: doneAt === null ? Infinity : readyAt(doneAt),
            underline: { drawn: smooth(underline.drawn), focus: underline.focus, hover: underline.hover },
          });
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      };

      // The run starts once the panel's faces and the logo are ready, so it never draws in a stand-in face.
      void ready.then(() => {
        if (!started && !closed) run();
      });

      return () => {
        stop();
        behind.forEach((element) => ((element as HTMLElement).inert = false));
        // Interrupted, not finished: the loader waits again, and the next setup runs it from the start.
        delete panel.dataset.entrance;
        delete host.dataset.stage;
        launchLine.hidden = true;
        unit.dispose();
      };
    },
    { early: true },
  );
}

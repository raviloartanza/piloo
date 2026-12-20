import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type Browser } from "@playwright/test";
import sharp from "sharp";
import { REST_AT } from "../src/effects/project-preview.ts";
import { blend, clockSteps, lateRandom, loopPlan, meanDifference, openingPlan, stepStats, ticksPerFrame, type OpeningPlan } from "./preview-frames.ts";
import { portIsFree, portFromEnv } from "./test-port.ts";

/**
 * Records the preview of Piloo's own card (`docs/ARCHITECTURE.md`, Preview): `npm run build` first, then
 * `npm run record-preview`. A card's preview shows what its application shows when it opens, and for Piloo that is the
 * hero's opening: the script starts the standalone build and opens it in Playwright's Chromium (which draws WebGL) as a
 * first visit does, behind the loader. The loader and the rift go by unfilmed. The film begins in the beat after the
 * rift, when only the living background is on the screen (`DESIGN.md`, Motion), then the page opens: the hero's
 * entrance, the island's droplet, and on the wide recording the cat's hop-in, and the page rests with the cat sitting.
 * It is made once for the wide recording and once for the tall one.
 *
 * The page is filmed on its own time, not the wall clock. Software WebGL makes a frame cost as long as the machine
 * likes, so a film made in real time repeats frames wherever the page was late. Here the page's clock is held
 * (Playwright's fake clock: timers, `Date`, `performance.now`), and `requestAnimationFrame` is a queue this script
 * empties itself. The script moves the clock one frame of the page (1/60 s), empties the queue, which draws the
 * frame, and only then takes a screenshot; every frame of the film is exactly 1/FPS of page time after the one
 * before, however long the machine took to draw it. CSS animations and transitions, which run on the document's own
 * timeline, are paused and set to the same time by hand.
 *
 * Two things make the film the same on every run, and neither is in the application. The page's random numbers come
 * from a generator seeded here, drawn from the upper part of the range, which keeps the cat's first idle behaviour
 * (3 to 6 s after it has landed) after the film is over: the cat only sits, blinks, breathes, and sways its tail. And
 * the page's beat after the rift (200 ms) is held: the page's timer for it is kept until this script runs it, so the
 * film shows the background alone for as long as the loop needs (the dissolve's target and the loop's head), and the
 * page opens on the frame this script chooses.
 *
 * The loop has no seam. It starts on the background alone; at its end the full hero dissolves into that background
 * (its last `FADE_SECONDS` are the page at rest cross-faded into the frames filmed before the page opened), so the last
 * frame is the one that came right before the first. Frames are encoded to VP9 by the ffmpeg that Playwright installs
 * with its browsers, in two passes, at the highest bitrate that keeps the file under 1 MB. Each poster is the frame of
 * its recording at `REST_AT` (`src/effects/project-preview.ts`), where the page has opened and rests. The files
 * replace `public/projects/piloo/preview-*.{webm,jpg}`.
 */

const SLUG = "piloo";
/**
 * The film's rate, and the page's: it draws 60 times a second of its own time, as on a laptop's screen, and the film
 * keeps every one of them. Under the 1 MB cap 60 fps gives each frame half the bytes 30 fps would (the same file
 * size costs about 1.3 dB of picture quality) and moves as the page does.
 */
const FPS = 60;
const PAGE_HZ = 60;
/**
 * The loop: its length, the part of its end that dissolves into the background, how long the background shows alone
 * at its start once the dissolve is over, and how long the page's entrance takes (the island is done by 1.75 s,
 * `DESIGN.md`, Dynamic Island). The still frame (`REST_AT`) must fall between the entrance and the dissolve.
 */
const OPENING = openingPlan({
  fps: FPS,
  loopSeconds: 5,
  fadeSeconds: 0.8,
  headSeconds: 0.3,
  entranceSeconds: 1.8,
  restSeconds: REST_AT,
});
/** The loop's length in seconds, for the encoder's report. */
const LOOP_SECONDS = OPENING.length / FPS;
/**
 * The seed of the page's random numbers, and the floor they are drawn above: the cat's first idle behaviour is due
 * 3 + 3 × (a draw) seconds after it lands, about a second after the page opens, and the film ends 4.7 s after the page
 * opens, so with a floor of 0.5 it is due no sooner than 5.5 s after the page opens (and its sleep, 5 s after landing, at 6 s).
 */
const SEED = 41;
const RANDOM_FLOOR = 0.5;
/** The beat between the rift and the page opening, in milliseconds (`src/effects/motion-logo-loader.ts`, `BEAT`; `DESIGN.md`, Motion). */
const BEAT_MS = 200;
/** The clock starts here: noon in Jakarta, at the start of a minute, so the island's clock shows 12:00 all through the film. */
const CLOCK_START = new Date("2026-01-01T05:00:00Z");
/** The clock is held this long after its start while the page loads, as the end-to-end specs hold it. */
const LOAD_AT_MS = 1000;
/** The page is given this long of its own time to be ready in the held beat; the loader opens the page by itself after 40 s. */
const BEAT_WAIT_SECONDS = 10;
/** A page that has not reached the beat after this much of its own time, or this much of the machine's, is not coming up (the loader plays 7.8 s, then the rift takes up to 4.4 s). */
const READY_LIMIT_SECONDS = 30;
const READY_LIMIT_REAL_MS = 180_000;
/** Under 1 MB (`docs/ARCHITECTURE.md`, Preview), with room to spare. */
const MAX_BYTES = 960_000;
const FIRST_KILOBITS = 1400;
const SCREENSHOT_QUALITY = 95;

type Variant = { name: "wide" | "tall"; width: number; height: number; touch: boolean };
/** Picked by `(max-width: 560px)` on the page; the tall one is the phone's (`DESIGN.md`, Ring Carousel 3D). */
const VARIANTS: Variant[] = [
  { name: "wide", width: 1024, height: 584, touch: false },
  { name: "tall", width: 540, height: 776, touch: true },
];

const root = process.cwd();
const output = join(root, "public", "projects", SLUG);
const port = portFromEnv("RECORD_PORT", 3300);
const origin = `http://127.0.0.1:${port}`;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

/** The ffmpeg Playwright installed beside its browsers (`npx playwright install chromium`): the machine has no other. */
function playwrightFfmpeg(): string {
  const browser = chromium.executablePath();
  const cut = browser.search(/[/\\]chromium[-_]/);
  if (cut < 0) fail(`Cannot tell where Playwright keeps its browsers from ${browser}.`);
  const browsers = browser.slice(0, cut);
  const folder = existsSync(browsers) ? readdirSync(browsers).filter((name) => /^ffmpeg-\d+$/.test(name)).sort().at(-1) : undefined;
  const binary = folder && readdirSync(join(browsers, folder)).find((name) => /^ffmpeg-(linux|mac|win64\.exe)$/.test(name));
  if (!folder || !binary) fail(`Playwright's ffmpeg is not under ${browsers}: run "npx playwright install chromium".`);
  return join(browsers, folder, binary);
}

/** Runs a program to its end; its input is written to it, its error output is returned. */
function run(command: string, args: string[], input: Buffer[] = []): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["pipe", "ignore", "pipe"] });
    let errors = "";
    child.stderr.on("data", (chunk: Buffer) => (errors += chunk));
    child.stdin.on("error", () => {}); // the exit code says what went wrong
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve(errors) : reject(new Error(`${command} exited with ${code}:\n${errors}`))));
    void (async () => {
      for (const chunk of input) {
        if (!child.stdin.write(chunk)) await new Promise((drained) => child.stdin.once("drain", drained));
      }
      child.stdin.end();
    })();
  });
}

async function startServer(): Promise<ChildProcess> {
  if (!existsSync(join(root, ".next", "standalone", "server.js"))) fail('There is no build: run "npm run build" first.');
  if (!(await portIsFree(port))) fail(`Port ${port} is taken by another server. Stop it, or set RECORD_PORT to a free port.`);
  const server = spawn("npm", ["run", "start"], {
    env: { ...process.env, HOSTNAME: "127.0.0.1", PORT: String(port) },
    stdio: "ignore",
    detached: true,
  });
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(origin)).ok) return server;
    } catch {
      /* not listening yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  stopServer(server);
  return fail(`The build did not answer on ${origin} within 30 s.`);
}

/** `npm run start` is a shell, a copy, and a node server: the whole group goes. A server already gone is no error. */
function stopServer(server: ChildProcess) {
  if (server.pid === undefined) return;
  try {
    process.kill(-server.pid, "SIGTERM");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
  }
}

/** What the page's side of the film does: set up before the page's own scripts, called once for every frame. */
type PageSide = {
  tick(paused: number | null): {
    now: number;
    ran: number;
    animations: number;
    /** The page's timer for the beat after the rift has been set and is held. */
    beat: boolean;
    /** The hero's `data-entrance`: none before the page opens, `run` while its entrance plays, `done` after. */
    hero: string | null;
    /** The cat's speech bubble is shown. */
    spoke: boolean;
  };
  /** Runs the held timer of the beat: the page opens. */
  release(): void;
};

/**
 * Runs in the page before its own scripts, with the clock already faked. It makes `requestAnimationFrame` a queue
 * that `tick` empties, so a frame of the page is drawn when the script says and not when the browser feels like it,
 * hands the page the paint timing the fake clock hides, sets CSS animations to the film's time by hand, and holds the
 * page's timer for the beat after the rift until `release` runs it.
 */
function holdThePage({ beatMs }: { beatMs: number }) {
  let queue: [number, FrameRequestCallback][] = [];
  let next = 1;
  window.requestAnimationFrame = (callback) => {
    const id = next++;
    queue.push([id, callback]);
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    queue = queue.filter((entry) => entry[0] !== id);
  };

  // The fake clock's `performance` holds no entries, so the background, which waits for the first paint before it starts,
  // would never start. The page has painted by the time its scripts run, so it is told so. (An observer that gathers the
  // real entries is no use: the page's own observer is sometimes delivered the paint before it, finds nothing, and
  // never asks again.)
  const byName = performance.getEntriesByName.bind(performance);
  performance.getEntriesByName = (name, type) =>
    name === "first-paint" || name === "first-contentful-paint"
      ? [{ name, entryType: "paint", startTime: 0, duration: 0, toJSON: () => ({}) }]
      : byName(name, type);

  // The beat: after the rift's last block only the living background shows (the root says `data-loader="rift"` and the
  // rift's canvas is off the page), and the loader sets one timer of `beatMs` that opens the page. It is kept here, and
  // `release` runs it when the film's lead-in is over, so the page opens on the frame the script chooses.
  let beat: (() => void) | null = null;
  const setTimer = window.setTimeout;
  window.setTimeout = ((callback: TimerHandler, delay?: number, ...args: unknown[]) => {
    const onlyBackground = document.documentElement.getAttribute("data-loader") === "rift" && !document.querySelector(".rift");
    if (typeof callback === "function" && beat === null && delay === beatMs && onlyBackground) {
      const run = callback as (...rest: unknown[]) => void;
      beat = () => run(...args);
      return 0;
    }
    return (setTimer as (...rest: unknown[]) => number).call(window, callback, delay, ...args);
  }) as typeof window.setTimeout;

  // CSS animations and transitions follow the document's timeline, which the fake clock does not move. Once the film
  // starts (`paused` is the film's time in milliseconds) each is paused and set to where its own time says it is: one
  // that was running when the film began from where it was, one that begins during the film from its start.
  const known = new Map<Animation, { from: number; at: number }>();
  let began = false;
  const holdAnimations = (paused: number) => {
    for (const animation of document.getAnimations()) {
      let held = known.get(animation);
      if (!held) {
        animation.pause();
        held = { from: began ? 0 : Number(animation.currentTime ?? 0), at: paused };
        known.set(animation, held);
      }
      animation.currentTime = held.from + (paused - held.at);
    }
    return known.size;
  };

  (window as unknown as { __preview: PageSide }).__preview = {
    tick(paused) {
      let animations = 0;
      if (paused !== null) {
        animations = holdAnimations(paused);
        began = true;
      }
      const callbacks = queue;
      queue = [];
      const now = performance.now();
      for (const [, callback] of callbacks) {
        try {
          callback(now);
        } catch (error) {
          reportError(error);
        }
      }
      // What the callbacks began is held in the same frame, not left to run on the machine's time until the next one.
      if (paused !== null) animations = holdAnimations(paused);
      return {
        now,
        ran: callbacks.length,
        animations,
        beat: beat !== null,
        hero: document.querySelector('[data-unit="hero"]')?.getAttribute("data-entrance") ?? null,
        spoke: document.querySelector("[data-cat-bubble][data-show]") !== null,
      };
    },
    release() {
      const run = beat;
      beat = null;
      if (!run) throw new Error("There is no beat held.");
      run();
    },
  };
}

/**
 * Films the page's opening: the background alone for `plan.lead` frames, then the page opens and rests. Returns the JPEG
 * of every frame, `plan.count` of them. The loader and the rift go by on the page's own time, unfilmed.
 */
async function film(browser: Browser, { width, height, touch, name }: Variant, plan: OpeningPlan): Promise<Buffer[]> {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
  try {
    // A tab that has not seen the loader: the page opens as a first visit does, behind the loader and the rift.
    await context.addInitScript(lateRandom, { seed: SEED, floor: RANDOM_FLOOR });
    const page = await context.newPage();
    const failures: string[] = [];
    page.on("pageerror", (error) => failures.push(error.message));
    // The clock first, then the queue: the queue replaces the fake `requestAnimationFrame`.
    await page.clock.install({ time: CLOCK_START });
    await page.addInitScript(holdThePage, { beatMs: BEAT_MS });
    await page.clock.pauseAt(new Date(CLOCK_START.getTime() + LOAD_AT_MS));
    await page.goto(origin);

    // Every step of the page's clock for the whole run, so that frame n is always at the same millisecond.
    const perFrame = ticksPerFrame(PAGE_HZ, FPS);
    const steps = clockSteps(PAGE_HZ, READY_LIMIT_SECONDS * PAGE_HZ + plan.count * perFrame);
    const clockOrigin = await page.evaluate(() => performance.now());
    let ticks = 0;
    let elapsed = 0;
    let state: Awaited<ReturnType<PageSide["tick"]>>;
    /** One frame of the page: its clock moves, its timers run, its animation frame is drawn. While `filming`, its CSS animations are set to the film's time too. */
    const tick = async (filming: boolean) => {
      const step = steps[ticks++];
      elapsed += step;
      await page.clock.runFor(step);
      state = await page.evaluate((at) => (window as unknown as { __preview: PageSide }).__preview.tick(at), filming ? elapsed : null);
      if (state.now !== clockOrigin + elapsed) fail(`The ${name} page's clock reads ${state.now}, not ${clockOrigin + elapsed}: it did not follow the script.`);
      if (failures.length > 0) fail(`The ${name} page threw an error: ${failures[0]}`);
    };

    // The page runs on its own time, as it would for a visitor: the loader's film, the rift, and then the beat, which is held.
    const began = Date.now();
    const limit = (what: string, since: number) => {
      if ((ticks - since) / PAGE_HZ > READY_LIMIT_SECONDS || Date.now() - began > READY_LIMIT_REAL_MS) fail(`The ${name} page never reached ${what}.`);
    };
    do {
      limit("the beat after the rift", 0);
      await tick(false);
    } while (!state!.beat);
    // Held, the page shows only the living background. It is ready when its scene has drawn a first frame (the rift waits
    // for that only for 3 s of the page's time, which a busy machine can use up first), and on the wide one when its cat is loaded.
    const heldFrom = ticks;
    const ready = async () => (await page.$("canvas[data-background][data-ready]")) !== null && (width < 1024 || (await page.$("canvas[data-cat-ready]")) !== null);
    while (!(await ready())) {
      if ((ticks - heldFrom) / PAGE_HZ > BEAT_WAIT_SECONDS) fail(`The ${name} page was not ready within ${BEAT_WAIT_SECONDS} s of the beat.`);
      await tick(false);
    }

    const frames: Buffer[] = [];
    for (let frame = 0; frame < plan.count; frame++) {
      if (frame === plan.lead) {
        // The lead-in is over: the page opens. Its entrance starts in the same moment of its own time, so the script waits (the machine's time, no frame moves) until the hero has begun.
        await page.evaluate(() => (window as unknown as { __preview: PageSide }).__preview.release());
        await page.waitForSelector('[data-unit="hero"][data-entrance="run"]', { state: "attached", timeout: 10_000 });
      }
      // The page draws every frame it owes between two frames of the film; the film keeps the last of them.
      for (let i = 0; i < perFrame; i++) await tick(true);
      if (frame < plan.lead && state!.hero !== null) fail(`The ${name} film's frame ${frame} shows the hero before the page opened.`);
      if (state!.spoke) fail(`The cat spoke in the ${name} film, at frame ${frame}: it must only sit.`);
      frames.push(await page.screenshot({ type: "jpeg", quality: SCREENSHOT_QUALITY }));
    }
    if (state!.hero !== "done") fail(`The ${name} film ends with the hero's entrance "${state!.hero}", not done.`);
    return frames;
  } finally {
    await context.close();
  }
}

const decode = async (jpeg: Buffer) => new Uint8Array(await sharp(jpeg).removeAlpha().raw().toBuffer());

/** The film must start on a living background, not on a black or half-loaded page, and must not start on the page at rest. */
const MIN_BACKGROUND = 1;
const MIN_HERO = 3;

/** The loop's frames as JPEGs, in order, with the last frames dissolved into the background the loop starts on. */
async function cutLoop(raw: Buffer[], { width, height, name }: Variant, plan: OpeningPlan) {
  const { length, fade } = plan;
  const size = await sharp(raw[0]).metadata();
  if (size.width !== width || size.height !== height) fail(`The ${name} frames are ${size.width} × ${size.height}, not ${width} × ${height}.`);

  const jpegs: Buffer[] = [];
  for (const { tick, into } of loopPlan(length, fade)) {
    if (!into) {
      jpegs.push(raw[tick]);
      continue;
    }
    const mixed = blend(await decode(raw[tick]), await decode(raw[into.tick]), into.alpha);
    jpegs.push(await sharp(mixed, { raw: { width, height, channels: 3 } }).jpeg({ quality: 95, chromaSubsampling: "4:4:4" }).toBuffer());
  }

  // The loop starts on the living background and rests on the page: neither may be black, and they must differ.
  const first = await decode(jpegs[0]);
  const rest = await decode(jpegs[plan.rest]);
  const black = new Uint8Array(first.length);
  const background = meanDifference(first, black);
  const apart = meanDifference(first, rest);
  if (background < MIN_BACKGROUND) fail(`The ${name} film starts on a black page (${background.toFixed(2)} per byte): the background has not drawn.`);
  if (apart < MIN_HERO) fail(`The ${name} film's first frame is the page at rest (${apart.toFixed(2)} per byte from it): the page opened early.`);

  // How evenly the loop moves: the change from each frame to the next, over the whole loop.
  const steps: number[] = [];
  let before = first;
  for (let i = 1; i < length; i++) {
    const after = await decode(jpegs[i]);
    steps.push(meanDifference(before, after));
    before = after;
  }
  const stats = stepStats(steps);
  // The seam, against the steps the loop takes elsewhere, and against the seam the loop would have without the dissolve
  // (the page at rest, raw, beside the background it starts on).
  const seam = meanDifference(before, first);
  const undissolved = meanDifference(await decode(raw[length + fade - 1]), await decode(raw[fade]));
  console.log(
    `${name}: ${length} frames at ${FPS} fps; a step of the loop ${stats.median.toFixed(3)} per byte at the median and ${stats.largest.toFixed(3)} at most; ` +
      `${stats.repeated} repeated frames, ${stats.choppy} steps that stand out; seam ${seam.toFixed(3)} (without the dissolve ${undissolved.toFixed(3)}); ` +
      `the first frame is ${background.toFixed(2)} per byte from black and ${apart.toFixed(2)} from the page at rest`,
  );
  if (stats.repeated > 0) fail(`The ${name} film shows a frame twice ${stats.repeated} times (up to ${stats.longestRepeat} in a row): the page drew nothing between them.`);
  if (seam > stats.largest) fail(`The ${name} loop has a seam: ${seam.toFixed(3)} against ${stats.largest.toFixed(3)} for its largest step.`);
  return jpegs;
}

/**
 * Two passes of VP9 at `kilobits` a second, to `file`. The first pass only measures, so it runs at the speed libvpx
 * advises for it. The loop is one group of pictures: a key frame every few seconds would show as a pulse of the
 * picture's quality at that moment, and the loop only ever restarts from its first frame, which is the one key frame.
 */
async function encode(ffmpeg: string, jpegs: Buffer[], kilobits: number, file: string, scratch: string) {
  const pass = (number: 1 | 2, speed: number, to: string) => [
    "-hide_banner", "-loglevel", "error", "-y",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "pipe:0",
    "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p",
    "-b:v", `${kilobits}k`, "-maxrate", `${Math.round(kilobits * 1.5)}k`,
    "-deadline", "good", "-cpu-used", String(speed), "-row-mt", "1", "-tile-columns", "1", "-auto-alt-ref", "1", "-lag-in-frames", "25", "-g", String(OPENING.length),
    "-pass", String(number), "-passlogfile", join(scratch, "pass"), "-f", "webm", to,
  ];
  await run(ffmpeg, pass(1, 4, join(scratch, "pass1.webm")), jpegs);
  await run(ffmpeg, pass(2, 1, file), jpegs);
}

/** The frame of a WebM at `REST_AT`, where the page has opened and rests, as a JPEG poster. */
async function poster(ffmpeg: string, webm: string, scratch: string): Promise<Buffer> {
  const png = join(scratch, "rest.png");
  await run(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", "-i", webm, "-ss", String(REST_AT), "-frames:v", "1", png]);
  return sharp(png).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
}

/** What a WebM holds, read from ffmpeg's own report of it. */
async function describe(ffmpeg: string, webm: string) {
  // With no output given ffmpeg reports the input and exits with an error, which is the report.
  const report = await run(ffmpeg, ["-hide_banner", "-i", webm]).catch((error: Error) => error.message);
  const duration = /Duration: (\d+):(\d+):([\d.]+)/.exec(report);
  const video = /Video: (\w+).*?, (\d+)x(\d+)/.exec(report);
  const seconds = duration ? Number(duration[1]) * 3600 + Number(duration[2]) * 60 + Number(duration[3]) : NaN;
  return { codec: video?.[1], width: Number(video?.[2]), height: Number(video?.[3]), seconds };
}

const ffmpeg = playwrightFfmpeg();
const scratch = mkdtempSync(join(tmpdir(), "piloo-preview-"));
const server = await startServer();
// `fail` ends the process from anywhere, and the build's server must not outlive it.
process.once("exit", () => stopServer(server));
const loops = new Map<Variant["name"], Buffer[]>();
try {
  const browser = await chromium.launch();
  try {
    for (const variant of VARIANTS) {
      console.log(`Filming ${variant.name} (${variant.width} × ${variant.height})…`);
      loops.set(variant.name, await cutLoop(await film(browser, variant, OPENING), variant, OPENING));
    }
  } finally {
    await browser.close();
  }
} finally {
  stopServer(server);
}

try {
  mkdirSync(output, { recursive: true });
  for (const variant of VARIANTS) {
    const jpegs = loops.get(variant.name)!;
    const file = join(scratch, `preview-${variant.name}.webm`);
    let kilobits = FIRST_KILOBITS;
    for (let attempt = 1; ; attempt++) {
      console.log(`Encoding ${variant.name} at ${kilobits} kbit/s…`);
      await encode(ffmpeg, jpegs, kilobits, file, scratch);
      const bytes = readFileSync(file).length;
      if (bytes <= MAX_BYTES) break;
      if (attempt === 4) fail(`The ${variant.name} recording is ${bytes} bytes at ${kilobits} kbit/s, over ${MAX_BYTES}.`);
      kilobits = Math.floor(kilobits * 0.95 * (MAX_BYTES / bytes));
    }
    const still = await poster(ffmpeg, file, scratch);
    const { codec, width, height, seconds } = await describe(ffmpeg, file);
    if (codec !== "vp9" || width !== variant.width || height !== variant.height) fail(`The ${variant.name} recording is ${codec} ${width} × ${height}.`);
    if (Math.abs(seconds - LOOP_SECONDS) > 0.05) fail(`The ${variant.name} recording is ${seconds.toFixed(2)} s, not ${LOOP_SECONDS} s.`);
    const webm = readFileSync(file);
    writeFileSync(join(output, `preview-${variant.name}.webm`), webm);
    writeFileSync(join(output, `preview-${variant.name}.jpg`), still);
    console.log(`preview-${variant.name}.webm: ${width} × ${height}, ${seconds.toFixed(2)} s, ${webm.length} bytes; poster ${still.length} bytes`);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

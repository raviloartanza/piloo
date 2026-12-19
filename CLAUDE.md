# Piloo

This repository is one project of the Piloo workspace. The workflow, ticket lifecycle, quality gate, and file ownership are defined in the workspace `CLAUDE.md` two folders up and apply here unchanged. This file holds only what is specific to this codebase.

The project documents: [README.md](README.md), [docs/PRD.md](docs/PRD.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [DESIGN.md](DESIGN.md), [docs/SECURITY.md](docs/SECURITY.md), [GLOSSARY.md](GLOSSARY.md).

## Commands

The workspace standard (`STACK.md`, Project conventions). The Tech Lead changes a row only when this project differs.

| Purpose | Command |
| --- | --- |
| Install | `npm ci` |
| Run locally | `npm run dev` |
| Test | `npm test` |
| End-to-end test | `npm run test:e2e` |
| Performance test | `npm run test:perf` |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Build | `npm run build` |
| Derive icons | `npm run icons` |

- `test:e2e` and `test:perf` run against the build: run `npm run build` first. Each starts the standalone build itself (`npm start`, with `HOSTNAME` and `PORT`).
- Run `npx playwright install chromium` once. Playwright's Chromium also serves Lighthouse.
- `npm run icons` derives the icons again from `public/piloo_white.svg` into `src/app/` ([docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), Icon set). Run it after the PO replaces a logo file.
- `test:e2e` serves the build on port 3100, or on the port in `E2E_PORT`; `test:perf` serves it on port 3200, or on the port in `PERF_PORT`. Worktrees that run these checks at the same time each set both variables to ports of their own, for example `E2E_PORT=3141 PERF_PORT=3241`. The end-to-end suite asserts wall-clock timings, so its port must be free of any other server, and `test:e2e` stops with a port error when it is not. `test:perf` stops with `Port <n> is taken by another server` and reports no numbers when its port is held, because Lighthouse CI would otherwise measure whatever answers there. A value that is not a port number from 1 to 65535 stops either check and names the variable.
- `npm run lint` skips `design/prototype/**` (`eslint.config.mjs`): the reference prototype's bundle is not application code.
- `npm run dev` sends no Content Security Policy, because `next dev` needs `eval`; only a build sends it.
- Impeccable's detector and `shot` need `IMPECCABLE_BROWSER` set to an executable that starts Playwright's Chromium with `--no-sandbox`, for example a one-line script `exec <path> --no-sandbox "$@"`, where `<path>` is `chromium.executablePath()` from `@playwright/test`. Chromium does not start on this machine without the flag.

## Code conventions

Conventions a reader cannot infer from the code or the tooling: naming, module boundaries, error handling, patterns to prefer. Anything a linter enforces stays out. The Tech Lead seeds this before the first ticket; it grows from the Engineers' `DOCS:` lines.

- **Names** in code follow [GLOSSARY.md](GLOSSARY.md): `loader`, `rift`, `island`, `liveActivity`, `fxSwitch`, `ring`, `slot`, `card`, `preview`, never their synonyms.
- **One module per effect** in `src/effects/`, its file named after the `TOOLKIT.md` entry in kebab case (`sliding-highlight.ts`). It exports a setup function that returns a cleanup function, and it takes its timings from named constants at its top, in seconds, matching the Settings column of `DESIGN.md`.
- **Motion state has one owner:** the motion engine module. Effects ask it whether motion is on and register their GSAP work in its `gsap.matchMedia()` context; no other module reads `prefers-reduced-motion` or the FX switch.
- **Every animated unit has a final-state function** that sets the finished look at once. It runs on motion off, on `focusin`, when the unit is scrolled past at speed, at the end of the unit, and on an uncaught error, so nothing in view is ever left hidden. A unit wholly out of view returns to its hidden start state, so its entrance replays when it comes back into view. An effect that keeps a running timeline kills it in its final-state and reset functions, so an entrance cut short cannot finish later and show a unit that has been put away. Units are armed with `onView(ctx, units)`, which takes the setup's context and returns the cleanup.
- **Hidden start states** exist only in CSS under the root's motion-on state set by the pre-paint script; markup is always rendered at its final size and place. The pre-paint script is the failsafe until the motion engine takes over (`data-engine` on the root). A failsafe that reacts to an `error` event checks where it comes from (`ownFailure` in `src/effects/pre-paint.ts`): the page's own scripts only, never one another party inserted.
- **Timing in tests:** an end-to-end test never asserts an animation's timing by sampling frames, because a slower runner samples late. Read the timeline in a unit test, or use a fake clock. To scroll in Playwright, move in steps under 0.45 of the viewport about 50 ms apart; one instant jump counts as scrolled past at speed.
- **Animate `transform` and `opacity` only** (the exceptions are the island, which writes its own width and height, as its TOOLKIT entry says, and the buttons' build entrance, which animates the hard shadow through `--s`, as the reference does); set `will-change` when a unit starts and clear it when it ends; snap edges to device pixels through the shared helper (`src/effects/device-pixels.ts`, `snap` and `stroke`), never by hand.
- **The page opens once.** While `data-loader` is on the root (value `on` during the film, `rift` during the rift and its beat), the page is closed: `registerSetup` holds every setup that is not `{ early: true }` until `openPage()`. A unit's host must not contain a control that takes focus while the unit runs, because `focusin` runs the unit's final state (the loader has no control that takes focus; the island is not a unit).
- **The cat** reuses the role bubble's classes (`bubble-pop`, `bubble-box`, `bubble-tail`), so a test of the hero's bubble names it through `[data-bubble]`. Three.js is shared by the scene's chunk and the cat's chunk, so a spec never expects exactly one chunk with Three.js in it. The cat's specs run at 1100 × 720 with `test.slow()`, and a still-frame spec on a laptop waits for `data-cat-ready` first. The cat's code measures the hero's text by class (`.hero-name`) and the window by `document.documentElement.clientWidth`, never `innerWidth`.
- **End-to-end specs** of a card's playback poll `video.paused` and `currentTime` with `expect.poll`; a spec that reads a card's shadow or border waits for its transition to settle. Screenshot pairs hold both recordings at frame 0, because the reference resets its recording to 0.
- **End-to-end specs** of frame requests read the root's `data-frame-loops` to tell which loop asks for frames, never a count of `requestAnimationFrame` calls; after a keyboard step or a scroll that brings a new card into view, they wait for that card's still frame before they measure rest.
- **End-to-end specs** wait for the hero's `data-entrance="done"` before they scroll to Projects, and name the hero heading `.hero-name`, never `[data-name]`, which the island uses too. They import `test` and `expect` from `./support`, never `test` from `@playwright/test` (an ESLint rule enforces it): `support.ts` starts each test in a tab that has seen the loader, and `test.use({ loader: "run" })` plays it. A loader test installs the fake clock, pauses it at 1 s before `goto`, and moves it with `runFor`. A spec that reads the rift's first frame moves the clock a millisecond at a time and stops when `data-loader` becomes `rift`: the rift's plan is seeded at random and moves with the clock, and for a few seeds in a hundred its crack is 80 px or more from the centre within about 100 ms. A spec that needs only the end of the rift jumps over it with `page.clock.fastForward`, then lets the beat pass. `support.ts` also holds the trace helper `ownLongestTask` (the longest task the page itself ran in a window), and starts every test without WebGL, because the test Chromium draws WebGL in software on the main thread and the background's frames would move other specs' timings; a test about the background draws it with `test.use({ webgl: "on" })`, and a test that opens a context of its own with `browser.newContext` calls `withoutWebgl(context)` from `./support`. With FX on the island is hidden until its droplet hands over, so a spec that Tabs into the island or reads its controls calls `whenSettled` first; a held-clock spec moves the clock 2 s with `onHeldClock` before it reads the island; a spec that cuts the entrance short changes the reduced-motion preference (`page.emulateMedia`), because the FX switch is out of reach while the island is hidden; a spec of a failsafe holds the script chunks with `page.route("**/_next/static/**/*.js")` and releases them.
- **Scrollbars in specs:** `playwright.config.ts` starts the browser with its scrollbars (`ignoreDefaultArgs: ["--hide-scrollbars"]`), as a laptop's window has them, so with `scrollbar-gutter: stable` the window is 15 px narrower than `viewportSize()` and `vw` follows it. A spec that needs the window's width, its centre, or the `vw` basis reads `document.documentElement.clientWidth`; a spec that measures the gutter reads `innerWidth - document.body.getBoundingClientRect().width`, because the root's `clientWidth` counts a reserved gutter in when no scrollbar is shown; a still-frame screenshot spec draws the scroll thumb clear (`html { scrollbar-color: transparent transparent }`).
- **The Thinking Orb Cursor** sets `data-orb` on the root (`cursor: none` on the page); the orb element carries `data-mode`, `data-label`, and `data-flip`, and its frame loop is `thinking-orb-cursor`. The words of the cursor labels are the type and constants in `src/effects/cursor-labels.ts`: markup carries them as `data-cursor`, the ring writes each card's word (`cardCursor`), and `Button` takes a required `cursor` prop. A spec that moves the mouse on a laptop skips the touch projects through `onLaptop`.
- **Small Red or Ink mute text straight on the background** takes the `.text-halo` class (four 1 px Black text shadows, `DESIGN.md`, Accessibility).
- **A frame loop asks for frames only while there is something to draw** (`createFrameLoop`, `src/background/frame-plan.ts`) and creates no object per frame. An effect's loop rides the page's ticker through `createTickerLoop(name, plan, draw)` (`src/effects/ticker-host.ts`), never a permanent `gsap.ticker.add`: GSAP's ticker sleeps only when its own timeline is the sole listener, so one permanent listener keeps the whole page asking for frames. The loop's name is unique; the root's `data-frame-loops` lists the loops on the ticker.
- **A data attribute that marks a part of one component is unique across the page** (the island owns `data-stage` and `data-tools`; the ring's scroller is `data-ring-stage`), and a test never takes an element under another component's mark as its own. **A unit's name is unique too:** the section headings own `projects` and `contacts`; the ring is `ring`, the Contacts panel `contacts-panel`, the footer `footer`, and the divider between Projects and Contacts `divider`. A section shorter than the window ends the page before its top reaches the window's top, so a spec that scrolls to a section allows the end of the page.
- **Filesystem reads in `src/content/`** carry `/*turbopackIgnore: true*/` on `process.cwd()`, the directory, and the file path, or Turbopack traces the whole project and warns.
- **Component CSS sits beside its component** (`hero.css`, `button.css`), imported by it; `globals.css` holds the tokens and the root rules.
- **Server components by default;** a client component only for something interactive or animated, kept as small as the interaction.
- **Content** is read only through `src/content/`; a section never imports a JSON file directly.
- **Check-only parts of the reference prototype never ship** in the production build: its URL parameters (`?skip`, `?settle`, `?fx=off`, `?debug`, `?fps`, `?beat`, `?loader`, `?rift`, `?riftdir`, `?seed`, `?cat`, `?idle`, `?at`, `?island`, `?slot`, `?drag`, `?focus`, `?step`), its `window` globals (`__piloo` and every other `__` name), the background's hooks (`bench`, `simAt`, `placeOf`, `shootingStar`, `cometInfo`, `debugView`), the cat's `lab` and `force`, the `dbg` and `ff` helpers, the island's held-spring mode, the frame meter, and `states.html`. A test reaches the film, the island, and the ring through their exported functions or the DOM, never through a global.
- **The loader film and the island are functions of time:** a unit test reads the film from its timeline and steps the island's springs by hand; no test samples frames.

## Agent skills

### Issue tracker

Tickets live in this repository's GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

A ticket ready for an agent carries `ready-for-agent`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` at the repository root. See `docs/agents/domain.md`.

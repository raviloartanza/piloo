# Architecture — Piloo

<!-- ARCHITECTURE owns the "how". Every decision is written with its reason; when a decision changes, its section is overwritten. Security controls live in SECURITY.md. -->

## Technology Stack

| Layer | Technology | Reason |
| --- | --- | --- |
| Language | TypeScript, strict mode | Workspace standard |
| Framework | Next.js, App Router, `output: 'standalone'` | Workspace standard. The site is one statically rendered page; it has no server route |
| Styling | Tailwind CSS v4, through `@tailwindcss/turbopack` | Workspace standard; the tokens of `DESIGN.md` live in its CSS theme |
| Runtime and packages | Node.js active LTS, npm | Workspace standard |
| Unit and component tests | Vitest | Workspace standard |
| End-to-end tests | Playwright | Workspace standard |
| Performance checks | Lighthouse CI | Workspace standard |
| Static checks | ESLint, `tsc --noEmit` | Workspace standard |
| Repository and CI | GitHub, GitHub Actions | Workspace standard |
| Hosting | This machine through Cloudflare, as the main application at `piloo.site` | Workspace standard |
| WebGL | Three.js | Brought by Interactive Shader Background, 1-Bit Dithering, ASCII Effect, Interactive Particle Field, Parallax, Shooting Star, and Virtual Pet (`DESIGN.md`, Effects): one WebGL canvas draws the background and the cat |
| Animation engine | GSAP with ScrollTrigger and SplitText | Brought by Entrance Choreography, Masked Rise, Block Reveal, Stagger Reveal, Sliding Highlight, Pixel Transition (button form), Stripe Wipe, and Virtual Pet; the one animation engine (`TOOLKIT.md`, Choosing tools). Effects whose entries say `None` are built with the browser alone or with GSAP where the application already uses it |
| Brand icons | Simple Icons | The technology logos on the skill cards (FR-10); the contact rows carry Pixel Icons, not brand marks |
| Fonts | Self-hosted WOFF2 through `next/font/local` | Pixelify Sans, Departure Mono, JetBrains Mono, and Antonio (`DESIGN.md`, Typography); no request to a font service. Only Antonio preloads: every preload is a request ahead of the scripts that play the entrances, so a ticket that puts more text on the first paint preloads its face |

No outside service, database, or secret is used.

## Components

- **Page shell** (`app/layout.tsx`, `app/page.tsx`): the static page, its metadata and icons, the fonts, and an inline script that runs before first paint to set the motion state on the root element (FX switch from `localStorage`, reduced-motion preference, and whether the loader still has to play in this tab, from `sessionStorage`). The header and the three section headings paint from the first screen, so the first paint always has content (a page that paints nothing gets no Lighthouse score, `NO_FCP`); until a section's content exists, it is a `100dvh` placeholder under its heading. The inline script (`src/effects/pre-paint.ts`) sets two attributes on `<html>`: `data-fx`, the visitor's choice (`localStorage` key `piloo-fx`, `on` or `off` only), and `data-motion`, what the page does. It is also the failsafe until the motion engine takes over (`data-engine` on the root). It also sets `data-loader="on"` when motion is on and `sessionStorage["piloo-loader"]` is not `seen`; the failsafe removes `data-loader` together with `data-motion`. In the capture phase it removes `data-motion`, which shows every final state as a page with no script does, when `ownFailure(event, location.origin)` holds: a script element under the page's origin fails to load, or an uncaught error comes from a file under it (an inline script reports the page's address). A failure from another origin, such as a beacon a CDN inserts and the Content Security Policy blocks, is ignored. `ownFailure` is passed to `prePaint` as an argument, so the stringified script stays self-contained, and the engine's window `error` listener uses it too. `unhandledrejection` still shows every final state, because a failed lazy plugin load rejects a promise. `og:image` is an absolute address built from `metadataBase` (`https://piloo.site`), so a link shared from a preview names the production image.
- **Motion engine:** one module that owns GSAP, registers its plugins, holds the `gsap.matchMedia()` conditions (reduced motion and the FX switch), each unit's entrance state (played, or returned to its start state once wholly out of view, so it replays), and the scroll batching of entrances. Every effect module asks it whether motion is on. `gsap` is pinned at 3.15.1.
  - **Units:** `createUnit(name, host, finish)` returns a unit with `state` (`wait` while `data-entrance` is absent, `run`, `done`), `shown`, `begin()`, `final()`, `reset()` (finish, then remove `data-entrance`, so the CSS start state returns), and `dispose()`.
  - **Replay:** `onView(ctx, [{ unit, play }])` takes stock of the units with `stepFor` (`src/effects/replay.ts`). Once ScrollTrigger has loaded, it arms two `ScrollTrigger.batch` calls inside `ctx.add`: play (`clamp(top 88%)` to `clamp(bottom 12%)`, `onEnter` and `onEnterBack`; a jump shows the final state) and reset (`top bottom` to `bottom top`, `onLeave` and `onLeaveBack`). One batch cannot do both, because its `onLeave` fires at the end of the play range while part of the unit is still in view. A setup that runs again (FX switch back on, preference changed) keeps what is in view final and returns the rest to its start state.
  - **Page open:** while `data-loader` is on the root, the page is closed: `registerSetup` holds every setup not marked `{ early: true }` until `openPage()`, and `pageOpen` tells whether it has run.
  - **Header:** its unit does not use `onView`; it plays once and is never reset.
  - **Not yet:** one `ScrollTrigger.batch()` per kind of unit, due with the first ticket whose units come into view together.
- **Effects:** one module per effect of `DESIGN.md`, named after its `TOOLKIT.md` entry, built as that entry says. Sections import the effects they use; an effect never imports a section.
- **Background:** the Three.js scene, mounted once in a fixed canvas behind every section, holding the dither, ASCII, particle, and comet layers and the cat. It pauses while the tab is hidden and draws a still frame when motion is off.
- **Loader and rift:** client components shown only when the root says the loader plays; the loader hands its last frame to the rift, and the rift removes both when the page is open.
- **Sections:** Header, Hero, Projects, Skills, Contacts, Footer. Each is a server component for its markup and content, with client islands only for its interactive parts (carousel, dialogs, FX switch, clock, contact links).
- **Content loader:** reads and validates `content/` at build time and hands typed data to the sections. Invalid content fails the build with the file and field named.
- **Loading order:** the first paint needs only the page shell, the server-rendered sections, and the loader. The Three.js scene (background and cat) is its own chunk, loaded after first paint, so the loader and the hero's text never wait for it, and the cat's model and rig load only on the laptop. Modules of effects that need a hovering pointer (Thinking Orb Cursor, Magnetic Button, Tilt Card, Text Scramble, and the hover forms of Pixel Transition and Stripe Wipe) load only under `(hover: hover) and (pointer: fine)`. Reason: prototype E, shipped as one 258 KB compressed bundle evaluated before the page settled, scored 100 on Lighthouse's desktop preset but about 76 on its mobile preset, under the Quality bar's 90 (`STACK.md`). ScrollTrigger is imported dynamically after the first scroll, key press, or touch, or after 2.5 s, which keeps the mobile Largest Contentful Paint under 2.5 s; a jump while it loads counts as scrolled past.
- **Icon set:** `npm run icons` (`scripts/derive-icons.ts`) derives the icons of `STACK.md` (Project conventions, Icons) from the copy in the repository, `public/piloo_white.svg`, on Black, and writes them to `src/app/`: `icon.svg`, the favicon, an SVG on a rounded square whose corner radius is 20% of its width; `favicon.ico`, the same favicon drawn at 16, 32, and 48 px, served at the site root; `apple-icon.png`, the iOS icon, 180×180, edge to edge with square corners; and `opengraph-image.png`, the link preview image, 1200×630. `sharp`, the version `next` depends on, rasterises the SVG. When the PO replaces a logo file, copy it over `public/piloo_black.svg` or `public/piloo_white.svg` first, then run `npm run icons`.

## Data Model

Terms follow [GLOSSARY.md](../GLOSSARY.md).

- **Project:** `slug`, `name`, `category`, `version` (from the application's latest release), `description` (one sentence), `url` (its address), `repo` (link to its repository, optional while private), `logo` and `preview` (image files under `public/projects/<slug>/`), `order` (its slot, 1 to 10). At most ten; slots without a project show the empty state.
- **Skill:** `id`, `name`, `group` (one of the five skill groups), `level` (`core`, `proficient`, or `familiar`), `description` (one sentence), `icon` (the Simple Icons slug).
- **Skill group:** `id` and display name: UI/UX Design, Software Engineering, DevSecOps and CI/CD, Observability, Infrastructure.
- **Contact channel:** `kind` (email, WhatsApp, Instagram), `label`, `address` as displayed, and the parts the link is assembled from (SECURITY.md, Input Validation).

## Data Flow

- **Build:** the content loader reads `content/projects/*.json`, `content/skills.json`, and `content/contacts.json`, validates them, and the page is rendered to static HTML with every section's content in it.
- **Version:** the build takes the site's version, shown in the loader's `--version` answer and in the footer, from the release tag of the commit it builds; a commit without a tag takes the latest tag before it, and before the first release the version is `v1.0.0`. The tag stays the only place the number is written (`CLAUDE.md` of the workspace, Releases). In a checkout the build asks `git describe`. The tarball `bin/deploy` builds from has no `.git`, so `.git_archival.txt` (marked `export-subst` in `.gitattributes`) carries the `git describe` result that `git archive` wrote; `scripts/site-version.ts` reads either. The version reaches the build as `SITE_VERSION` and the page as `<meta name="version">`.
- **First paint:** the inline script sets the motion state; with the loader due, the loader's veil covers the page from first paint, and the page behind is made `inert` at hydration, about 50 ms after first paint; without it, entrances start as sections come into view.
- **Runtime:** the browser fetches only the site's own files (HTML, scripts, styles, fonts, images). Visitor state is two values on the visitor's own device: the FX choice (`localStorage`) and the loader-seen flag for the tab (`sessionStorage`). Nothing is sent anywhere.

## API Contracts

None: the site has no server route and calls no outside API. Outbound links open the visitor's own mail client, WhatsApp, or Instagram.

## Environments and Deployment

- **Production:** https://piloo.site, the workspace's main application (`bin/deploy main PL`, through the PO's approval prompt, once before the first release); `piloo.piloo.site` and `www.piloo.site` lead to it.
- **Preview:** `https://pr-<number>-piloo.piloo.site`, behind the preview password.
- **Prototypes:** `https://proto-piloo.piloo.site`.
- **Variables:** none.
- **Search engines:** production may be indexed; previews and prototypes are closed to them (`STACK.md`, Hosting).

## Testing Strategy

- **Unit (Vitest):** content validation (every rule, with a failing example each), the progress glide and timing helpers of the loader, the geometry helpers of the Sliding Highlight, the Typewriter's sequencing, the motion state rules (FX persistence, reduced motion, loader once per tab), and the contact link assembly.
- **Component (Vitest):** each section renders its content from fixture data, including the empty project slot and a filled one.
- **End-to-end (Playwright, against the build):** specs import `test` from `e2e/support.ts`, which skips the loader unless a spec sets `test.use({ loader: "run" })`. Every test runs at the three sizes of the Quality bar (`STACK.md`): the loader runs, waits, and launches by click, tap, and Enter; a second load in the same tab skips it; reduced motion and FX off show every final state with no loader; keyboard reaches every control in order and dialogs trap and return focus; the carousel moves by drag, swipe, and arrow keys; contact links open the right addresses; no layout shift after content appears; screenshots at device scale factors 1, 1.25, and 1.5 show no seams in the loader, the nav highlight covering each label, and the hero name not moving after its entrance; with JavaScript off every section's content is present; on the tablet and the phone the cat is absent, the native cursor stays, and hover effects do not run.
- **Performance:** `test:perf` runs Lighthouse CI on the page as the Quality bar says, on the mobile and desktop presets. Beyond it, a Playwright performance trace after launch reports no task longer than 50 ms during the rift, the hero entrance, and a scroll through the page (NFR-05).

## Directory Structure

| Folder | Holds |
| --- | --- |
| `src/app/` | Layout, page, metadata, and the derived icons |
| `src/components/` | One folder per section (the header's is `header/`), `section.tsx` and `section-heading.tsx`, the section list in `sections.ts`, the loader (`loader/loader.tsx`), the rift, and shared interface components |
| `src/effects/` | One module per effect, named after its `TOOLKIT.md` entry (`entrance-choreography`, `block-reveal`); the motion engine (`motion-engine`, with its replay rules in `replay`); `pre-paint`, the inline first-paint script; the loader's `terminal-boot-loader` (setup), `boot-timeline` (clock and constants), `boot-layout` (whole-pixel grid, box glyphs as rectangles), and `boot-panel` (canvas drawing); and `device-pixels`, the shared snapping helper |
| `src/background/` | The Three.js scene: layers, shaders, the cat's model, rig, and behaviour |
| `src/content/` | Content loading, types, and validation |
| `src/styles/` | `globals.css` (the Tailwind theme with the `DESIGN.md` tokens), `fonts.ts`, and `fonts/` with the WOFF2 files and their SIL OFL licences, read by `next/font/local` |
| `content/` | Projects, skills, and contacts as JSON files |
| `public/` | `piloo_black.svg` and `piloo_white.svg`, and the project logos and previews |
| `scripts/` | Icon derivation from the logo files; `site-version.ts`, the version rule `next.config.ts` reads; `test-port.ts`, which reads `E2E_PORT` and `PERF_PORT`; and `require-free-port.ts`, which stops `test:perf` when its port is held |
| `e2e/` | Playwright tests |

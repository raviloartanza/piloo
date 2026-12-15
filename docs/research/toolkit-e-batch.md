# Toolkit batch from prototype E

Facts read from the built prototype E (`.prototypes/e-round3/`, round 19), used to write and correct the `TOOLKIT.md` entries once E was final. Paths are under `src/` of that prototype; the prototype is never committed, so this note keeps what the entries rest on.

## Terminal loader (`loader.js`) -> new effect Terminal Boot Loader

- One canvas 2D (`#cv-canvas`, panel size x dpr, dpr capped at 2), redrawn whole by a `requestAnimationFrame` loop every frame until launch; the DOM animates opacity only (loader.js:286-289, 353-378).
- Veil over the live background (76% black) with 1 px scanlines every 4 px at 3% white; the panel fades in over 0.28 s ease-out (style.css:27, 84, 87, 96).
- Title bar: logo, application name in Antonio at 60% of the logo height, decorative window controls drawn as rectangles (loader.js:107, 127-137).
- Each character fades in over 70 ms (smoothstep). Command lines type, a dim version line answers `--version`.
- Frame of box-drawing characters: edges draw from the top-left corner both ways round, 600 ms plus a 170 ms fade.
- Banner letter by letter: each letter's solid cells flicker random glyphs (`# % @ * + =`) in the accent at two strengths, a cell swapping no faster than every 56 ms, for 220 ms; then lock left to right over 160 ms (+8 ms per row) into solid rectangles; outline shadow (box-drawing characters) fades in over 110 ms; the next letter starts at 60% of the previous one (loader.js:69, 203-215).
- Divider row joined to the frame, letter-spaced subtitle typed at 13 characters per second; everything whole, then a 250 ms beat, then the loading line (loader.js:74-77).
- Loading line exactly the frame's width on the same character grid: `loading [` + cells + `] ` + percentage right-aligned in 4 characters (cells = frame width - 15) (loader.js:49, 52).
- Progress: ease 0.5 u + 0.5 smoothstep(u) over a minimum of 5050 ms; the shown value glides toward min(tasks done, clock), floor 0.45/s, cap 1.5/s; the cell being filled fades in in the accent, full cells are white rectangles only (loader.js:81-82, 247-249, 357-362).
- Launch line typed at 45 characters per second; a native `<button>` placed over it, named by its text, takes focus when it starts typing; presses before it shows are ignored, a press while it types is queued; Enter anywhere, Space on the button, a click or tap anywhere launch (loader.js:291, 338-342, 366-374).
- Underline draws over 0.5 s; white on keyboard focus, accent on mouse hover, eased (exp(-14 dt)).
- Cursor: block after the typing line, hidden while the frame builds and for the whole loading line, steady 300 ms then a cosine blink of 1.1 s period (loader.js:231, 270).
- Pixel snapping: character cell a whole number of px wide (5-11), panel of the screen's parity, banner and bar rectangles on device pixels (loader.js:104, 111-112, 209-211, 245-249).
- Hand-over: `paintLast` draws the loader's last frame into the transition's bitmap (loader.js:309-316).
- Accessibility: panel canvas `aria-hidden`; a visually hidden progressbar with `aria-valuenow` in steps of 5; page behind `inert` and scroll-locked until the reveal ends; reduced motion or motion off: no loader (main.js:76-95, loader.js:297).
- Cost: full redraw and a `measureText` per frame, about 10 s; boot long tasks are the page's own, none during the run.

## Rift (`rift.js`) -> Pixel Transition, rift form

- One canvas 2D, fixed, `image-rendering: pixelated`, smoothing off, dpr capped at 2; an offscreen copy holds the veil plus the loader's last frame and cover blocks are drawn from it with `drawImage` (rift.js:41, 61-64, 207-210, 252).
- Crack starts at the centre block at t=0, runs left and right at once (or vertically), one block (12 px) thick, wandering 3-6 rows at most; crack time min(1250, 700 + columns x 9) ms +/-3% (rift.js:18, 67-68, 127).
- Segments 2-8 columns, pauses 28-83 ms (14%: 120-210 ms), sweep 7-15 ms per column, 30% stutter 30-100 ms, 30% branch 2-5 long (rift.js:69-77, 99-111).
- Right half mirrors the left with irregularities: 14% of segments +/-1 length, 7% change direction, timings x0.8-1.2, 72% of branches kept, 6% new (rift.js:81-90).
- Each column opens 650 ms (+/-35) after the crack passes; fully open at 3.7-4.4 s; chunks 1-5 blocks wide, 1-4 high; depth curve x^1.55; neighbouring columns never differ by more than 4 blocks; blocks vanish at once, nothing fades (rift.js:22-23, 131-155, 175-183).
- Heat bands by distance from the gap: white < 1.9 blocks, orange < 4.2, red < 7; re-rolled every 110 ms; band widens over 400 ms; embers on 7.5% of blocks ahead; crack line white to orange over 70-330 ms with flares; a spark for the first 220 ms (rift.js:20-21, 189-205, 248).
- End: canvas and cover removed, then a 200 ms beat with only the background (rift.js:259-260, main.js:37, 108).
- Reduced motion: cover fades out over 180 ms (rift.js:15, 33-35).

## Button pixel fill (`pixfill.js`) -> Pixel Transition, button form

- Every primary and outlined button; one lazily created canvas 2D per button, `aria-hidden`, over the border box; one GSAP tween per diagonal drawn on the GSAP ticker only when something changed; `ResizeObserver` rebuilds the grid (pixfill.js:20-21, 32, 43, 81, 88).
- Cells about 7 px (cols = round(W / 7)), edges on device pixels; fill on a diagonal from the bottom-left to the top-right; each cell 0.15 s, whole fill 0.33 s, `power2.out`; a cell grows from 0.6 to full size as its alpha rises; leave clears in the same order; a reversal restarts from the current value (pixfill.js:16-17, 36-39, 61-69, 83-89).
- Filled button: cells in a second accent under the dark label. Outlined button: light cells on a canvas above the label, which draws a dark copy of the label with `source-atop` (pixfill.js:29, 72-75).
- Blocked until the button's entrance ends; touch: no fill; `:focus-visible` fills like hover; reduced motion or motion off: full or empty at once (pixfill.js:23, 82-100).

## Nav highlight (`header.js`) -> new effect Sliding Highlight

- One `aria-hidden` element, 1000 px wide, moved by `translateX(l) scaleX(w / 1000)` with origin `0 50%`; GSAP tweens a plain `{l, r}` object and renders on update (header.js:75, 78, 123, 130).
- Geometry from rendered boxes: `getBoundingClientRect` of the number and label spans, minus the label's trailing letter-spacing; side bearings from canvas `measureText` at 8x, clamped 0-2.5 px; baseline from a zero-size probe; 10 px room each side; height fixed (23 px), centred on the capitals; every edge snapped to device pixels, width picked within +/-2 device px so the block centres (header.js:84-116).
- Re-measure on `resize`, `document.fonts.ready`, fonts `loadingdone`, a `ResizeObserver` on nav, header, links and spans (acting once per frame and only when the width signature changed), and a `matchMedia('(resolution: Ndppx)')` watch re-armed after each change; skipped while a label's scramble runs (header.js:93-98, 156-172).
- Active item from an `IntersectionObserver`, rootMargin `-45% 0px -50% 0px`, over the hero and the sections; the hero means no active item; the active link gets `aria-current="location"` (main.js:114-117, header.js:147).
- Grow from the item's left edge: `expo.out` 0.45 s. Slide: leading edge first, `expo.out` 0.32 s; trailing edge `power3.out` 0.36 s after 0.09 s. Retract to the left edge: `power3.inOut` 0.4 s (header.js:132-151).
- Text under the block turns dark: per-frame custom properties `--hl-l`, `--hl-r` on the text spans (they repaint); outside the block the text keeps its own colours (header.js:124).
- `will-change: transform` only while running; motion off or reduced motion: the block jumps into place; hidden until the header's entrance ends (css:129, 536; header.js:128, 150, 173).
- Pitfalls the code warns of: guessed glyph metrics, values cached before the fonts load, 1 px boxes (header.js:63-69).

## Hero name (`enter.js`) -> new effect Masked Rise

- Letters wrapped by hand: `<span aria-hidden>` mask (`clip-path: inset(-.5em -.2em -.08em -.2em)`, fixed) holding the letter span; `aria-label` on the heading (enter.js:121-123, css:540).
- Letters rise `yPercent` 135 -> 0, 0.7 s `expo.out`, 0.055 s apart; offset text-shadow in the accent slides out from 0 to 0.05 em, starting 0.18 s after the last letter starts, 0.5 s `power2.out` (enter.js:126-128, css:186).
- Plays 200 ms after the transition ends (main.js:37, 103-109).
- At the end the letters stay split and only the mask is dropped (`clip-path: none`): restoring the plain text re-kerned the pairs and moved letters by about 5 px. No `will-change` on the word or the letters: removing the layer moved glyph edges by a fraction of a pixel (enter.js:29-32, 106-108).
- Tagline lines: SplitText lines rise from `yPercent` 115, 0.7 s, 0.07 s apart, reverted after (enter.js:35, 82, 130).
- Hidden start only under `html.arm[data-motion=on]`; motion off: final at once, no split; focus inside shows the final state (css:539, enter.js:241, 250-251).

## Entrance choreography (`engine.js`, `enter.js`, `deal.js`, `dividers.js`) -> new effect Entrance Choreography

- Each host is one unit, played once per visit (a `played` set); `ScrollTrigger.batch` start `clamp(top 88%)`, `once`, interval 0.04, `batchMax` 8 (engine.js:25, 34-43).
- Jump past (a scroll over 45% of the viewport in one frame, velocity over 2200 px/s, or host already off screen) -> final state, no animation (engine.js:14-16, 40-41).
- Final state also on unit end, motion switched off, `focusin`, and a script error (enter.js:14-16, 250-251; main.js:29-31).
- `gsap.matchMedia` with `reduce` / `ok` conditions plus the page's motion attribute; toggling the switch calls `gsap.matchMediaRefresh()` (engine.js:46-58).
- Eases `power3.out` and `expo.out`; no `steps()`, no clip-path sweeps; `will-change` set when a unit begins, cleared when it ends (enter.js:9-12, 32, 38).
- Frames drawn by 4 strips scaling clockwise 0.11 s apart, then fading over 0.35 s (enter.js:58-67).
- Header: rule 0.7 s, items drop from y -12 0.55 s 0.05 s apart, clock digits roll 0.5 s and lock in turn (enter.js:115-119, header.js:11-17).
- Buttons build frame, fill, label, shadow in order (enter.js:71-78, 136).
- Cards slide 90 px -> 0 over 0.9 s 0.1 s apart (on-screen cards only); ASCII digits type on over 0.9 s `power1.inOut`; a counter counts 0.7 s with its width locked and `aria-live` off until the end (enter.js:166-184).
- Contacts: frame 0.6 s; statement lines rise inside `overflow: clip` masks; links slide 56 px -> 0, 0.1 s apart (enter.js:200-214).
- Footer: rule 0.8 s, then brand, columns, copyright rise (enter.js:219-226).
- Dividers print inside their own canvas, `power2.out` 0.9 s with a soft 10-column front; never clip a canvas (enter.js:86-92, dividers.js:17-19).

## Role bubble (`roles.js`) -> new effect Typewriter

- Types 40-85 ms per letter (random), holds 2.4 s, erases 28 ms per letter, 0.3 s gap, next role; starts 0.25 s after the bubble pops (`back.out(1.6)` 0.55 s) (roles.js:8-10, 57-60, 75; enter.js:133-134).
- Box width follows the text with a damped glide (`damp(..., 20, dt)`), snapping within 0.4 px; stays inside screen gutters; tail at least 12 px from the bubble's edges (roles.js:32-44, 64).
- Block cursor 7 x 15 px pulsing opacity 0.2 -> 1 every 1.1 s (css:215-216).
- Motion off or reduced motion: the first role, no cycling, no cursor; the bubble is `aria-hidden`, a visually hidden line lists every role (roles.js:48, css:217-218, index.html:75, 79).
- One shared rAF ticker; text measured and position written only on change (roles.js:43, 63).

## Block Reveal as built (`blockreveal.js`)

- `scaleX` bar only, no clip: grow 0.36 s `power2.inOut` origin left; at 0.36 s the title shows and the origin flips right; retract 0.46 s `power2.inOut`; `will-change` only while running (blockreveal.js:3, 9, 33-41; css:510-511).
- Number badge fades and rises from y 9 at 0.06 s, 0.5 s `power3.out`, counts up 0.5 s `power2.out` in whole steps; a visually hidden span holds the final number (blockreveal.js:43-45, index.html:92).

## Stagger Reveal as built (`deal.js`)

- Group by group at 88% of the viewport: the group's rules draw 0.7 s, label lines rise 0.08 s apart, count fades in at 0.26 s; cards start 0.3 s after the group (deal.js:43-48, 60).
- Cards FLIP from 36 px above the grid's top centre, 0.06 s apart, spread capped at 0.5 s, turned +/-3-8 degrees, landing 0.75 s `power3.out` (deal.js:11, 34-40, 50).
- Level blocks lit at 85% of a card's landing, then 90 ms apart, colour fade 0.35 s (deal.js:11, 52; css:516).
- Focus inside the grid shows every card (deal.js:63-66).

## Cat (`cat.js`, `rig.js`, `catbrain.js`, `bg.js`) -> new effect Virtual Pet

- Procedural voxel model of 21 rigid bones sampled as hollow shells, drawn as Three.js `Points` in the shared background canvas; poses from a bone rig, never a particle morph; voxel size clamp(anchor height / 66, 3, 12) px (cat.js:1-12, 115-244; rig.js:1-6; bg.js:7-14, 267-300, 550).
- Entrance: GSAP timeline on {show, dy, sx, sy}, 200 ms after the transition: pose `hopA`, show 0 -> 1 over 0.14 s `power1.out` about 9 voxels above, fall 0.2 s `power2.in`, squash 1.17 / 0.74 over 0.07 s, rebound 0.97 / 1.05 over 0.12 s plus pose `sit` 0.42 s, settle 1 / 1 over 0.16 s `power2.inOut`; ends at 0.95 s; squash about the floor point (enter.js:137-148; bg.js:158-159, 336-337).
- Pose blends 0.3-0.9 s, per-bone delays up to 0.24 s, easeOutBack mix; idle pick every 5-12 s (first after 3-6 s), blink every 3-6 s; sleep after 5 s with no input; pointer rest 0.5 s slow blink, 1.5 s purr; touch long-press 550 ms (rig.js:202-216; catbrain.js:7-41, 67-69, 231-233).
- Only at >= 1024 px; paused off screen; built once at boot, yielding after each bone (bg.js:341, 555-559; cat.js:240).
- A native `button` over the cat with a state-dependent `aria-label`, hidden until formed; bubble `aria-hidden`; motion off: placed whole and sitting (catbrain.js:40, 100, 247-248; index.html:181-182).

## Stripe Wipe as built (`wipe.js`)

- Contact rows only; 12 strips, each a window (`overflow: hidden`) holding a wiper with the fill and a dark clone of the row; wiper `translateY(v%)`, clone `translateY(-v%)` so the label never moves (wipe.js:13-39; css:383-389).
- One GSAP tween per strip from its current value, 0.18 s, 0.011 s apart, `power2.out`, ending about 0.30 s; a reversal scales the duration by the distance left (0.45 + 0.55 x dist); leave sinks back left to right; strip edges on device pixels, each 2 device px under its right neighbour (wipe.js:33-34, 55-61).
- Built lazily on first hover or focus, rebuilt by `ResizeObserver`; waits for the row's entrance; touch ignored; `:focus-visible` wipes like hover; clone `aria-hidden`, `inert`, links stripped; motion off: full or empty at once (wipe.js:26-80).

## Shooting Star as built (`bg.js`)

- At most 3 in flight, next launch 1-3 s after the last; launches need the tab visible; start spacing clamp(width x 0.14, 100, 210) px from starts of the last 6 s and from every star in flight; start zone right half, not over the pet; angle 11-21 degrees below horizontal heading left (bg.js:27-28, 335-395, 436-439).
- Particle-born: the particle glows 0.75 s (size x (1 + 3.2 k)), flight 3.7-4.6 s over min(1250-1850 px, window edge), travel d = dist (0.22 u + 0.78 u^2), tail 170-260 px fading over the last 16%, particle fades back over 1.6 s; drawn by the full-screen fragment shader from 3 uniform slots, 3 px cells, Bayer-thinned tail (bg.js:62, 103-123, 396-431).
- Motion off or reduced motion: none (bg.js:410).

## Thinking Orb Cursor as built (`cursor.js`)

- 96 px canvas, 64 square particles on a Fibonacci sphere turning once every 9 s; springs k 210, damping 12.5; ring radius 22 px over clickables with a label (`data-cursor`, else Go / Press, Close over an open dialog), flipped left near the right edge; text mode 9 particles; burst 170-360 px/s (cursor.js:150-238).
- Canvas in an element with `popover="manual"` (top layer); a `MutationObserver` on dialogs' `open` hides and re-shows it to stay above a modal; `cursor: none` on the root, its descendants and `dialog::backdrop`; without popover support the orb hides and the native cursor returns while a modal is open (cursor.js:172-178, 210-212; css:420-423).
- Only `(hover: hover) and (pointer: fine)`; reduced motion: native cursor; motion off: spin eases to 0, no burst, orb stays; runs only while the pointer is in the window (cursor.js:180-220).

## Line Drawing as built (`enter.js` drawFrame)

- Frame variant: four `aria-hidden` strips round a box scale from 0 to 1 clockwise (top from the left, right from the top, bottom from the right, left from the bottom), 0.11 s apart, 0.5-0.6 s `power3.out`; when whole the strips fade over 0.35 s while the real border fades in; transform and opacity only; strips removed at the end (enter.js:56-67, 170-178, 201; css:560-583).

## Background (`bg.js`, `contact.js`)

- One fixed Three.js canvas: far layer fbm noise thresholded by a Bayer 8 on 2 px cells (1-bit), a pointer trail texture turning the dither into ASCII under it; mid layer ASCII glyph field; near layer 660 particles on a flow field pushed by the pointer; the pet and the stars share it; every layer shifts with scroll and pointer (parallax). A second canvas 2D Bayer dither on the Contacts panel. Maps to 1-Bit Dithering, ASCII Effect, Interactive Shader Background, Interactive Particle Field, Parallax, Shooting Star (bg.js:2-7, 25-26, 66-100, 310-330, 449, 470-485, 607-613; contact.js:83-142).

## Effects E does not use (removed from TOOLKIT.md on the PO's word, 2026-12-15)

Grayscale to Colour Reveal, Horizontal Scroll Section, Image Distortion, Kinetic Typography, Letter Wave, Marquee, Particle Morph, Pixel Sprite Morph, Pixelated Image Reveal, Shared Element Transition, Split Reveal, Split-Flap Text, Sprite Animation, Theme Transition, Warped Grid. Piloo is the only application in `PROJECTS.md`.

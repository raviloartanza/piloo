# Design — Piloo

<!-- DESIGN owns the brand identity and the design system. Machine-readable tokens may go in YAML frontmatter at the very top of this file, in the DESIGN.md format (https://github.com/google-labs-code/design.md). -->

## Brand Identity

### Name

Piloo, read as it is spelled: the PO's own nickname, so the portfolio carries the name people already call them by.

### Personality

- **Playful.** A cat lives on the page and the loader is a small film in which a droplet and a cursor build the logo: the site invites a second look.
- **Crafted.** Every pixel sits on the grid and every motion is timed; nothing looks generated or templated.
- **Technical.** ASCII, monospace type, and the editor-style cursor of the loader show an engineer's home turf without jargon in the copy.
- **Warm.** Warm blacks and off-whites, a red accent, and a pet keep the technical look friendly.
- **Bold.** A huge pixel name and a single strong accent make the first screen unmistakable.

### Logo

- `piloo_black.svg` on light backgrounds, `piloo_white.svg` on dark backgrounds, from the workspace's `logos/` folder.
- Icon background: Black (`#120E0C`), with `piloo_white.svg` on it. The icons keep the logo's cells on whole pixels: the favicon sets the logo at 3/4 of its width, centred (12 px at 16 px, in cells of 3 px), since a larger logo would be cut by the rounded corners; the iOS icon at 2/3 of its width (a margin of one sixth); the link preview image as a centred 360 px square.
- Beside the logo (the full island, the footer), the name is set as the wordmark PILOO in Antonio 700, uppercase, in the same White, its cap height 62.5% of the logo's height (10 px beside the 16 px logo of the island, 25 px beside the 40 px logo of the footer). The loader shows the logo alone, with no wordmark.
- The loader builds the logo from the copy of `piloo_white.svg` in the application's assets: sixteen cells of 400 units on a 1600 × 1600 canvas, drawn as nine pieces (seven whole cells and two chamfer wedges). The shapes and the colour are never changed.

## Theme and Art Direction

### Theme

Pixel Art leads, combined with Terminal.

- **Pixel Art** shapes every surface: the hero name and the section headings, the stepped corners of the island, square corners, solid borders, offset shadows, the icons, the buttons' fills, the rift out of the loader, the heading reveals, the dithered layers, the ring of project cards, and the voxel cat.
- **Terminal** speaks through text: the ASCII layers of the background, the monospace labels, navigation, and body text, the role bubble's typing, the scrambling labels, the ASCII numbers of the empty project slots, and the editor chips of the loader.

### Art Direction

The PO's own place on the web: a warm, hand-made pixel world that builds itself in front of you, made to impress on first sight and to reward a second visit, and personal enough to carry the PO's nickname and a pet.

- **Pushes:** one huge pixel name and a single loud red; whole-pixel precision on every edge; a living background of dither and ASCII; small things to play with (the cat, the island that reshapes itself, the ring that turns, the living numbers in empty slots).
- **Softens:** the terminal's coldness, with warm blacks and off-whites and plain words in the content, keeping terminal flavour to the labels and the ASCII; Pixel Art's stepped motion, since every entrance is smooth (Motion).
- **Leaves out:** a light mode, green-on-black, invented jargon in the content, rounded corners, blurred shadows, and gradients that are not dithered.
- **Mood:** dark, warm, playful, and confident; loud only in the red.
- **It is not:** a retro game, a costume of an old computer, a hacker cliché, or an agency site.

## Design Principles

- **One grid, whole pixels.** Edges, blocks, and cells land on device pixels at every display scaling; nothing is blurred or half a pixel off.
- **Dark and warm.** The page is the workspace Black with warm greys; White is the only light, red the only loud colour, orange the second accent.
- **Motion earns its place.** Every element arrives smoothly each time it comes into view, and then holds still; nothing loops in front of the content except the background and the cat.
- **Hard edges.** Square corners, 2 px borders, and offset shadows with no blur, like printed pixel art.
- **Calm on request.** With FX off or reduced motion, the site is complete and still.

## Color

Dark only (`color-scheme: dark`).

| Token | Value | Use |
| --- | --- | --- |
| Black | `#120E0C` (`oklch(0.17 0.008 50)`) | Page background; text on red, orange, and white fills |
| White | `#EBE7DF` (`oklch(0.93 0.012 85)`) | Main text, borders of the outlined button, light fills |
| Panel | `oklch(0.225 0.008 55)` | Cards, panels, bubbles, the loader's ground tones |
| Line | `oklch(0.4 0.01 60)` | Borders and offset shadows |
| Line dim | `oklch(0.3 0.008 60)` | Quiet rules and dividers; the outlined button's shadow |
| Ink dim | `oklch(0.77 0.012 80)` | Secondary text, nav labels |
| Ink mute | `oklch(0.66 0.012 75)` | Tertiary text, footnotes, the counter |
| Red | `oklch(0.68 0.2 27)` | The dominant accent: primary buttons, the nav highlight, section blocks, the hero name's shadow |
| Red text | `oklch(0.72 0.16 27)` | Red used as text: numbers, small labels |
| Red dim | `oklch(0.4 0.12 27)` | Red on quiet surfaces; the primary button's shadow |
| Orange | `oklch(0.79 0.14 62)` | Second accent: pixel fill of red buttons, focus outline, comet colour, the island's live-activity icon, the loader's selection outlines and size labels |
| Button dark | `oklch(0.2 0.01 50)` | Dark button surfaces |
| Dither A, Dither B | `oklch(0.275 0.035 40)`, `oklch(0.315 0.05 40)` | The two tones of the Contacts dither and of the loader's dithered ground |

The loader's accent is Red (ripples, smart guides, the pen); its editor chrome (selection outlines, handles, size labels) is Orange. White is the logo.

## Typography

| Role | Typeface | Size | Weight | Line height | Notes |
| --- | --- | --- | --- | --- | --- |
| Hero name | Pixelify Sans | `clamp(104px, 17.4vw, 268px)`; below 1024 px `clamp(96px, 39vw, 420px)` | 700 | 0.84 | Red hard shadow of 0.05 em |
| Section title | Pixelify Sans | `clamp(44px, 5.2vw, 76px)`; 44 px on the phone | 700 | 1 | |
| Tagline | JetBrains Mono | `clamp(19px, 1.9vw, 28px)`; below 1024 px `clamp(22px, 5.6vw, 38px)` | 500 | 1.34 | Letter-spacing −0.02 em, at most 21 em wide (16 em below 1024 px) |
| Body | JetBrains Mono | 15 px | 400 | 1.6 | |
| Buttons | JetBrains Mono | 13 px | 700 | 1 | Uppercase, letter-spacing 0.06 em |
| Bubbles | JetBrains Mono | 17 px; the role bubble 14 px below 1024 px | 500 | 1 | Role bubble and cat bubbles |
| Labels, nav, numbers | Departure Mono | 11 to 13 px | 400 | 1 to 1.5 | Uppercase, letter-spacing 0.08 to 0.14 em. The island's labels are 13 px (full) and 12 px (mini, live line), 11 px under 560 px. Also the loader's editor chips (12 px, 10 px under 560 px, letter-spacing 0.1 em) and its size labels (9 px, 8 px under 560 px), drawn on the canvas on whole device pixels |
| Wordmark | Antonio | Cap height 62.5% of the logo (10 px in the island, 25 px in the footer) | 700 | 1 | Uppercase, letter-spacing 0.08 em; only beside the logo |

Fonts are self-hosted WOFF2 files, Latin subset: Pixelify Sans 400 and 700, Departure Mono 400, JetBrains Mono 400, 500, and 700, Antonio 700.

## Layout and Spacing

Laptop first: the page is designed at 1440 × 900 and adapts at the widths of the workspace Quality bar (`STACK.md`): the laptop from 1024 px, the tablet from 768 to 1023 px, the phone below 768 px. Type, colours, and effects stay the same on all three; the layout and the way into a feature change. The page works from 360 px wide. The PO's rule: a feature that would make the tablet or the phone layout crowded or forced is left out there rather than squeezed in, and each one left out is named here. Left out on the tablet and the phone: the cat.

- **Laptop (1024 px and wider, fine pointer).** Content width `min(1280px, 100% − 64px)`. The header is the Dynamic Island, fixed at the top centre, 12 px from the top: at rest the mini island (about 272 × 44 px, its width measured from its text), on hover or keyboard focus the full island (640 × 56 px). The hero has two columns: name, role bubble, tagline, and buttons on the left, the cat on the right. Project cards are `min(52vw, 720px)` wide (16:10) in a ring.
- **Tablet (768 to 1023 px, and any coarse pointer).** Content width `100% − 40px`. The island is always full: `min(100% − 16px, 640px)` wide, 56 px tall, 8 px from the top, controls 44 px; the clock shows from 900 px; a live activity extends it downward by a slim 28 px line and retracts. The hero is one column with the larger name and the smaller role bubble (Typography), and no cat (Effects, Virtual Pet). Project cards are `min(64vw, 600px)` wide.
- **Phone (below 768 px).** As the tablet, and: the island's labels are 11 px under 560 px and its wordmark is hidden under 480 px; the clock is hidden; the tick bar under the Projects heading is hidden while the counter stays; project cards are 9:14 and 68vw wide; contact rows stack the label over the address with the icon on the right.
- **Spacing:** multiples of 2 px, mostly 4, 8, 12, 14, 18, 20, 24, 28, 38, and 40 px; 20 px between a section's legend or counter and its content. The island's corner steps are 2 px (three steps at each corner), its border 2 px and its offset shadow 3 px, all snapped to whole device pixels at 100, 125, 150, and 200%.
- **Radii:** none; every corner is square.
- **Borders:** 2 px solid White or Line; dashed for empty states.
- **Shadows:** hard offsets with no blur: 4 px 4 px on buttons (6 px on hover, 0 when pressed), in Red dim under the primary and Line dim under the outlined, 3 px 3 px in Line dim on small panels.
- **Project cards:** a 38 px header strip with a 2 px dashed bottom border: the slot number in Red text, the title, a flexible rule (8 px of 1 px lines every 3 px), and a mark at the right. Empty: the title "Empty slot" and the mark "--". Filled: the title is the application's name and the mark its host, in lower case (`piloo.site`). The 2 px border is Line; the shadow is 6 px 6 px in Line dim; empty slots have a dashed border and no shadow. 16:10 on the laptop and tablet, 9:14 on the phone.

## Interface Components

- **Header (the Dynamic Island).** One floating box, fixed at the top centre, three layers on one stepped-corner shape: a 3 px offset shadow in Line dim, a 2 px border in Line, and a Black fill that clips everything inside it. Behind its contents a soft 1-bit dither field (Black and one dim warm tone) drifts and changes tone with the section in view (hero neutral, Projects warmer Red, Contacts warmer Orange). A 2 px Red scroll-progress line runs along its bottom edge, in whole 4 px cells. Mini state (laptop at rest): the logo at 16 px (its 4 px cells stay whole at 100, 125, 150, and 200%), 24 px of space, the number of the section in view in Red text with a digit roll, the section's name (`00 Home`, `01 Projects`, `02 Contacts`, scrambled in over 0.42 s), and the Jakarta clock (`HH:MM WIB`, the colon blinking); the logo keeps at least 12 px from every edge of the island in both states. Full state: the logo and the wordmark on the left, the navigation at the true centre, the clock and the FX switch on the right. Nav item: number in Red text and label in Ink dim; hover or focus turns the label White; the item of the section in view carries the Sliding Highlight (the home position has none). The brand is one link ("Piloo, back to top") in every state. On the tablet and the phone the island is always full and its controls are 44 px targets. Hover opens it after 100 ms of intent and it shuts 300 ms after the pointer has left; keyboard focus on `:focus-visible` inside it opens it and it shuts 300 ms after focus has left; its hit area reaches 10 px beyond the box. A live activity reshapes it for 1.6 s then returns it: `Piloo v1.0.0` when the front project card changes to the filled one, `Opening piloo.site` (with a north-east arrow icon) when the project link is opened, `FX on` or `FX off` when the switch changes. An activity that arrives while the island is open waits until it has shut (8 s at most). A visually hidden polite status line repeats every activity and every section change.
- **FX switch.** A label "FX" and a 22 × 10 px pixel switch with a 6 px square knob (Red track with the knob right when on, a faint outline with the knob left when off), in the island's own font and size, 32 px tall (44 px on touch), `role="switch"`, named "FX animations" (title "Animations on/off"); the choice persists. Under the reduced-motion preference it is disabled, reads off, and its title says "Animations are off, set by your system. Cannot be turned on here." On the laptop it is reachable while the island is open.
- **Buttons.** 54 px tall, 24 px side padding, 2 px border, hard shadow. Primary: Red fill, Black label. Outlined: transparent fill, White border and label. Large: the Contacts primary. The hero's Start a project is the outlined button with no icon and leads to Contacts; the Contacts Start a project is the large primary with the north-east arrow and opens an email. States: hover and focus lift 2 px up-left with a 6 px shadow in 0.1 s in two steps, the one stepped response of the page, and run the pixel fill; pressed moves 2 px down-right with no shadow; focus adds the focus outline.
- **Role bubble.** Panel fill inside a stepped pixel outline in White, with a pixel tail that points between the two o's of "Piloo"; text "I'm a" followed by the typed role and a Red block cursor.
- **Project card.** One 2 px bordered box with a 38 px header strip (Layout and Spacing, Project cards). Empty: dashed border, a living ASCII number in the body, "Empty slot" in the strip, 94% Panel so that cards behind it do not show through. Filled: the strip reads `01`, the application's name, a rule, and its host in lower case; the body is the looping screen recording of the application's first view, cropped to fill (cover). The filled card is one link (`<a>`, `target="_blank"`, `rel="noopener noreferrer"`, named "Piloo, opens piloo.site in a new tab"); on a fine pointer, hover and focus turn the border Red and the shadow 9 px 9 px in Red dim. The front card at rest has no transform at all, so its text sits on whole pixels, and tilts at most 6 degrees toward a fine pointer with a faint glare. A card that is not at the front is dimmed by a dark veil (never blurred): 40% at the first neighbour, easing to 34% for the far ones.
- **Counter and tick bar.** Under the Projects heading, 20 px above the ring: the counter `01 / 10` (Departure Mono 14 px, both numbers the same size, the current one in Ink) and a tick bar of ten 8 px ticks, up to 360 px wide: ticks before the current one Red, the current one Orange, the rest Line dim. The tick bar is hidden on the phone.
- **Contacts paragraph.** One paragraph in JetBrains Mono 15 px, 400, Ink dim, at most 30 em wide, between the statement "Open for / new projects" (JetBrains Mono 700, `clamp(34px, 4.8vw, 72px)`, line height 1.06, letter-spacing −0.035 em, two lines) and the Start a project button: "Websites, web apps and full-stack apps, from idea to production. Tell me what you need designed, built or run."
- **Contact rows.** One per channel (Email, WhatsApp, Instagram): label and address, with an icon that shifts on hover.
- **Cat bubble.** The role bubble's style, above the cat.
- **Cursor label.** White fill, Black text, Departure Mono 11 px uppercase, beside the orb's ring.
- **Focus.** A 2 px solid Orange outline on every control; 2 px dashed on the cat.

## Motion

- **Entrances:** 0.5 to 0.9 s on `power3.out` or `expo.out`; bars on `power2.inOut`; no `steps()` and no `clip-path` sweeps; parts of a unit overlap.
- **Hover and focus responses:** 0.15 to 0.35 s on `power2.out`, except the buttons' lift (Interface Components, Buttons). Effects that need a hovering pointer run only under `(hover: hover) and (pointer: fine)`; a touch screen gets the counterpart in the last column of Effects.
- **Sequence after launch:** the loader film (7.8 s, Motion Logo Loader), the rift (3.7 to 4.4 s), a 200 ms beat with only the living background on screen, then the hero as one timeline of about 1.1 s, started together with the island's droplet (which lands within about 0.6 s and has swollen into the mini island by about 1.75 s); the cat lands within about 1 s.
- **Replay:** each element's entrance plays each time it comes into view: scrolling down, when its top reaches 88% of the viewport; scrolling up, when its bottom reaches 12%. Once wholly out of view it returns to its hidden start state, so nothing ever vanishes in sight, and an element scrolled past at speed shows its final state: a jump of more than 0.45 of the viewport in one frame, or a scroll velocity above 2200 px/s. A unit plays only from its hidden start state, and a focus inside a unit shows its final state. Scrolling back to the hero replays its part of the launch timeline. Played once only: the island's entrance, once per load and never reset; the cat's hop-in, once per visit; the loader and the rift, once per tab session. The background has no entrance.
- **FX switched on again:** what is in view keeps its final state, and everything out of view returns to its hidden start state, ready to play as it comes into view.
- **The nav-label rule:** the navigation's own text is painted in its own colours from the first paint, in every state, and never depends on a clip, on `background-clip: text`, or on transparent text to be seen. The dark text on the Sliding Highlight's block is a second, `aria-hidden`, inert copy of the navigation in a layer over it (Red fill, clipped to exactly the block's rectangle), which can only add dark text where the block is.
- **FX off and reduced motion:** every element shows its final state at once; the loader, the rift, and the island's droplet are skipped; the island is at its final size at once, and a live activity shows its text in the mini island's own size with a plain ease of about 0.12 s; the background draws a still frame and redraws only on scroll; the role bubble shows "UI/UX Designer" with no cursor; the cat sits still; the ring of project cards is a plain flat row (one card plus the gap per step) with no depth and no tilt, still scrollable, draggable, and keyboard-reachable; the recording shows its first frame and never plays; the empty slots' digits are still frames; the island's dither field is one still frame; the native cursor returns under reduced motion, while FX off keeps the orb with no swirl or burst.

## Effects

<!-- The effects this application uses, by their names in the workspace's TOOLKIT.md, which holds what each one is, which tools build it, and how. Never describe an effect or its tools here: write only where this application uses it and the settings that are its own (colours, timing, intensity). Several effects on one element or one moment are one row, their names joined by `+`, with their order and timing under Settings. The last column says what the effect becomes on a tablet and a phone: the same, its touch counterpart, or the lighter form its entry gives (the workspace's STACK.md, Quality bar). An effect missing from TOOLKIT.md is listed here only once the Tech Lead has tried it in a prototype, the PO has approved it, and its entry is in TOOLKIT.md. -->

| Effect | Where it is used | Settings | Tablet and phone |
| --- | --- | --- | --- |
| Motion Logo Loader | First page load of each tab session | One canvas 2D film on one GSAP timeline, 7.8 s, every frame a pure function of the timeline's time, drawn in whole device pixels on plain opaque Black with no words. Droplet 0.02 to 1.75 s: hangs from the top edge (0.02 s), falls from 0.42 s stretching with its speed while the camera pushes in 5%, hits at 0.96 s (flat squash 0.07 s, a damped rebound, 11 splash droplets, a camera kick in whole pixels), three dithered ripple rings on an 8 × 8 Bayer ground (rings start 0, 0.17, and 0.36 s after the hit, last 1.55, 1.30, and 1.05 s, reach 0.56, 0.40, and 0.27 of the screen's short side, on `power2.out`, `expo.out`, `power3.out`; Red at the leading edge, Red dim behind it), and it swells into the first cell of the logo from 1.30 to 1.75 s (`back.out(1.7)`). Cursor from 1.35 s: enters, clicks the cell at 1.88 s, then builds the logo from copies: Alt-drag copies at 1.98 to 2.28 s, 2.40 to 2.66 s, 2.70 to 2.92 s, and 3.02 to 3.24 s, a first pen chamfer cut at 3.62 s, a marquee selection of two cells at 3.88 s dragged as a group 4.10 to 4.60 s, two more Alt-drag copies 4.64 to 5.04 s, a second pen cut at 5.30 s; the cursor leaves 5.36 to 5.80 s. Editor chrome: Orange selection outlines with four handles and a size label, Red smart guides with a live distance label that snaps to 0, a `+` badge while Alt is down, and chips in Departure Mono (`ALT DRAG`, `P PEN`, `V SELECT`). The dithered field sinks to plain Black 5.30 to 5.85 s, the finished logo is held still 0.80 s (5.85 to 6.65 s), then the whole logo fades out in 0.80 s (`sine.inOut`, no other effect), and 0.35 s of empty Black remain. Camera: 2D only, zoom 1.75 to 2.0 to 1.4 to 1, a roll of at most 0.052 rad. The logo cell is a whole number of device pixels (a multiple of 4 CSS px, 50% of the short side). The last frame is empty Black and is drawn into the rift's bitmap. No counter and no other text on screen. | Same film; the logo is 58% of the width in portrait; chips 10 px under 560 px. |
| Pixel Transition | After the loader (rift form); Explore, hero Start a project, and Contacts Start a project (button form) | Rift: 12 px blocks, crack from the centre of the loader's last frame (empty Black), open at 3.7 to 4.4 s, heat bands White, Orange, Red. Buttons: about 7 px cells from the bottom-left corner, 0.33 s; Orange cells under a Black label on Red buttons; White cells with a Black label copy on the outlined button. | Rift the same. Buttons: no fill on touch, which has no hover. |
| Sliding Highlight | The full island's navigation | Red block, 23 px tall, 10 px room each side; grow 0.45 s `expo.out`, slide 0.32 s leading (`expo.out`) and 0.36 s trailing (`power3.out`) after 0.09 s, retract to the left over 0.4 s (`power3.inOut`) when the hero is back in view. The Black text on the block comes from a clone layer clipped to the block (Motion, the nav-label rule). The block measures again once the island holds still. | Same, in the island's single row. |
| Text Scramble | Hover on nav labels, footer links, and the FX label; the island's section name when the section in view changes | Glyphs from Departure Mono; the section name scrambles in over 0.42 s. | None on hover for touch: the labels stay still. The section name scrambles the same. |
| Masked Rise | Hero name "Piloo"; hero tagline | Letters 0.7 s `expo.out`, 55 ms apart, Red shadow sliding to 0.05 em over 0.5 s; tagline lines 0.7 s, 70 ms apart, starting at 0.22 s. | Same; the tagline rises by the lines it wraps to. |
| Typewriter | Hero role bubble | Roles in order: UI/UX Designer, Site Reliability Engineer, Post Sales Engineer. Typing 40 to 85 ms a letter, hold 2.4 s, erasing 28 ms a letter, 0.3 s gap. Red block cursor 7 × 15 px. The bubble pops in over 0.55 s at 0.64 s. | Same, in the smaller bubble (Typography). |
| Magnetic Button | Explore, hero Start a project, Contacts Start a project | Fine pointers only. | None on touch: a plain button. |
| Virtual Pet | Hero, beside the name, at 1024 px and wider | A voxel Scottish Fold cat, voxel size from the hero's height (3 to 12 px). Hop-in 200 ms after the rift, ends within 1 s. Behaviours: sit, stare, slow blink, look, groom, yawn, stretch, loaf, play, meow, startled, purr, walk, sleep; it walks home; a click picks a random reaction other than yawn and sleep. Bubbles: look "Mrrp?", play "Mrrp!", meow "Meow", startled "!", purr "Prrr", sleep "Zzz…", stare "…" or "*stares*", slow blink a pixel heart or "*blink*", groom "Mlem" or "*lick lick*", yawn "Hwaaa…" or "*yawn*", stretch "Nnngh~" or "*streeetch*", loaf "Comfy." or "*loafing*", walk "*trot trot*" or "Patrol.", waking "Hm…?" or "*rubs eyes*"; never the same line twice in a row. | Left out, by the PO's rule in Layout and Spacing: the stacked name leaves no room beside it. |
| Interactive Shader Background + 1-Bit Dithering + ASCII Effect + Interactive Particle Field + Parallax + Shooting Star | The whole site, behind every section | Far layer: noise dithered on 2 px cells at 15% opacity; under the pointer's trail (radius 56 px) the dither turns into ASCII on 8 × 14 cells. Middle layer: ASCII field on 9 × 16 cells, ramp ` .:-=+*#%@`, 11% opacity, about 6% of cells Red. Near layer: 660 particles, pushed by the pointer within 112 px. Shooting stars: at most 3 in flight, 1 to 3 s apart, 11 to 21 degrees below horizontal heading to the lower left, 3.7 to 4.6 s, tails 170 to 260 px from White to Orange. Every layer shifts with scroll and pointer; the near layer moves 0.30 of the scroll. Comets are born from a floating particle, never behind the cat; none fly under reduced motion, FX off, or a hidden tab. | Same layers. Touch: no pointer trail and no particle push; scroll parallax only. Phone: when the performance budget needs it, fewer particles (never below 330) and a canvas pixel ratio of at most 1.5. |
| 1-Bit Dithering | Contacts panel; the island's field; the loader's ground | Contacts: 4 px cells in Dither A and Dither B, about 22 frames a second while in view, a soft glow under the pointer, still during the panel's entrance. Island: one canvas pixel per cell, about 22 frames a second, strength 0.085 in the hero and 0.115 in Projects and Contacts, one soft ripple through it per live activity, a still frame with FX off. Loader: the ground of the film (Motion Logo Loader). | Same, without the Contacts glow on touch. |
| Pixel Icons | Explore, the Contacts Start a project button, the contact rows and the footer's contact links, the island's live line when a link opens, and the cat's slow-blink bubble | 12 × 12 grid (the heart 7 × 6), 1.05 em, in the label's colour (Orange in the island). Down arrow on Explore; north-east arrow on the Contacts Start a project, every contact link, and the island's `Opening piloo.site`; heart in the cat's bubble. Only these three icons ship. On a contact row the arrow shifts 3 px up and right over 0.2 s on hover and focus. | Same; no shift on touch, which has no hover. |
| Thinking Orb Cursor | Every page, fine pointers only | 96 px, 64 particles, one turn every 9 s, ring of 22 px over clickables. Labels: Go on links (the brand, the navigation, Explore, footer section links) and on the front project card, Press on controls that act in place (FX switch, the cat) and on any project card that is not at the front, Drag over the Projects row (the only label when the front slot is empty), Write on both Start a project buttons, Email, Chat, and Follow on the email, WhatsApp, and Instagram links (contact rows and footer). Colours White, Ink dim, Red, Orange. | None: touch has no cursor. |
| Block Reveal | Projects and Contacts headings | Red block, grow 0.36 s, retract 0.46 s; the section number counts up in its Red badge over 0.5 s. | Same. |
| Ring Carousel 3D + Tilt Card | Projects | Ten slots stand on one circle (36° apart) of radius 2.0 card widths about a vertical axis, seen from the front by a level camera: perspective 2.8 card widths at 50% 50%, the ring 0.35 card width behind the screen plane, the front slot coming forward out of it onto the plane, flat, full size, crisp. The far half is turned half a turn about its own axis so it reads the right way round, and is seen small between the near cards. Dark veil, never a blur: 40% at the first neighbour easing to 34%. One slot of scroll is the distance the front slot's centre would travel on the circle (about 1.257 card widths); the ring loops (three turns of snap markers, re-centred 140 ms after rest). A mouse drags it with momentum (a critically damped spring to the nearest slot); touch and trackpad swipe natively; arrow keys step one slot, Home and End jump to the first and last; Tab reaches the front card's link and focus brings its slot to the front. A click on a side card only brings it to the front; a drag or swipe never opens a card. Cards are `min(52vw, 720px)` wide (16:10). Tilt Card on the front card only, at most 6 degrees, enabled once the row has come to rest. Every card that is drawn animates while the section is on screen, a drag included: the recording, and the living digits at 16 redraws a second at the front and 12 elsewhere. Recording: a seamless loop of the application's first view only, recorded at the top of the page with no scroll, about 13 s, under 1 MB per file, the last 0.5 s crossfaded into the first; a wide version (1024 × 584) and a tall one (540 × 776), picked by width, each with a poster. | Cards `min(64vw, 600px)` from 900 px down, 68vw and 9:14 under 560 px, the tall recording on the phone; swipe and Tab work, no tilt, no Drag label, the tick bar hidden on the phone. FX off and reduced motion: a plain flat row and the recording's first frame. |
| Stripe Wipe | Contacts rows | 12 White strips, 11 ms apart, 0.18 s each. | None on touch: the rows keep their pressed state only. |
| Line Drawing | Project cards (2 px frame) and the Contacts panel (1 px frame) | Sides 0.11 s apart, 0.5 s each (0.6 s on Contacts), then the real border takes over in 0.35 s. | Same. |
| Entrance Choreography | Every element except the background and the island | Hero: name letters rise 0.7 s `expo.out`, 55 ms apart (Masked Rise), the tagline by lines, the bubble pops in and starts typing, buttons build frame, fill, label, shadow. Project cards: the frames draw clockwise in 0.5 s, the cards slide 90 px over 0.9 s, 0.1 s apart (the first five steps), the header strips fade in 0.5 s, the recording or the ASCII digits fade in 0.6 s and the digits type on over 0.9 s; the counter fades in and counts over 0.7 s, the ticks come on 0.04 s apart. Contacts: the panel's frame draws, the statement lines rise, the paragraph is dealt, the button builds, the links slide 56 px, 0.1 s apart. The footer rule draws over 0.8 s, then its parts rise; dividers print over 0.9 s (0.7 s in the hero). The island has its own entrance (Dynamic Island). | Same. |
| Dynamic Island | The header, on every page | Mini island about 272 × 44 px (width measured from its text, whole even device pixels), full island 640 × 56 px, live activity 48 px tall on the laptop. Three springs drive it, not tweens: width (stiffness 270, damping 24, ratio 0.73, 3% overshoot), height (330, 22, ratio 0.6), entrance (200, 19, ratio 0.67); the contents come and go in windows of those springs and stagger by themselves, in reverse on the way back; text is never scaled; a reversal in the middle of a morph continues with its velocity. Hover intent 100 ms, shut delay 300 ms, live activity 1.6 s. Entrance, after the rift and the 200 ms beat: a White pixel-stepped droplet 13 px wide hangs from the top edge, falls (0.30 s), hits where the island will be at 0.58 s (flat squash 0.07 s, a damped rebound, 8 splash droplets, two dithered Red rings echoing the loader's), squares up into an 18 px seed cell at 0.70 s, and the island takes over in White and swells into the mini island while its fill turns Black over 0.34 s; everything is done by 1.75 s. The section number rolls its digits (0.3 s `power3.out`), the name scrambles in (0.42 s). | Always full, `min(100% − 16px, 640px)` × 56 px, with a 28 px live line under it; the droplet lands in the same place and the entrance is the same. FX off and reduced motion: the island is at its final size at once. |

## Accessibility

- **Level:** WCAG 2.2 AA.
- **Contrast:** at least 4.5:1 for text and 3:1 for large text and controls, in every state: White on Black, Black on Red and on Orange, Red text on Panel (5.43:1). The island's text is checked against the brightest cell of its dither field (one dim warm tone at 8.5 to 11.5% strength, so every lit cell is the same colour).
- **Text over the background:** the background's lit dither cells and glyphs lower contrast to 3.7:1 for Red text and 3.2:1 for Ink mute at worst. Small text in either colour that sits straight on the background, not on Panel or the header, carries a hard 1 px Black halo on all four sides, so no lit cell touches its glyphs. White and Ink dim need none (8.0:1 and 4.7:1 at worst), and neither does large text.
- **Keyboard:** every control is a native link or button in reading order; Tab reaches the brand link, the navigation, the FX switch (opening the island on keyboard focus), every button, the Projects row (arrow keys, Home, End), the front project card's link, the contact rows, the footer links, and the cat on the laptop. Focus inside the island holds it open, and a side card receiving focus brings its slot to the front. Focus entering a section shows its final state at once.
- **Screen readers:** decorative canvases and animated copies are `aria-hidden`; the hero name is labelled "Piloo"; a visually hidden line lists all three roles; the active nav link has `aria-current="location"`; the loader reports progress through a visually hidden progressbar named "Loading Piloo", its value in steps of 5; section numbers exist as text; the island announces each section change and each live activity through a polite status line; the project carousel is a labelled region with `aria-roledescription="carousel"`, each slot a group "n of 10" with `aria-roledescription="slide"`; the recording is `aria-hidden`.
- **Motion:** the FX switch and the reduced-motion preference behave as Motion says; nothing flashes more than three times a second (the loader's ripples are Red dithers on Black). The recording is the one moving image: it plays only while its card is drawn, the tab is visible, and FX is on, so the FX switch is its pause control (WCAG 2.2.2).
- **Without script:** every section and link shows and works, and each contact channel shows as readable text; the island shows as the full header; a script that never runs shows the page after 3 s at most.

## Voice and Tone

English, short, confident, and a little playful; terminal flavour in the labels, plain words everywhere else. Talk to the visitor as "you" and about the PO as "I".

- Right: "Open for new projects." Wrong: "We are currently accepting new client engagements."
- Right: "Start a project". Wrong: "Click here to submit an inquiry".
- Right: "Opening piloo.site". Wrong: "Please wait while we redirect you to the project".
- Right: "Empty slot". Wrong: "Coming soon!!!"

## Intended differences from the reference

The reference prototype is `design/prototype/` (open its `index.html`; `states.html` lists every state). The application matches it, except in these ways, which are intended:

- Fonts and assets come from the build, not from the prototype's `fonts/` and `assets/` paths.
- The loader plays once per tab session; the prototype plays it on every load so that it can be reviewed.
- The content (the project's name, host, address, version, and recordings) comes from the application's content files; the footer's year and version come from the build and the release tag. The prototype writes them into its code.
- None of the prototype's check-only parts ship: its URL parameters, its `window` hooks, `states.html`, and its `noindex` meta (previews stay closed to search engines by the deployment).


# Design — Piloo

<!-- DESIGN owns the brand identity and the design system. Machine-readable tokens may go in YAML frontmatter at the very top of this file, in the DESIGN.md format (https://github.com/google-labs-code/design.md). -->

## Brand Identity

### Name

Piloo, read as it is spelled: the PO's own nickname, so the portfolio carries the name people already call them by.

### Personality

- **Playful.** A cat lives on the page and the loader pretends to boot a machine: the site invites a second look.
- **Crafted.** Every pixel sits on the grid and every motion is timed; nothing looks generated or templated.
- **Technical.** Terminal lines, ASCII, and monospace type show an engineer's home turf without jargon in the copy.
- **Warm.** Warm blacks and off-whites, a red accent, and a pet keep the technical look friendly.
- **Bold.** A huge pixel name and a single strong accent make the first screen unmistakable.

### Logo

- `piloo_black.svg` on light backgrounds, `piloo_white.svg` on dark backgrounds, from the workspace's `logos/` folder.
- Icon background: Black (`#120E0C`), with `piloo_white.svg` on it. The icons keep the logo's cells on whole pixels: the favicon sets the logo at 3/4 of its width, centred (12 px at 16 px, in cells of 3 px), since a larger logo would be cut by the rounded corners; the iOS icon at 2/3 of its width (a margin of one sixth); the link preview image as a centred 360 px square.
- Beside the logo (header, footer, loader title bar), the name is set as the wordmark PILOO in Antonio 700, uppercase, in the same White, its cap height 60% of the logo's height.

## Theme and Art Direction

### Theme

Pixel Art leads, combined with Terminal.

- **Pixel Art** shapes every surface: the hero name and the section headings, square corners, solid borders, offset shadows, the icons, the buttons' fills, the rift out of the loader, the heading reveals, the dithered layers, and the voxel cat.
- **Terminal** speaks through text: the loader, the ASCII layers of the background, the monospace labels, navigation, and body text, the role bubble's typing, the scrambling labels, and the ASCII numbers of the empty project slots.

### Art Direction

The PO's own place on the web: a warm, hand-made pixel world that boots like a machine, made to impress on first sight and to reward a second visit, and personal enough to carry the PO's nickname and a pet.

- **Pushes:** one huge pixel name and a single loud red; whole-pixel precision on every edge; a living background of dither and ASCII; small things to play with (the cat, the loader's commands, the living numbers in empty slots).
- **Softens:** the terminal's coldness, with warm blacks and off-whites and plain words in the content, keeping terminal flavour to the loader and the labels; Pixel Art's stepped motion, since every entrance is smooth (Motion).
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
| Panel | `oklch(0.225 0.008 55)` | Cards, panels, bubbles, the loader window |
| Panel 2 | `oklch(0.27 0.009 55)` | Raised parts of panels, the loader title bar |
| Line | `oklch(0.4 0.01 60)` | Borders and offset shadows |
| Line dim | `oklch(0.3 0.008 60)` | Quiet rules and dividers; the outlined button's shadow |
| Ink dim | `oklch(0.77 0.012 80)` | Secondary text, nav labels |
| Ink mute | `oklch(0.66 0.012 75)` | Tertiary text, footnotes, dim terminal output |
| Red | `oklch(0.68 0.2 27)` | The dominant accent: primary buttons, the nav highlight, section blocks, the hero name's shadow, Core level |
| Red text | `oklch(0.72 0.16 27)` | Red used as text: numbers, small labels |
| Red dim | `oklch(0.4 0.12 27)` | Red on quiet surfaces; the primary button's shadow |
| Orange | `oklch(0.79 0.14 62)` | Second accent: pixel fill of red buttons, focus outline, Proficient level, comet colour |
| Button dark | `oklch(0.2 0.01 50)` | Dark button surfaces |
| Dither A, Dither B | `oklch(0.275 0.035 40)`, `oklch(0.315 0.05 40)` | The two tones of the Contacts dither |

The loader uses Red as its only accent; Orange does not appear in it.

## Typography

| Role | Typeface | Size | Weight | Line height | Notes |
| --- | --- | --- | --- | --- | --- |
| Hero name | Pixelify Sans | `clamp(104px, 17.4vw, 268px)`; below 1024 px `clamp(96px, 39vw, 420px)` | 700 | 0.84 | Red hard shadow of 0.05 em |
| Section title | Pixelify Sans | `clamp(44px, 5.2vw, 76px)`; 44 px on the phone | 700 | 1 | |
| Tagline | JetBrains Mono | `clamp(19px, 1.9vw, 28px)`; below 1024 px `clamp(22px, 5.6vw, 38px)` | 500 | 1.34 | Letter-spacing −0.02 em, at most 21 em wide (16 em below 1024 px) |
| Body | JetBrains Mono | 15 px | 400 | 1.6 | |
| Buttons | JetBrains Mono | 13 px | 700 | 1 | Uppercase, letter-spacing 0.06 em |
| Bubbles | JetBrains Mono | 17 px; the role bubble 14 px below 1024 px | 500 | 1 | Role bubble and cat bubbles |
| Labels, nav, numbers | Departure Mono | 11 to 13 px | 400 | 1 to 1.5 | Uppercase, letter-spacing 0.08 to 0.14 em |
| Wordmark | Antonio | Cap height 60% of the logo | 700 | 1 | Uppercase, letter-spacing 0.08 em; only beside the logo |
| Terminal | Departure Mono | Whole-pixel character cell of 5 to 11 px | 400 | Font's own | Loader only; the frame, the banner, and the progress cells are drawn as rectangles on a whole-device-pixel grid, not as box-drawing or block glyphs |

Fonts are self-hosted WOFF2 files, Latin subset: Pixelify Sans 400 and 700, Departure Mono 400, JetBrains Mono 400, 500, and 700, Antonio 700.

## Layout and Spacing

Laptop first: the page is designed at 1440 × 900 and adapts at the widths of the workspace Quality bar (`STACK.md`): the laptop from 1024 px, the tablet from 768 to 1023 px, the phone below 768 px. Type, colours, and effects stay the same on all three; the layout and the way into a feature change. The page works from 360 px wide. The PO's rule: a feature that would make the tablet or the phone layout crowded or forced is left out there rather than squeezed in, and each one left out is named here. Left out on the tablet and the phone: the cat.

- **Laptop (1024 px and wider).** Content width `min(1280px, 100% − 64px)`. The header is one row, 56 px tall and fixed: logo and wordmark on the left, the navigation at the true centre of the window, the clock and FX switch on the right; the clock shows from 1180 px, where it has room beside the centred navigation. The hero has two columns: name, role bubble, tagline, and buttons on the left, the cat on the right. Skill groups, the skill dialog, and the footer's top row are two columns from 1100 px and one column below. Project cards are 16:10.
- **Tablet (768 to 1023 px).** Content width `100% − 40px`. The header has two rows, 96 px in all: logo and wordmark with the FX switch on the first, the navigation spread across the second; no clock. The hero is one column with the larger name and the smaller role bubble (Typography), and no cat (Effects, Virtual Pet). Project cards are `min(80vw, 720px)` wide and their panel covers 62% of the card. Skill groups, the skill dialog, and the footer's top row are one column.
- **Phone (below 768 px).** As the tablet, and: 14 px header padding with 11 px labels; skill cards in columns at least 104 px wide; the level bar under the Projects heading is hidden while the counter stays; project cards are 9:14 and 84vw wide, their panel covers 64% with smaller type; contact rows stack the label over the address with the icon on the right.
- **Spacing:** multiples of 2 px, mostly 4, 8, 12, 14, 18, 20, 24, 28, 38, and 40 px; 20 px between a section's legend or counter and its content.
- **Radii:** none; every corner is square.
- **Borders:** 2 px solid White or Line; dashed for empty states.
- **Shadows:** hard offsets with no blur: 4 px 4 px on buttons (6 px on hover, 0 when pressed), in Red dim under the primary and Line dim under the outlined, 3 px 3 px in Line dim on small panels.
- **Project cards:** a 38 px top bar with a dashed bottom border.

## Interface Components

- **Header.** Logo and wordmark on the left, navigation in the centre, clock and FX switch on the right. The logo is drawn at 32 px, so its 8 px cells stay whole at 100%, 125%, and 150%. On the tablet and the phone the header's controls are 44 px targets inside its 48 px rows. Nav item: number in Red text and label in Ink dim; hover or focus turns the label White; the item of the section in view carries the Sliding Highlight.
- **FX switch.** A label "FX" and a 28 × 14 px pixel switch, 32 px tall overall, `role="switch"`, named "FX animations"; on and off states; the choice persists. Under the reduced-motion preference it is disabled and reads off.
- **Buttons.** 54 px tall, 24 px side padding, 2 px border, hard shadow. Primary: Red fill, Black label. Outlined: transparent fill, White border and label. Large: the Contacts primary. States: hover and focus lift 2 px up-left with a 6 px shadow and run the pixel fill; pressed moves 2 px down-right with no shadow; focus adds the focus outline.
- **Role bubble.** Panel fill inside a stepped pixel outline in White, with a pixel tail that points between the two o's of "Piloo"; text "I'm a" followed by the typed role and a Red block cursor.
- **Project slot.** Empty: dashed border, a living ASCII number, and "Empty slot" in the top bar. Filled: the category in the top bar, the application's preview, and its name with a version badge at the bottom. Selecting a filled slot opens the project panel from the right.
- **Project panel.** Logo, name, category, version, description, address, and repository link; closes with a button, Escape, or a click outside.
- **Skill card.** Logo (never animated), name, and level blocks (Core: 3 in Red, Proficient: 2 in Orange, Familiar: 1 in White) with the level as text; selecting it opens the skill dialog, whose back shows the logo, name, group, description, and level. The logo is the tool's brand mark in one colour, except where the mark's licence asks for a credit or its brand rules do not allow a one-colour copy (Git, Jenkins, Docker, Proxmox, and any other whose rules say so): those cards carry a Pixel Icon that evokes the tool through its context (Git a branch graph, Jenkins a bow tie, Docker a stack of containers, Proxmox a server rack), never a redrawn or traced copy of its mark.
- **Contact rows.** One per channel (Email, WhatsApp, Instagram): label and address, with an icon that shifts on hover.
- **Cat bubble.** The role bubble's style, above the cat.
- **Loader panel.** A terminal window: Panel 2 title bar with the logo at 16 px (14 px on narrow screens) and the wordmark, decorative `_ □ ×` controls, and the terminal body.
- **Cursor label.** White fill, Black text, Departure Mono 11 px uppercase, beside the orb's ring.
- **Focus.** A 2 px solid Orange outline on every control; 2 px dashed on the cat.

## Motion

- **Entrances:** 0.5 to 0.9 s on `power3.out` or `expo.out`; bars on `power2.inOut`; no `steps()` and no `clip-path` sweeps; parts of a unit overlap.
- **Hover and focus responses:** 0.15 to 0.35 s on `power2.out`. Effects that need a hovering pointer run only under `(hover: hover) and (pointer: fine)`; a touch screen gets the counterpart in the last column of Effects.
- **Sequence after launch:** the rift (3.7 to 4.4 s), a 200 ms beat with only the background, then the header and hero as one timeline of about 1.15 s, the cat landing within about 1 s.
- **Replay:** each element's entrance plays each time it comes into view: scrolling down, when its top reaches 88% of the viewport; scrolling up, when its bottom reaches 12%. Once wholly out of view it returns to its hidden start state, so nothing ever vanishes in sight, and an element scrolled past at speed shows its final state. Scrolling back to the hero replays its part of the launch timeline. Played once only: the header's entrance, after the launch; the cat's hop-in, once per visit; the loader and the rift, once per tab session. The background has no entrance.
- **FX switched on again:** what is in view keeps its final state, and everything out of view returns to its hidden start state, ready to play as it comes into view.
- **FX off and reduced motion:** every element shows its final state at once; the loader and the rift are skipped; the background draws a still frame and redraws only on scroll; the role bubble shows "UI/UX Designer" with no cursor; the cat sits still; the native cursor returns under reduced motion, while FX off keeps the orb with no swirl or burst.

## Effects

<!-- The effects this application uses, by their names in the workspace's TOOLKIT.md, which holds what each one is, which tools build it, and how. Never describe an effect or its tools here: write only where this application uses it and the settings that are its own (colours, timing, intensity). Several effects on one element or one moment are one row, their names joined by `+`, with their order and timing under Settings. The last column says what the effect becomes on a tablet and a phone: the same, its touch counterpart, or the lighter form its entry gives (the workspace's STACK.md, Quality bar). An effect missing from TOOLKIT.md is listed here only once the Tech Lead has tried it in a prototype, the PO has approved it, and its entry is in TOOLKIT.md. -->

| Effect | Where it is used | Settings | Tablet and phone |
| --- | --- | --- | --- |
| Terminal Boot Loader | First page load of each tab session | Black veil at 76% over the live background, 1 px scanlines every 4 px at 3% White. Commands: `guest@piloo:~$ ./piloo.sh --version`, dim answer `piloo v1.0.0`, a gap of about one row, then `./piloo.sh --start`. The frame is 43 columns wide while its cell is at least 8 px, otherwise 41; the panel has a 2 px Line border and three quarters of a row of padding below against half a row above. Banner PILOO, glyphs `# % @ * + =` in Red at 50% and 100%, each multiplied by 0.78, at most one swap per 56 ms, 220 ms flicker, 160 ms lock, 110 ms shadow, each letter starting at 60% of the one before. Divider `├─┤` row, then `P o r t f o l i o` centred. Progress glides from 1% to 100% in 5.0 s. Launch line `ready to launch.`: underline, White on focus, Red on hover; once it has typed, a click or tap anywhere on the loader launches, and Enter too; the page behind is inert and does not pan, and pinch zoom stays on (`touch-action: pinch-zoom`). Red is the only accent. `ready to launch.` starts typing at about 10.1 s. | Same, in the narrower frame where the wide one does not fit; a tap launches. |
| Pixel Transition | After the loader (rift form); Explore, hero Start a project, and Contacts Start a project (button form) | Rift: 12 px blocks, crack from the centre of the loader's last frame, open at 3.7 to 4.4 s, heat bands White, Orange, Red. Buttons: about 7 px cells from the bottom-left corner, 0.33 s; Orange cells under a Black label on Red buttons; White cells with a Black label copy on the outlined button. | Rift the same. Buttons: no fill on touch, which has no hover. |
| Sliding Highlight | Header navigation | Red block, Black text inside it, 23 px tall, 10 px room each side; grow 0.45 s, slide 0.32 s leading and 0.36 s trailing after 0.09 s, retract to the left over 0.4 s when the hero is back in view. | Same, on the header's second row. |
| Text Scramble | Hover on nav labels, footer links, and the FX label | Glyphs from Departure Mono. | None on touch: the labels stay still. |
| Masked Rise | Hero name "Piloo"; hero tagline | Letters 0.7 s `expo.out`, 55 ms apart, Red shadow sliding to 0.05 em over 0.5 s; tagline lines 0.7 s, 70 ms apart, starting at 0.22 s. | Same; the tagline rises by the lines it wraps to. |
| Typewriter | Hero role bubble | Roles in order: UI/UX Designer, Site Reliability Engineer, Post Sales Engineer. Typing 40 to 85 ms a letter, hold 2.4 s, erasing 28 ms a letter, 0.3 s gap. Red block cursor 7 × 15 px. The bubble pops in over 0.55 s at 0.64 s. | Same, in the smaller bubble (Typography). |
| Magnetic Button | Explore, hero Start a project, Contacts Start a project | Fine pointers only. | None on touch: a plain button. |
| Virtual Pet | Hero, beside the name, at 1024 px and wider | A voxel Scottish Fold cat, voxel size from the hero's height (3 to 12 px). Hop-in 200 ms after the rift, ends within 1 s. Behaviours: sit, stare, slow blink, look, groom, yawn, stretch, loaf, play, meow, startled, purr, walk, sleep; it walks home; a click picks a random reaction other than yawn and sleep. Bubbles: look "Mrrp?", play "Mrrp!", meow "Meow", startled "!", purr "Prrr", sleep "Zzz…", stare "…" or "*stares*", slow blink a pixel heart or "*blink*", groom "Mlem" or "*lick lick*", yawn "Hwaaa…" or "*yawn*", stretch "Nnngh~" or "*streeetch*", loaf "Comfy." or "*loafing*", walk "*trot trot*" or "Patrol.", waking "Hm…?" or "*rubs eyes*"; never the same line twice in a row. | Left out, by the PO's rule in Layout and Spacing: the stacked name leaves no room beside it. |
| Interactive Shader Background + 1-Bit Dithering + ASCII Effect + Interactive Particle Field + Parallax + Shooting Star | The whole site, behind every section | Far layer: noise dithered on 2 px cells at 15% opacity; under the pointer's trail (radius 56 px) the dither turns into ASCII on 8 × 14 cells. Middle layer: ASCII field on 9 × 16 cells, ramp ` .:-=+*#%@`, 11% opacity, about 6% of cells Red. Near layer: 660 particles, pushed by the pointer within 112 px. Shooting stars: at most 3 in flight, 1 to 3 s apart, 11 to 21 degrees below horizontal heading to the lower left, 3.7 to 4.6 s, tails 170 to 260 px from White to Orange. Every layer shifts with scroll and pointer. | Same layers. Touch: no pointer trail and no particle push; scroll parallax only. Phone: when the performance budget needs it, fewer particles (never below 330) and a canvas pixel ratio of at most 1.5. |
| 1-Bit Dithering | Contacts panel | 4 px cells in Dither A and Dither B, about 22 frames a second while in view, a soft glow under the pointer, still during the panel's entrance. | Same, without the glow on touch. |
| Pixel Icons | Explore, both Start a project buttons, the contact rows and the footer's contact links, the close buttons, the cat's slow-blink bubble, and the skill cards whose brand mark cannot be shown (Skill card) | 12 × 12 grid (the heart 7 × 6), 1.05 em, in the label's colour. Down arrow on Explore; north-east arrow on Start a project and every contact link; cross on the project panel's and the skill dialog's close buttons; heart in the cat's bubble. On a contact row the arrow shifts 3 px up and right over 0.2 s on hover and focus. | Same; no shift on touch, which has no hover. |
| Thinking Orb Cursor | Every page, fine pointers only | 96 px, 64 particles, one turn every 9 s, ring of 22 px over clickables. Labels: Go on links (navigation, Explore, footer section links, a project's address and repository), Press on controls that act in place (FX switch, slots, skill cards, the cat), Write on both Start a project buttons, Email, Chat, and Follow on the email, WhatsApp, and Instagram links, Close on close buttons. Colours White, Ink dim, Red, Orange. | None: touch has no cursor. |
| Block Reveal | Projects, Skills, and Contacts headings | Red block, grow 0.36 s, retract 0.46 s; the section number counts up in its Red badge over 0.5 s. | Same. |
| Swipe Carousel + Tilt Card | Projects | Ten slots; the counter `01 / 10` (both numbers the same size) and the level bar sit under the heading, 20 px above the carousel. Slots tilt at most 6 degrees; a filled slot tilts together with its open panel, holding still while the pointer is on a link or the close button. | Swipe with native touch momentum; slots stay flat on touch. |
| Stagger Reveal | Skills grid | Group by group; cards from 36 px above the grid's top centre, 60 ms apart (spread at most 0.5 s), turned 3 to 8 degrees, landing in 0.75 s; level blocks 90 ms apart. | Same, into the narrower grid. |
| Tilt Card + Card Flip | Skill cards and the skill dialog | Cards tilt at most 8 degrees. Flip and move on `cubic-bezier(.22, .8, .24, 1)`; the open card tilts at most 6 degrees with a faint glare once the flip has landed. | Cards stay flat on touch; a tap flips a card open as a click does. |
| Stripe Wipe | Contacts rows | 12 White strips, 11 ms apart, 0.18 s each. | None on touch: the rows keep their pressed state only. |
| Line Drawing | Project slots (2 px frame) and the Contacts panel (1 px frame) | Sides 0.11 s apart, 0.5 s each (0.6 s on Contacts), then the real border takes over in 0.35 s. | Same. |
| Entrance Choreography | Every element except the background | Header rule 0.7 s; nav items drop 12 px over 0.55 s, 50 ms apart; the clock rolls its digits and fades in over 0.5 s (`power3.out`); buttons build frame, fill, label, shadow; project slots slide 90 px over 0.9 s, 0.1 s apart; ASCII numbers type on over 0.9 s; the counter counts over 0.7 s; Contacts statement lines rise, links slide 56 px, 0.1 s apart; footer rule 0.8 s, then its parts rise; dividers print over 0.9 s (0.7 s in the hero). | Same; the nav items drop on the header's second row. |

## Accessibility

- **Level:** WCAG 2.2 AA.
- **Contrast:** at least 4.5:1 for text and 3:1 for large text and controls, in every state: White on Black, Black on Red and on Orange, Red text on Panel (5.43:1 in the loader).
- **Text over the background:** the background's lit dither cells and glyphs lower contrast to 3.7:1 for Red text and 3.2:1 for Ink mute at worst. Small text in either colour that sits straight on the background, not on Panel or the header, carries a hard 1 px Black halo on all four sides, so no lit cell touches its glyphs. White and Ink dim need none (8.0:1 and 4.7:1 at worst), and neither does large text.
- **Keyboard:** every control is a native link or button in reading order; Tab reaches the navigation, the FX switch, every button, each project slot and skill card, each dialog's close button, and the cat on the laptop. Dialogs trap focus, close with Escape, and return focus to their card. Focus entering a section shows its final state at once.
- **Screen readers:** decorative canvases and animated copies are `aria-hidden`; the hero name is labelled "Piloo"; a visually hidden line lists all three roles; the active nav link has `aria-current="location"`; the loader reports progress through a visually hidden progressbar; skill levels and section numbers exist as text.
- **Motion:** the FX switch and the reduced-motion preference behave as Motion says; nothing flashes more than three times a second.
- **Without script:** every section and link shows and works, and each contact channel shows as readable text.

## Voice and Tone

English, short, confident, and a little playful; terminal flavour in the loader and labels, plain words everywhere else. Talk to the visitor as "you" and about the PO as "I".

- Right: "Open for new projects." Wrong: "We are currently accepting new client engagements."
- Right: "Start a project". Wrong: "Click here to submit an inquiry".
- Right: `ready to launch.` Wrong: "Loading complete! Please press a key to continue."
- Right: "Empty slot". Wrong: "Coming soon!!!"

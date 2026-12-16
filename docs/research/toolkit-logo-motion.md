# Research: motion logo loader, and Remotion and HyperFrames

The PO asked for the loader to become a motion logo animation, like a short logo video: the logo alone, assembled with a grid method or a method that fits the theme better, with a backdrop that follows the same flow from start to end. The animation's length is the loader's length. The PO named Remotion and HyperFrames as tools they had heard of. None of these has an entry in `TOOLKIT.md`. Sources were read on 2026-12-16.

## Decision this note supports

Build the choreography live in the page with GSAP (already the site's motion engine) and canvas 2D. Do not ship a rendered video file. Remotion and HyperFrames render video files; they fit social-media versions of the sting, not the site's loader.

## 1. The grid method

- A logo built on a construction grid is common in identity work: Google's G sits "on the same grid as our product iconography" and moves "following a standard set of snappy easing curves" (https://design.google/library/evolving-google-identity); Pentagram's MIT Media Lab glyphs all come from one 7×7 grid (https://www.pentagram.com/work/mit-media-lab).
- Studio pieces that show the grid on screen share one sequence: guides appear, shapes build along them, guides clear, the mark holds clean (curation of Parker Studio, Studio Offgrid, Engine Digital, PORTO ROCHA work: https://memorabl.es/inspiration/logo-construction-grids).
- A first-party brand guide describes its sting as strokes drawing in, a mark landing, and the wordmark settling, "just over five seconds", played at full length and never trimmed (https://www.goodword.agency/brand-guidelines/animation).
- No standard sets a sting's length. Apple warns that people "don't want to wait more than a couple of seconds" and that a launch screen "isn't a branding opportunity" (https://developer.apple.com/tutorials/data/design/human-interface-guidelines/launching.json). IBM Carbon's motion tokens run from 70 to 700 ms per move, with expressive easing for significant moments (https://carbondesignsystem.com/elements/motion/overview/).
- For Piloo's logo, a 4×4 grid of 400-unit cells with two 45° half-cell chamfers (`public/piloo_white.svg`): draw the grid's inner lines, fill the cells in a stagger, snap the two chamfers in, retract the grid, hold, then the rift exit. About 2 to 3 s in all. This sequence is a synthesis, not a quoted source.

## 2. Variants that fit a pixel and 1-bit theme

- Cell stagger orders come from GSAP's `stagger` (`grid`, `from` as an index, `"center"`, `"edges"`, `"random"`, or ratios, `axis`, `ease`); on a canvas, `gsap.utils.distribute()` takes the same options with an explicit `grid: [4, 4]`, because `"auto"` measures DOM elements only (https://gsap.com/resources/getting-started/Staggers, https://gsap.com/docs/v3/GSAP/UtilityMethods/distribute()/).
- Dither resolve: ordered dithering compares each pixel with a Bayer threshold map (https://surma.dev/things/ditherpunk/); revealing a cell when its Bayer rank falls below a moving threshold gives a dither-order build.
- Each-pixel-once random dissolve: Wolfenstein 3D's "Fizzlefade" uses a maximal-length LFSR to visit every pixel exactly once (https://fabiensanglard.net/fizzlefade/index.php).
- 1-bit pixels flipping on and off while they move read as strobing; dither after the move, or let pixels persist in the direction of motion (Lucas Pope, https://dukope.itch.io/mars-after-midnight/devlog/285964/working-in-one-bit).
- A row-by-row print and blocks dropping into a stack have no primary design source; both are stagger orders (`axis: "y"`, `from: "start"`) with a bounce or settle ease.

## 3. Building it crisp

- Size the canvas to CSS size × `devicePixelRatio`, follow DPR changes with `matchMedia("(resolution: …dppx)")` (https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio), round coordinates, pre-render static layers offscreen, and use an opaque context for an opaque backdrop (https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas). Turn `imageSmoothingEnabled` off for scaled `drawImage` (https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled).
- GSAP and all its plugins have been free for commercial use since 3.13 (https://gsap.com/blog/3-13/, https://gsap.com/standard-license/). The site ships it already, so the loader adds only its own code. `lottie-web` would add a second runtime of 46 to 76 KB compressed (measured from unpkg).

## 4. Accessibility

- Reduced motion asks to remove or replace non-essential motion; scaling and panning large objects are vestibular triggers (https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion). GSAP's `matchMedia()` re-runs a handler when the preference changes (https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/).
- WCAG 2.2.2 needs a pause control for automatic motion over 5 s that runs beside other content; a loader that is the only content needs none (https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).
- WCAG 2.3.1: no more than three flashes in any second above the general and red thresholds (https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html). Full-screen inversions and fast red pulses are the risk.
- Waiting is exposed without taking focus: `role="status"` or a `progressbar` with an accessible name (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role).

## 5. Largest Contentful Paint

- LCP candidates are images, SVG `<image>`, video (poster or first frame), background images, and text blocks (https://web.dev/articles/lcp). A canvas is contentful but never timing-eligible, so it is never the LCP element (https://w3c.github.io/paint-timing/).
- Neither specification considers occlusion: content painted under an opaque overlay counts at its real paint time, while content at opacity 0, `visibility: hidden`, or `display: none` counts only when revealed (https://w3c.github.io/largest-contentful-paint/). Chromium has emitted LCP entries for video since M151 (https://chromium.googlesource.com/chromium/src/+/refs/heads/main/docs/speed/metrics_changelog/lcp.md).
- So a canvas loader keeps the page's LCP where it is, provided the page paints beneath it; a video loader becomes a candidate itself and its download competes with the page.

## 6. Remotion

- A React framework for making videos in code: compositions are React components, frames are captured in headless Chrome and encoded with the FFmpeg it ships (https://www.remotion.dev/docs/render-frames). `@remotion/player` plays a composition live, in a React app (https://www.remotion.dev/docs/player).
- Licence: free for individuals, companies of up to three employees, and non-profits, even commercially; larger companies need a paid Company Licence (https://raw.githubusercontent.com/remotion-dev/remotion/main/LICENSE.md, https://www.remotion.dev/docs/license/pricing.md). Source-available, not an open-source licence. npm 4.0.550.
- Output: H.264 by default, also H.265, VP8, VP9, AV1, ProRes, GIF (https://www.remotion.dev/docs/encoding); transparency needs VP8/VP9 or ProRes 4444, with "poor browser support" (https://www.remotion.dev/docs/transparent-videos). Frames are JPEG at quality 80 unless set to PNG (https://www.remotion.dev/docs/config).

## 7. HyperFrames

- HeyGen's open-source renderer that turns "HTML, CSS, JavaScript, media and seekable animations into deterministic MP4 videos"; it supports GSAP, CSS, Lottie, Three.js, Anime.js, and WAAPI, seeking each frame in headless Chrome and encoding with FFmpeg (https://github.com/heygen-com/hyperframes, https://hyperframes.heygen.com/).
- Licence Apache-2.0, with no per-render fees or commercial thresholds. Needs Node 22.19+ and FFmpeg. Pre-1.0: 0.1.0 on 2026-03-23, 0.10.46 on 2026-12-15 (npm registry).
- A composition's `index.html` also plays live in a browser, and a `<hyperframes-player>` web component embeds it.
- Output: MP4 (H.264 4:2:0 by default, 4:4:4 on request), MOV, WebM, GIF, PNG sequence, HLS; CRF 16 and 30 fps by default (https://hyperframes.heygen.com/guides/rendering).

## 8. Video file against live animation, for this loader

| Need | Video file | Live GSAP and canvas |
|---|---|---|
| Crisp at 100% to 200% scaling | Fixed resolution; 4:2:0 chroma bleeds colour on hard red-on-black edges (https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Video_concepts) | Redrawn at the screen's own pixel size |
| Exact page colours | Goes through YUV; Firefox with AV1 hardware decoding on macOS shows a background that does not match the page, marked wontfix (https://bugzilla.mozilla.org/show_bug.cgi?id=2023594) | `fillStyle` takes the CSS colour |
| LCP | Becomes a candidate; its download competes with the page | Never a candidate |
| Weight | Megabytes at streaming bitrates for 3 s of 1080p (https://support.google.com/youtube/answer/1722171); flat colour compresses smaller, unmeasured | A few KB on top of GSAP |
| Autoplay | Muted autoplay is allowed (https://developer.chrome.com/blog/autoplay); iOS needs `muted` and `playsinline` (https://webkit.org/blog/6784/new-video-policies-for-iOS/) | No policy applies |
| Hand-off to the rift, reduced motion | Extra code for both | The canvas holds the last frame; `gsap.matchMedia()` handles the preference |

Sources that could not be read: Plaid's logo case study on Medium (HTTP 403), Apple HIG Motion and Material 3 easing (rendered by script).

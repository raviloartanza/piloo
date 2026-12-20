# Research: liquid cursor

The PO asked for the cursor to become a liquid. At rest it is a round, living blob that wobbles. While the pointer moves it stretches the way it moves, with a tail like liquid being pulled behind it. When the pointer stops it returns to its round start shape. It leaves no trail. It inverts the colours of everything under it, like a negative overlay. Over anything clickable it forms a ring, like the Thinking Orb Cursor's ring, but liquid. With it, the background's pointer trail (dither turning into ASCII) goes, because the liquid itself reads as a see-through negative.

If its edge is pixelated, the cells are small, so the liquid's motion still reads as alive.

`TOOLKIT.md` holds Custom Cursor, which names "blob cursor" and "blend-mode cursor" among its other names and the `mix-blend-mode: difference` invert. It says nothing about a shape that deforms, a tail, or a liquid ring, so this is a new effect built on Custom Cursor. Sources were read on 2026-12-20.

Outcome: the Engineer built it as a prototype (a smooth edge and 2 px and 3 px pixel edges, with the liquid ring), and on 2026-12-20 the PO kept the Thinking Orb Cursor instead. The background's pointer trail stays. The effect has no entry in `TOOLKIT.md`.

## Decision this note supports

Draw the liquid in one small canvas 2D at cell resolution, with CSS `mix-blend-mode: difference` on the canvas element, driven by the page's GSAP ticker. Evaluate a signed-distance shape per cell: the smooth union of an uneven capsule from the head to the tail points, and an annulus for the ring. Write white with binary alpha. No SVG filter and no second WebGL context. The smooth-edged variant evaluates the same shape at device-pixel resolution with a 1 px `smoothstep`.

## 1. Ways to build it

### a. SVG gooey filter over a head circle and trailing circles

- The filter is `feGaussianBlur` (`stdDeviation` about 10), then `feColorMatrix` raising alpha contrast (`0 0 0 18 -7`), so nearby blurred shapes merge. It goes on the container, which needs padding so the blur is not clipped, and a transparent background (https://css-tricks.com/gooey-effect/, https://tympanus.net/codrops/2015/03/10/creative-gooey-effects/).
- The default filter region is -10% / 120%, so a blur past the element is not clipped (https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/filter).
- Cost:
  - The author warns the filter is "quite resource intensive" on large areas, and readers reported jank on phones and in Firefox for Android (same sources).
  - A blur over content that changes is re-blurred by the GPU every frame (https://developer.chrome.com/blog/animated-blur/).
  - Before Firefox 132, SVG filter graphs were not accelerated (https://groups.google.com/a/mozilla.org/g/dev-platform/c/-M0HVkCWjx0).
  - Codrops' 2023 Gooey Cursor turns the filter off in Firefox (https://tympanus.net/codrops/2023/06/07/gooey-cursor-effect/).
- A stepped edge needs `feComponentTransfer` with `feFuncA type="discrete"` (https://drafts.csswg.org/filter-effects-1/#element-attrdef-fecomponenttransfer-type). Coarse cells need a pixelate chain (`feFlood`, `feTile`, `feComposite`, `feMorphology`), whose output differs between browsers (https://meyerweb.com/eric/thoughts/2023/12/21/pixelating-live-with-svg/).

### b. Signed-distance shape in a small canvas (chosen)

- Smooth union, quadratic: `k *= 4; h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4`. Here `k` is the thickness of the blend in distance units (https://iquilezles.org/articles/smin/).
- `sdCircle`, `sdSegment`, and `sdUnevenCapsule` (a big radius at one end, a small one at the other, already a teardrop) are given in https://iquilezles.org/articles/distfunctions2d/. The ring is the annulus `abs(length(p) - r) - w`, from the same page's rounding and onion operations.
- A metaball field sampled once per cell gives a blocky edge; its cost is cells × shapes (https://jamie-wong.com/2014/08/19/metaballs-and-marching-squares/). At 48 × 48 cells and 6 shapes that is about 14,000 evaluations a frame.
- Canvas 2D cannot turn off path anti-aliasing (https://lists.whatwg.org/pipermail/whatwg-whatwg.org/2009-September/065200.html). So a hard edge writes pixels itself (`ImageData`) rather than `fill()`.
- Pixel edge:
  - The canvas bitmap is 1 px per cell, upscaled by CSS `image-rendering: pixelated`. That is nearest-neighbour to an integer multiple, then smoothed (https://developer.mozilla.org/en-US/docs/Web/CSS/image-rendering). So the cell size × `devicePixelRatio` must be an integer.
  - `ResizeObserver` with `device-pixel-content-box` gives exact device pixels in Chrome and Firefox, not Safari (https://web.dev/articles/device-pixel-content-box).
  - A `(resolution: …dppx)` media query follows changes of `devicePixelRatio` (https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio).
- A WebGL canvas needs care with `alpha` and `premultipliedAlpha` (https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext). Drawing into the existing background canvas cannot invert the DOM above it.
- Codrops' droplet metaballs ray-march spheres joined by `smoothMin` and keep a 15-position trail (https://tympanus.net/codrops/2025/06/09/how-to-create-interactive-droplet-like-metaballs-with-three-js-and-glsl/).

### c. One blob with squash and stretch

- Cuberto's mouse-follower (MIT) takes `angle = atan2(vel)` and `scale = min(|vel| × k, max)`. It rotates the outer element by the angle, sets `scaleX(1 + s)` and `scaleY(1 - s)`, and counter-rotates the inner element, on `gsap.ticker` with `quickSetter` (https://github.com/Cuberto/mouse-follower/blob/dev/src/index.js).
- Codrops 2019 draws an 8-point polygon offset by simplex noise each frame for the wobble, following with a lerp of 0.2 (https://tympanus.net/codrops/2019/01/31/custom-cursor-effects/). simplex-noise.js is MIT (https://github.com/jwagner/simplex-noise.js).
- An ellipse is symmetric and has no tail; a tail needs the teardrop of b.

## 2. Inverting what is below

- Difference is `|Cb − Cs|`; with a white source the result is `1 − Cb`, an exact invert (https://drafts.csswg.org/compositing-1/#blendingdifference).
- Over a transparent backdrop the source passes through unchanged (https://drafts.csswg.org/compositing-1/#generalformula). So the root needs an opaque background.
- Over mid-grey the result is mid-grey, so the cursor nearly vanishes there.
- Half-transparent edge pixels invert partly and show a grey fringe; binary alpha avoids it.
- The element blends with "all the underlying content of the stacking context that that element belongs to" (https://drafts.csswg.org/compositing-1/#csscompositingrules_CSS, https://developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode).
- Any ancestor of the cursor that makes a stacking context limits the invert to that ancestor's content. Such ancestors have a transform, a filter, opacity under 1, `isolation: isolate`, `will-change`, `contain: paint`, or a fixed or sticky position (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Stacking_context). So the canvas is a direct child of `body` after the content (a portal), and never inside a wrapper GSAP transforms.
- Siblings that are stacking contexts, like the fixed WebGL canvas, are still part of the backdrop.
- A filter on the same element is applied first, then clipping, masking, and blending (https://drafts.csswg.org/compositing-1/#compositingandblendingorder).
- Top layer:
  - A top-layer element's parent stacking context is the root stacking context, and the root is painted before the top layer (https://drafts.csswg.org/css-position-4/#top-styling, https://drafts.csswg.org/css-position-4/#painting-order).
  - So by the spec a blended top-layer cursor blends with the whole document. No test or bug confirms it; test it in every engine.
  - A cursor below the top layer paints under dialogs and popovers (https://github.com/w3c/csswg-drafts/issues/9813).
- Canvas `globalCompositeOperation = "difference"` acts only inside the canvas's own bitmap and cannot reach the DOM (https://html.spec.whatwg.org/multipage/canvas.html#drawing-model). The CSS `mix-blend-mode` on the canvas element is what inverts the page.
- Support:
  - `mix-blend-mode: difference` since Chrome 41, Firefox 32, and Safari 8 (https://github.com/mdn/browser-compat-data/blob/main/css/properties/mix-blend-mode.json).
  - WebKit bug 250828 lost the blend on a fixed layer in wide windows; it was fixed in trunk in September 2024 (https://bugs.webkit.org/show_bug.cgi?id=250828).

## 3. Motion

- `gsap.quickTo` reuses one tween to follow a value; the docs follow the mouse with `duration: 0.4, ease: "power3"` (https://gsap.com/docs/v3/GSAP/gsap.quickTo()). `gsap.ticker` gives `deltaTime` (https://gsap.com/docs/v3/GSAP/gsap.ticker/).
- Damping independent of the frame rate is `lerp(a, b, 1 - exp(-λ·dt))` (https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/). Half-life forms and exact springs are in https://theorangeduck.com/page/spring-roll-call. Clamp `dt` (for example to 1/30 s).
- The tail without a trail:
  - The head sits on the pointer, so a click lands where the pointer is.
  - Each tail point follows the one before it with a longer half-life.
  - When the pointer stops, every point settles onto the head, and a point closer than half a cell snaps to it, so the shape becomes the round blob exactly.
  - The stretch comes from the head-to-tail lag, so the blob is round exactly when the tail arrives.
  - The wobble is low noise on the radius, not extra points.
- `PointerEvent.getPredictedEvents()` lets the head draw ahead to cut lag (https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getPredictedEvents).

## 4. Accessibility and platform

- `(hover: hover) and (pointer: fine)` reports the primary pointer (https://www.w3.org/TR/mediaqueries-4/#hover).
- Under `prefers-reduced-motion: reduce`, motion triggered by interaction can be turned off (WCAG 2.3.3, https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html): no wobble and no tail.
- Under `forced-colors: active`, `mix-blend-mode` and `cursor` are not forced (https://drafts.csswg.org/css-color-adjust-1/#forced-colors-properties). A canvas cursor would keep inverting against the user's palette, so the native cursor returns and nothing is drawn (https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors).
- `cursor: none` hides the pointer, and links, buttons, and fields set their own cursor (https://developer.mozilla.org/en-US/docs/Web/CSS/cursor). The overlay has `pointer-events: none` (https://developer.mozilla.org/en-US/docs/Web/CSS/pointer-events).
- `cursor: none` also hides an enlarged OS pointer, which the page cannot measure (https://bugzilla.mozilla.org/show_bug.cgi?id=1609827). So the drawn cursor must be at least as visible.

## 5. References and licences

- Lucas Bebber, gooey effect (https://css-tricks.com/gooey-effect/).
- Codrops Gooey Cursor, 2023, MIT: its trail is the point of that effect, unlike this one (https://github.com/codrops/GooeyCursor).
- Cuberto mouse-follower, MIT, needs GSAP (https://github.com/Cuberto/mouse-follower).
- Blobity is GPLv3 or a paid licence, so it is not used (https://github.com/gmrchk/blobity).
- WebGL-Fluid-Simulation, MIT, leaves a dye trail, which the PO excluded (https://github.com/PavelDoGreat/WebGL-Fluid-Simulation).
- skaltenegger/customcursor (Codrops 2019) and koji014/interactive-droplets have no licence, so their code is not copied.

## Risks to check in the prototype

1. A wrapper or ancestor that makes a stacking context limits the invert.
2. Dialogs and popovers paint above a cursor that is not in the top layer.
3. Over a transparent root the cursor shows plain white.
4. Safari, wide windows: WebKit bug 250828.
5. `image-rendering: pixelated` smooths when the scale is not a whole number of device pixels.
6. Touch, reduced motion, and forced colours each need their fallback.

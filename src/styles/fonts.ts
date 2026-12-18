import localFont from "next/font/local";

// The four typefaces of `DESIGN.md` (Typography), Latin subset, served from the site's own
// origin. Antonio and Departure Mono preload: the island is on the first paint, with the wordmark in
// Antonio and its labels, its clock, and its mini island's text in Departure Mono, and the width of
// the mini island is measured from that text, so a late swap would change it. The section headings
// are under their CSS start state until their entrance plays, and the switch's label is two
// characters of a monospace face. Every preload is a request ahead of the scripts, so a ticket that
// puts more text on the first paint preloads its face. `next/font` reads these options at build
// time, so each call spells them out. No fallback face is metric-adjusted: the adjustment is made
// for text faces, and these four are pixel, monospace, and condensed.

const pixelify = localFont({
  variable: "--font-pixelify",
  fallback: ["monospace"],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  src: [
    { path: "./fonts/pixelify-sans-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/pixelify-sans-latin-700-normal.woff2", weight: "700" },
  ],
});

const departure = localFont({
  variable: "--font-departure",
  fallback: ["monospace"],
  display: "swap",
  preload: true,
  adjustFontFallback: false,
  src: [{ path: "./fonts/departure-mono-latin-400-normal.woff2", weight: "400" }],
});

const jetbrains = localFont({
  variable: "--font-jetbrains",
  fallback: ["monospace"],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  src: [
    { path: "./fonts/jetbrains-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/jetbrains-mono-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/jetbrains-mono-latin-700-normal.woff2", weight: "700" },
  ],
});

const antonio = localFont({
  variable: "--font-antonio",
  fallback: ["sans-serif"],
  display: "swap",
  preload: true,
  adjustFontFallback: false,
  src: [{ path: "./fonts/antonio-latin-700-normal.woff2", weight: "700" }],
  // Antonio's capitals sit low in their line. With ascent minus descent equal to its cap height
  // (86% of the size), the capitals centre in a line of line-height 1, and so beside the logo.
  declarations: [
    { prop: "ascent-override", value: "111%" },
    { prop: "descent-override", value: "25%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

/** The class names that define the four font variables, for the root element. */
export const fontVariables = [pixelify, departure, jetbrains, antonio]
  .map((font) => font.variable)
  .join(" ");

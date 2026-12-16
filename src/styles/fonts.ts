import localFont from "next/font/local";

// The four typefaces of `DESIGN.md` (Typography), Latin subset, served from the site's own
// origin. Nothing preloads yet: the page uses none of them, and the ticket that does decides
// which faces its first screen needs. `next/font` reads these options at build time, so each
// call spells them out. No fallback face is metric-adjusted: the adjustment is made for text
// faces, and these four are pixel, monospace, and condensed.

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
  preload: false,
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
  preload: false,
  adjustFontFallback: false,
  src: [{ path: "./fonts/antonio-latin-700-normal.woff2", weight: "700" }],
});

/** The class names that define the four font variables, for the root element. */
export const fontVariables = [pixelify, departure, jetbrains, antonio]
  .map((font) => font.variable)
  .join(" ");

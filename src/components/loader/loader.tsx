"use client";

import { useEffect, useRef } from "react";
import { setupMotionLogoLoader } from "@/effects/motion-logo-loader";

/**
 * The loader (GLOSSARY.md): the film that plays on the first load of a tab session, on plain Black
 * over the page, and the dive from its last frame into the page. Its markup is in the server HTML,
 * so the page never shows before it, and the stylesheet shows it only while the root says the
 * loader plays (`data-loader`). Film and dive are one canvas, drawn by the effect, with no words;
 * the one thing assistive technology gets is a visually hidden progress bar.
 */
export function Loader() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => setupMotionLogoLoader(host.current!), []);

  return (
    <div ref={host} className="loader">
      <canvas aria-hidden="true" />
      <div
        data-loader-progress
        role="progressbar"
        aria-label="Loading Piloo"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        className="sr-only"
      />
    </div>
  );
}

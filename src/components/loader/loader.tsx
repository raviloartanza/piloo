"use client";

import { useEffect, useRef } from "react";
import { setupTerminalBootLoader } from "@/effects/terminal-boot-loader";
import { siteVersion } from "@/version";

/**
 * The loader (GLOSSARY.md): a terminal window over the dimmed page on the first load of a tab
 * session. Its markup is in the server HTML, so the page never shows before it, and the stylesheet
 * shows it only while the root says the loader plays (`data-loader`). The panel is one canvas, drawn
 * by the effect; the words are real text for assistive technology: the launch line's button and a
 * visually hidden progress bar.
 */
export function Loader() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => setupTerminalBootLoader(host.current!, siteVersion), []);

  return (
    <div ref={host} className="loader">
      <div aria-hidden="true" className="loader-scan" />
      <div data-loader-panel aria-hidden="true" className="loader-panel">
        <canvas />
      </div>
      <button data-loader-launch type="button" hidden className="loader-launch">
        <span className="sr-only">ready to launch</span>
      </button>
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

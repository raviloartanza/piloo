import "./island.css";
import Image from "next/image";
import { home, sections } from "../sections";
import { Clock } from "./clock";
import { FxSwitch } from "./fx-switch";
import { Island } from "./island";

/**
 * The island (GLOSSARY.md), as the server renders it: the full header, with the logo and the
 * wordmark, the navigation, the clock, and the FX switch. The mini label is the island's resting
 * look on a laptop and on a phone and is shown only when the script runs (`island.css`), and so is
 * the phone's one control that opens the mini island. Three layers share one stepped-corner shape:
 * the offset shadow, the border, and the fill that clips everything inside, with the dither field
 * behind the contents and the live line, which the script fills when a live activity is raised.
 */
export function Header() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Island>
        <i aria-hidden="true" className="island-shadow" />
        <i aria-hidden="true" className="island-border" />
        <div className="island-fill">
          <canvas data-field aria-hidden="true" className="island-field" />
          <button type="button" data-open data-cursor="Press" aria-label="Open navigation" aria-expanded="false" className="island-open" />
          <a href="#top" aria-label="Piloo, back to top" data-brand data-cursor="Go" className="brand">
            <Image src="/piloo_white.svg" alt="" width={16} height={16} priority unoptimized />
            <span aria-hidden="true" data-wordmark className="wordmark">
              Piloo
            </span>
          </a>
          <p aria-hidden="true" data-mini className="island-mini">
            <span className="island-number">
              {[...home.number].map((digit, at) => (
                <span key={at} data-digit className="digit">
                  <span>{digit}</span>
                </span>
              ))}
            </span>
            <span data-name className="island-name">
              {home.title}
            </span>
          </p>
          <div data-stage className="island-stage">
            <nav aria-label="Sections" className="island-nav">
              {sections.map(({ id, number, title }) => (
                <a key={id} href={`#${id}`} data-cursor="Go">
                  <span data-nav-number className="nav-number">
                    {number}
                  </span>{" "}
                  <span data-nav-label data-scramble className="nav-label">
                    {title}
                  </span>
                </a>
              ))}
            </nav>
          </div>
          <Clock />
          <div data-tools className="island-tools">
            <FxSwitch />
          </div>
          <p aria-hidden="true" data-live-line className="island-live">
            <span data-live-text />
            <svg viewBox="0 0 12 12" aria-hidden="true" className="live-arrow">
              <path shapeRendering="crispEdges" fill="currentColor" d="M4 2h6v2H4zM8 4h2v4H8zM6 5h2v2H6zM4 7h2v2H4zM2 9h2v2H2z" />
            </svg>
          </p>
        </div>
        <i aria-hidden="true" className="island-progress">
          <i data-progress />
        </i>
        <p data-status role="status" aria-live="polite" className="sr-only" />
      </Island>
    </>
  );
}

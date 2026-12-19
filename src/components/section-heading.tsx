"use client";

import { useEffect, useRef } from "react";
import { setupBlockReveal } from "@/effects/block-reveal";

/**
 * A section's heading: its number in a Red badge and its title, revealed by Block Reveal. Server
 * rendered at its final size and place; only the reveal runs in the browser.
 */
export function SectionHeading({ id, number, title }: { id: string; number: string; title: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => setupBlockReveal(host.current!, id), [id]);

  return (
    <div ref={host} data-block-reveal className="section-heading wrap">
      <p data-badge>
        <span className="section-badge">
          <span className="sr-only">{number}</span>
          <span data-count={number} aria-hidden="true">
            {number}
          </span>
        </span>
      </p>
      <div className="section-title-wrap">
        <h2 id={`${id}-title`} className="section-title">
          {title}
        </h2>
        <i data-block aria-hidden="true" className="section-block" />
      </div>
    </div>
  );
}

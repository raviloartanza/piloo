"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { onFinePointer } from "@/effects/fine-pointer";
import { setupSlidingHighlight } from "@/effects/sliding-highlight";
import { sections } from "../sections";

/**
 * The navigation, with the Sliding Highlight behind its links and Text Scramble on their labels.
 * The links are server rendered and passed in; the block is a child of the header itself (this
 * component renders into it), so its edges are the window's. The scramble loads only under a
 * hovering, fine pointer.
 */
export function SiteNav({ children }: { children: ReactNode }) {
  const nav = useRef<HTMLElement>(null);
  const block = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = nav.current!;
    const targets = [...element.querySelectorAll<HTMLElement>("[data-scramble]")].map((label) => ({
      host: label.closest<HTMLElement>("a")!,
      label,
    }));
    const stopHighlight = setupSlidingHighlight(
      element,
      block.current!,
      sections.map(({ id }) => id),
    );
    const stopScramble = onFinePointer(() =>
      import("@/effects/text-scramble").then(({ setupTextScramble }) => setupTextScramble(targets)),
    );
    return () => {
      stopHighlight();
      stopScramble();
    };
  }, []);

  return (
    <>
      <i ref={block} aria-hidden="true" className="nav-highlight" />
      <nav ref={nav} aria-label="Sections" className="site-nav">
        {children}
      </nav>
    </>
  );
}

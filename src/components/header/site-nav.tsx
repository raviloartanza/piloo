"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { onFinePointer } from "@/effects/fine-pointer";
import { setupSlidingHighlight } from "@/effects/sliding-highlight";
import { sections } from "../sections";

/**
 * The navigation, with the Sliding Highlight over its links and Text Scramble on their labels. The
 * links are server rendered and passed in, with `ink`, the same items as a copy for the block to
 * show in Black; the block and the copy are children of the header itself (this component renders
 * into it), so the block's edges are the window's. The scramble loads only under a hovering, fine
 * pointer, and writes to the copy's labels too.
 */
export function SiteNav({ children, ink }: { children: ReactNode; ink: ReactNode }) {
  const nav = useRef<HTMLElement>(null);
  const block = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = nav.current!;
    const copies = copy.current!.querySelectorAll<HTMLElement>(".nav-label");
    const targets = [...element.querySelectorAll<HTMLElement>("[data-scramble]")].map((label, index) => ({
      host: label.closest<HTMLElement>("a")!,
      label,
      mirror: copies[index],
    }));
    const stopHighlight = setupSlidingHighlight(
      element,
      block.current!,
      copy.current!,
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
      <nav ref={nav} aria-label="Sections" className="site-nav">
        {children}
      </nav>
      <i ref={block} aria-hidden="true" className="nav-highlight" />
      <div ref={copy} aria-hidden="true" inert className="site-nav nav-ink">
        {ink}
      </div>
    </>
  );
}

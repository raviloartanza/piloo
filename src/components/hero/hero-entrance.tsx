"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupHero } from "./hero-unit";
import "./hero.css";

/**
 * The hero's `<section>`, which plays the hero's entrance when the page opens and each time it comes
 * back into view (`hero-unit.ts`). Its content is server-rendered and sits in the page at its final
 * size and place, so nothing shifts.
 */
export function HeroEntrance({ greetings, children }: { greetings: readonly string[]; children: ReactNode }) {
  const host = useRef<HTMLElement>(null);
  useEffect(() => setupHero(host.current!, greetings), [greetings]);

  return (
    <section ref={host} id="top" aria-labelledby="hero-name" className="hero">
      {children}
    </section>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupStaggerReveal } from "@/effects/stagger-reveal";

/** The wrapper of the Skills grid, which plays its Stagger Reveal. The grid itself is server markup. */
export function SkillsMotion({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => setupStaggerReveal(host.current!), []);
  return (
    <div ref={host} className="wrap">
      {children}
    </div>
  );
}

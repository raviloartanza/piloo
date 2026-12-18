"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupDynamicIsland } from "@/effects/dynamic-island";
import { positions } from "../sections";

/**
 * The island (GLOSSARY.md): the `<header>`, which sets up the Dynamic Island on its server-rendered
 * markup. The markup is the full header, so a page without script is complete.
 */
export function Island({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);
  useEffect(() => setupDynamicIsland(header.current!, positions), []);

  return (
    <header ref={header} className="island">
      {children}
    </header>
  );
}

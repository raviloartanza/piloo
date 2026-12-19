"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupDynamicIsland } from "@/effects/dynamic-island";
import { positions } from "../sections";

/**
 * The island (GLOSSARY.md): the `<header>`, which sets up the Dynamic Island on its server-rendered
 * markup, and the small canvas its entrance droplet is drawn on, hidden until it plays. The markup is
 * the full header, so a page without script is complete.
 */
export function Island({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);
  const drop = useRef<HTMLCanvasElement>(null);
  useEffect(() => setupDynamicIsland(header.current!, positions, drop.current!), []);

  return (
    <>
      <header ref={header} className="island">
        {children}
      </header>
      <canvas ref={drop} hidden aria-hidden="true" className="island-drop" />
    </>
  );
}

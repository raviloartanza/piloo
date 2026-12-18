"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupProjects } from "./projects-unit";

/**
 * The Projects body: the counter, the tick bar, and the ring (`DESIGN.md`, Effects, Ring Carousel
 * 3D). Its markup is rendered by the server, at its final size and place, and is a plain row of
 * cards without script; this wrapper turns it into the ring and plays its entrance.
 */
export function ProjectsRing({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => setupProjects(host.current!), []);

  return (
    <div ref={host} data-projects>
      {children}
    </div>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupFooter } from "./footer-unit";

/**
 * The footer's `<footer>`, which plays the footer's entrance when it comes into view and each time it
 * comes back (`footer-unit.ts`). Its content is server-rendered and sits in the page at its final
 * size and place, so nothing shifts.
 */
export function FooterEntrance({ children }: { children: ReactNode }) {
  const host = useRef<HTMLElement>(null);
  useEffect(() => setupFooter(host.current!), []);

  return (
    <footer ref={host} data-footer className="site-footer">
      {children}
    </footer>
  );
}

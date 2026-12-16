"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupContactsEntrance } from "./contacts-entrance";

/**
 * The Contacts panel, the one unit of the section's content: the server renders its markup in
 * its final state, and this plays its entrance each time it comes into view.
 */
export function ContactsPanel({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => setupContactsEntrance(panel.current!), []);

  return (
    <div ref={panel} className="contact-panel">
      {children}
    </div>
  );
}

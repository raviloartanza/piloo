"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupContacts } from "./contacts-unit";

/**
 * The Contacts panel, which sets up its field, its Stripe Wipe, and its entrance on the
 * server-rendered markup (`contacts-unit.ts`). The markup is final: nothing shifts when it runs.
 */
export function ContactsPanel({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => setupContacts(host.current!), []);

  return (
    <div ref={host} data-contacts className="contacts-panel">
      {children}
    </div>
  );
}

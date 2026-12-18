"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { mailtoHref, type EmailParts } from "@/content/contact-link";
import { setupContacts } from "./contacts-unit";

/**
 * The Contacts panel, which joins the Start a project button's link and sets up its field, its
 * Stripe Wipe, and its entrance on the server-rendered markup (`contacts-unit.ts`). The markup is
 * final: nothing shifts when it runs. The server renders the button as a link to this section, so
 * neither the source nor the static HTML holds the whole address (`docs/SECURITY.md`, Input Validation).
 */
export function ContactsPanel({ mail, children }: { mail: EmailParts; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    host.current!.querySelector<HTMLAnchorElement>("a.btn")!.href = mailtoHref(mail);
  }, [mail]);
  useEffect(() => setupContacts(host.current!), []);

  return (
    <div ref={host} data-contacts className="contacts-panel">
      {children}
    </div>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { mailtoHref, type EmailParts } from "@/content/contact-link";
import { Button } from "../button/button";

const never = () => () => {};
/** What the server renders and the page hydrates with: a link to this section, never an address. */
const TO_CONTACTS = "#contacts";

/**
 * The large Start a project button of Contacts. The server renders it as a link to this section, so
 * neither the source nor the static HTML holds a whole address; once the page has loaded the
 * browser joins the `mailto:` link from its parts (`docs/SECURITY.md`, Input Validation).
 */
export function StartProjectButton({ mail }: { mail: EmailParts }) {
  const href = useSyncExternalStore(never, () => mailtoHref(mail), () => TO_CONTACTS);
  return (
    <Button href={href} tone="red" size="large" icon="ne" cursor="Write">
      Start a project
    </Button>
  );
}

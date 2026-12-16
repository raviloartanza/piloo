"use client";

import { useSyncExternalStore } from "react";
import { assembleLink, type ContactLink } from "@/content/contact-links";
import type { ContactChannel } from "@/content/contacts";

const never = () => () => {};

/**
 * A channel's link, joined from its parts in the browser once the page has loaded
 * (`docs/SECURITY.md`, Input Validation). Until then, and without script, it is `undefined`: the
 * server renders no complete address, and the caller shows the readable text.
 */
export function useContactLink(channel: ContactChannel): ContactLink | undefined {
  const loaded = useSyncExternalStore(never, () => true, () => false);
  return loaded ? assembleLink(channel) : undefined;
}

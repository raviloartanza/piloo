"use client";

import type { ComponentProps } from "react";
import type { ContactChannel } from "@/content/contacts";
import { Button } from "../button";
import { useContactLink } from "./use-contact-link";

/**
 * A button that opens a contact channel. Its link is joined in the browser, so until then it leads
 * to `fallback`, the page's list of readable addresses.
 */
export function ContactButton({
  channel,
  fallback,
  ...button
}: { channel: ContactChannel; fallback: string } & Omit<ComponentProps<typeof Button>, "href" | "newTab">) {
  const link = useContactLink(channel);
  return <Button {...button} href={link?.href ?? fallback} newTab={link?.newTab} />;
}

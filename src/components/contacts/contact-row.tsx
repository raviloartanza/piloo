"use client";

import { useEffect, useRef } from "react";
import { readableAddress } from "@/content/contact-links";
import type { ContactChannel } from "@/content/contacts";
import { onFinePointer } from "@/effects/fine-pointer";
import { PixelIcon } from "../pixel-icon";
import { useContactLink } from "./use-contact-link";

/**
 * One contact channel: its label and its address, with the north-east icon. Without script the
 * address is readable text and the row has no link; once the page has loaded the browser joins the
 * link and the full address. On a fine pointer the Stripe Wipe fills the row on hover and focus.
 */
export function ContactRow({ channel }: { channel: ContactChannel }) {
  const row = useRef<HTMLAnchorElement>(null);
  const link = useContactLink(channel);

  useEffect(() => {
    const element = row.current!;
    return onFinePointer(async () => {
      const { setupStripeWipe } = await import("@/effects/stripe-wipe");
      return setupStripeWipe(element);
    });
  }, []);

  return (
    <a
      ref={row}
      href={link?.href}
      target={link?.newTab ? "_blank" : undefined}
      rel={link?.newTab ? "noopener noreferrer" : undefined}
      className="contact-row"
    >
      <span className="row-label">{channel.label}</span>
      <span className="row-address">{link?.text ?? readableAddress(channel)}</span>
      <PixelIcon name="ne" />
    </a>
  );
}

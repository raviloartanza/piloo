"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { instagramHref, mailtoHref, whatsappHref } from "@/content/contact-link";
import type { ContactChannel } from "@/content/contacts";

/** The link of a channel, joined from its parts. It runs in the browser only (`docs/SECURITY.md`, Input Validation). */
export function channelHref(channel: ContactChannel) {
  switch (channel.kind) {
    case "email":
      return mailtoHref(channel);
    case "whatsapp":
      return whatsappHref(channel);
    case "instagram":
      return instagramHref(channel);
  }
}

/**
 * The link to one contact channel (GLOSSARY.md). The server renders an anchor with no address in it
 * (the parts stay parts, so neither the source nor the static HTML holds a whole `mailto:` address
 * or WhatsApp link), and once the page has loaded this joins the link, and the at sign a page with no
 * script has spelled out (`[data-separator]`). WhatsApp and Instagram open in a new tab.
 */
export function ChannelLink({
  channel,
  className,
  children,
}: {
  channel: ContactChannel;
  className?: string;
  children: ReactNode;
}) {
  const link = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const anchor = link.current!;
    anchor.href = channelHref(channel);
    anchor.querySelectorAll("[data-separator]").forEach((separator) => (separator.textContent = "@"));
  }, [channel]);

  const outside = channel.kind !== "email";
  return (
    <a
      ref={link}
      className={className}
      data-channel={channel.kind}
      {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

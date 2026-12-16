import type { ContactChannel } from "./contacts";

// Joins a contact channel's parts into its link (`docs/SECURITY.md`, Input Validation). The page's
// script calls it after the page loads; the server never does, so no complete address or link
// is in the static HTML.

export type ContactLink = {
  href: string;
  /** The address as shown once it is joined. */
  text: string;
  /** WhatsApp and Instagram leave the site: they open in a new tab. */
  newTab: boolean;
};

export function assembleLink(channel: ContactChannel): ContactLink {
  switch (channel.kind) {
    case "email": {
      const address = `${channel.user}@${channel.domain}`;
      return { href: `mailto:${address}`, text: address, newTab: false };
    }
    case "whatsapp":
      return {
        href: `https://wa.me/${channel.country}${channel.number.join("")}`,
        text: `+${channel.country} ${channel.number.join(" ")}`,
        newTab: true,
      };
    case "instagram":
      return { href: `https://instagram.com/${channel.handle}`, text: `@${channel.handle}`, newTab: true };
  }
}

/** What the page shows before the script runs, and for good where there is none: a person can still read it. */
export function readableAddress(channel: ContactChannel) {
  return channel.kind === "email" ? `${channel.user} at ${channel.domain}` : assembleLink(channel).text;
}

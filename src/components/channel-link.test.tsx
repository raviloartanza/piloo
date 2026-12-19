import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ContactChannel } from "@/content/contacts";
import { ChannelLink } from "./channel-link";

const email: ContactChannel = { kind: "email", label: "Email", user: "someone", domain: "example.org" };
const whatsapp: ContactChannel = { kind: "whatsapp", label: "WhatsApp", country: "62", number: "811 222 333" };
const instagram: ContactChannel = { kind: "instagram", label: "Instagram", handle: "someone.else" };

describe("ChannelLink as the server renders it", () => {
  it("has no address yet, so the static HTML holds only the parts", () => {
    for (const channel of [email, whatsapp, instagram]) {
      const html = renderToStaticMarkup(<ChannelLink channel={channel}>text</ChannelLink>);
      expect(html).not.toContain("href");
      expect(html).not.toContain("mailto:");
      expect(html).not.toContain("wa.me");
    }
  });

  it("sets the channel's kind, and opens the two outside ones in a new tab with noopener noreferrer", () => {
    expect(renderToStaticMarkup(<ChannelLink channel={email}>x</ChannelLink>)).toBe('<a data-channel="email" data-cursor="Email">x</a>');
    for (const channel of [whatsapp, instagram]) {
      const html = renderToStaticMarkup(<ChannelLink channel={channel}>x</ChannelLink>);
      expect(html).toContain('target="_blank"');
      expect(html).toContain('rel="noopener noreferrer"');
    }
  });

  it("carries the word the Thinking Orb Cursor shows over it: Email, Chat, or Follow", () => {
    const words = [email, whatsapp, instagram].map(
      (channel) => /data-cursor="([^"]*)"/.exec(renderToStaticMarkup(<ChannelLink channel={channel}>x</ChannelLink>))?.[1],
    );
    expect(words).toEqual(["Email", "Chat", "Follow"]);
  });
});

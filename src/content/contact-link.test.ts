import { describe, expect, it } from "vitest";
import {
  EMAIL_SEPARATOR_SPELLED,
  channelHref,
  instagramHandle,
  instagramHref,
  mailtoHref,
  whatsappHref,
  whatsappNumber,
} from "./contact-link";

describe("contact link assembly", () => {
  it("joins an email's parts into a mailto link", () => {
    expect(mailtoHref({ user: "someone", domain: "example.org" })).toBe("mailto:someone@example.org");
  });

  it("spells the at sign out for a page with no script, so no whole address is ever in the markup", () => {
    expect(EMAIL_SEPARATOR_SPELLED.trim()).toBe("at");
    expect(EMAIL_SEPARATOR_SPELLED).not.toContain("@");
  });

  it("joins a WhatsApp number into its link with the digits alone, and reads it with the plus sign", () => {
    const parts = { country: "62", number: "811 222 333" };
    expect(whatsappHref(parts)).toBe("https://wa.me/62811222333");
    expect(whatsappNumber(parts)).toBe("+62 811 222 333");
  });

  it("joins an Instagram handle into its profile link and reads it with an at sign", () => {
    expect(instagramHref({ handle: "someone.else" })).toBe("https://instagram.com/someone.else");
    expect(instagramHandle({ handle: "someone.else" })).toBe("@someone.else");
  });

  it("joins any channel into its link by its kind", () => {
    expect(channelHref({ kind: "email", user: "someone", domain: "example.org" })).toBe("mailto:someone@example.org");
    expect(channelHref({ kind: "whatsapp", country: "62", number: "811 222 333" })).toBe("https://wa.me/62811222333");
    expect(channelHref({ kind: "instagram", handle: "someone.else" })).toBe("https://instagram.com/someone.else");
  });
});

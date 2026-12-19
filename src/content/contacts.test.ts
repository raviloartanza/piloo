import { describe, expect, it } from "vitest";
import raw from "../../content/contacts.json";
import { channelOf, emailChannel, parseContacts } from "./contacts";

const email = { kind: "email", label: "Email", user: "someone", domain: "example.org" };
const whatsapp = { kind: "whatsapp", label: "WhatsApp", country: "62", number: "811 222 333" };
const instagram = { kind: "instagram", label: "Instagram", handle: "someone.else" };

describe("parseContacts", () => {
  it("accepts the three channels and returns their parts", () => {
    const channels = parseContacts([email, whatsapp, instagram]);
    expect(channels).toEqual([email, whatsapp, instagram]);
    expect(emailChannel(channels)).toEqual({ user: "someone", domain: "example.org" });
    expect(channelOf(channels, "whatsapp")).toMatchObject({ country: "62", number: "811 222 333" });
    expect(channelOf(channels, "instagram").handle).toBe("someone.else");
  });

  it("holds the PO's real channels as parts, never as one address or one link", () => {
    const channels = parseContacts(raw);
    expect(channels.map((channel) => channel.kind)).toEqual(["email", "whatsapp", "instagram"]);
    const channel = emailChannel(channels);
    expect(channel.user).not.toContain("@");
    expect(channel.domain).toContain(".");
    const file = JSON.stringify(raw);
    expect(file).not.toContain("@");
    expect(file).not.toContain("mailto:");
    expect(file).not.toContain("wa.me");
    expect(file).not.toContain("http");
  });

  it.each([
    ["is not a list", { kind: "email" }, /content\/contacts\.json: must be a list/],
    ["holds a channel that is not an object", ["email"], /content\/contacts\.json: channels\[0\]: must be an object/],
    ["names an unknown kind", [{ ...email, kind: "fax" }], /content\/contacts\.json: channels\[0\]\.kind: must be one of email, whatsapp, instagram/],
    ["has an empty label", [{ ...email, label: "" }], /content\/contacts\.json: channels\[0\]\.label: must be a non-empty text/],
    ["has a user with an at sign", [{ ...email, user: "someone@example.org" }], /content\/contacts\.json: channels\[0\]\.user: .*never a whole address/],
    ["has a user with a space", [{ ...email, user: "some one" }], /content\/contacts\.json: channels\[0\]\.user:/],
    ["has a domain without a dot", [{ ...email, domain: "localhost" }], /content\/contacts\.json: channels\[0\]\.domain:/],
    ["has a domain with a path", [{ ...email, domain: "example.org/x" }], /content\/contacts\.json: channels\[0\]\.domain:/],
    ["has a country code with a plus sign", [{ ...whatsapp, country: "+62" }], /content\/contacts\.json: channels\[0\]\.country: .*no plus sign/],
    ["has a country code of four digits", [{ ...whatsapp, country: "6200" }], /content\/contacts\.json: channels\[0\]\.country:/],
    ["has a whatsapp number with a link in it", [{ ...whatsapp, number: "wa.me/811222333" }], /content\/contacts\.json: channels\[0\]\.number: .*no link/],
    ["has a whatsapp number with two spaces", [{ ...whatsapp, number: "811  222" }], /content\/contacts\.json: channels\[0\]\.number:/],
    ["has a whatsapp number that is too short", [{ ...whatsapp, number: "81" }], /content\/contacts\.json: channels\[0\]\.number:/],
    ["has an instagram handle with an at sign", [{ ...instagram, handle: "@someone" }], /content\/contacts\.json: channels\[0\]\.handle: .*without an at sign/],
    ["has an instagram handle that is a link", [{ ...instagram, handle: "instagram.com/someone" }], /content\/contacts\.json: channels\[0\]\.handle:/],
    ["has an instagram handle of 31 characters", [{ ...instagram, handle: "a".repeat(31) }], /content\/contacts\.json: channels\[0\]\.handle:/],
  ])("rejects a list that %s, naming the file and the field", (_name, data, message) => {
    expect(() => parseContacts(data)).toThrow(message);
  });

  it("fails when a channel is missing, naming the file and the kind", () => {
    expect(() => emailChannel([])).toThrow(/content\/contacts\.json: no email channel/);
    expect(() => channelOf(parseContacts([email]), "whatsapp")).toThrow(/content\/contacts\.json: no whatsapp channel/);
    expect(() => channelOf(parseContacts([email]), "instagram")).toThrow(/content\/contacts\.json: no instagram channel/);
  });
});

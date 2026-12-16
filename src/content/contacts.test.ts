import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { assembleLink, readableAddress } from "./contact-links";
import { getContact, getContacts, parseContacts } from "./contacts";

// The address is written in pieces here too: the source holds no complete address.
const AT = "@";
const email = ["ravilo.divanil", "gmail.com"];
const chat = ["62", "811", "117", "791"];

const valid = () => [
  { kind: "email", label: "Email", user: "someone", domain: "example.com" },
  { kind: "whatsapp", label: "WhatsApp", country: "62", number: ["811", "117", "791"] },
  { kind: "instagram", label: "Instagram", handle: "someone" },
];

describe("the contact channels of content/contacts.json", () => {
  it("holds email, WhatsApp, and Instagram, in that order", () => {
    expect(getContacts().map(({ kind }) => kind)).toEqual(["email", "whatsapp", "instagram"]);
    expect(getContact("email").kind).toBe("email");
  });

  it("is built into the links the ticket names", () => {
    expect(assembleLink(getContact("email"))).toEqual({
      href: `mailto:${email[0]}${AT}${email[1]}`,
      text: `${email[0]}${AT}${email[1]}`,
      newTab: false,
    });
    expect(assembleLink(getContact("whatsapp"))).toEqual({
      href: `https://wa.me/${chat.join("")}`,
      text: `+${chat[0]} ${chat.slice(1).join(" ")}`,
      newTab: true,
    });
    expect(assembleLink(getContact("instagram"))).toEqual({
      href: "https://instagram.com/raviloartanza",
      text: "@raviloartanza",
      newTab: true,
    });
  });

  it("shows each address as text with its separator spelled out when no script joins it", () => {
    expect(readableAddress(getContact("email"))).toBe(`${email[0]} at ${email[1]}`);
    expect(readableAddress(getContact("whatsapp"))).toBe(`+${chat[0]} ${chat.slice(1).join(" ")}`);
    expect(readableAddress(getContact("instagram"))).toBe("@raviloartanza");
  });
});

describe("the validation of the contact channels", () => {
  it("accepts a well-formed file", () => {
    expect(parseContacts(valid())).toHaveLength(3);
  });

  const rejected: [string, (channels: ReturnType<typeof valid>) => unknown, RegExp][] = [
    ["a file that is not a list", () => ({}), /content\/contacts\.json: must be a list/],
    ["a missing channel", (c) => c.slice(0, 2), /content\/contacts\.json: .*instagram/],
    ["a channel out of order", (c) => [c[1], c[0], c[2]], /\[0\]\.kind/],
    ["an unknown kind", (c) => [{ ...c[0], kind: "fax" }, c[1], c[2]], /\[0\]\.kind/],
    ["an empty label", (c) => [{ ...c[0], label: " " }, c[1], c[2]], /\[0\]\.label/],
    ["an email user with an at sign", (c) => [{ ...c[0], user: `a${AT}b` }, c[1], c[2]], /\[0\]\.user/],
    ["an email domain with a space", (c) => [{ ...c[0], domain: "exa mple.com" }, c[1], c[2]], /\[0\]\.domain/],
    ["an email domain with no dot", (c) => [{ ...c[0], domain: "example" }, c[1], c[2]], /\[0\]\.domain/],
    ["a country code that is not digits", (c) => [c[0], { ...c[1], country: "+62" }, c[2]], /\[1\]\.country/],
    ["a number that is not a list of digit groups", (c) => [c[0], { ...c[1], number: ["8x1"] }, c[2]], /\[1\]\.number/],
    ["an empty number", (c) => [c[0], { ...c[1], number: [] }, c[2]], /\[1\]\.number/],
    ["an Instagram handle with a slash", (c) => [c[0], c[1], { ...c[2], handle: "a/b" }], /\[2\]\.handle/],
    ["an Instagram handle of an address", (c) => [c[0], c[1], { ...c[2], handle: "https://instagram.com/x" }], /\[2\]\.handle/],
  ];
  it.each(rejected)("rejects %s, naming the file and the field", (_name, change, message) => {
    expect(() => parseContacts(change(valid()))).toThrow(message);
  });
});

describe("the source of the site", () => {
  // A complete address or link must reach no one who reads the source (docs/SECURITY.md, Input
  // Validation): scrapers harvest what they find, and the script joins the pieces after load.
  const needles = [
    `${email[0]}${AT}${email[1]}`,
    `mailto:${email[0]}`,
    chat.join(""),
    `wa.me/${chat[0]}`,
  ];
  const folders = ["src", "content", "public", "e2e", "scripts"];
  const files = (folder: string): string[] =>
    readdirSync(folder).flatMap((name) => {
      const path = join(folder, name);
      return statSync(path).isDirectory() ? files(path) : [path];
    });

  it("holds no complete email address or WhatsApp link", () => {
    for (const path of folders.flatMap(files).filter((file) => /\.(tsx?|json|css|svg|html|mjs|js)$/.test(file))) {
      const text = readFileSync(path, "utf8");
      for (const needle of needles) expect(text.includes(needle), `${path} holds ${needle.slice(0, 8)}...`).toBe(false);
    }
  });
});

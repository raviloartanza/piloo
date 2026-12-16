import file from "../../content/contacts.json";

// The contact channels (`docs/ARCHITECTURE.md`, Data Model). Each is stored as the parts its link is
// joined from, never as a complete address (`docs/SECURITY.md`, Input Validation): the script that
// joins them runs in the browser (`contact-links.ts`).

export type EmailChannel = { kind: "email"; label: string; user: string; domain: string };
export type WhatsAppChannel = { kind: "whatsapp"; label: string; country: string; number: string[] };
export type InstagramChannel = { kind: "instagram"; label: string; handle: string };
export type ContactChannel = EmailChannel | WhatsAppChannel | InstagramChannel;

/** The channels the file must hold, in the order the page shows them. */
const KINDS = ["email", "whatsapp", "instagram"] as const;
const FILE = "content/contacts.json";

const fail = (field: string, rule: string): never => {
  throw new Error(`${FILE}: ${field ? `${field} ` : ""}${rule}`);
};
const text = (value: unknown, field: string, pattern: RegExp, rule: string) =>
  typeof value === "string" && pattern.test(value) ? value : fail(field, rule);

const NAME = /^[^\s@/:]+$/;
const DOMAIN = /^[^\s@/:]+\.[^\s@/:]+$/;
const DIGITS = /^\d{1,4}$/;
const HANDLE = /^[A-Za-z0-9._]{1,30}$/;

function parseChannel(value: unknown, at: number): ContactChannel {
  const field = `[${at}]`;
  if (typeof value !== "object" || value === null) return fail(field, "must be an object");
  const channel = value as Record<string, unknown>;
  if (channel.kind !== KINDS[at]) return fail(`${field}.kind`, `must be "${KINDS[at]}"`);
  const label = text(channel.label, `${field}.label`, /\S/, "must be a non-empty text");
  switch (channel.kind) {
    case "email":
      return {
        kind: "email",
        label,
        user: text(channel.user, `${field}.user`, NAME, "must be text with no at sign, slash, colon, or space"),
        domain: text(channel.domain, `${field}.domain`, DOMAIN, "must be a domain such as example.com"),
      };
    case "whatsapp": {
      const groups = channel.number;
      if (!Array.isArray(groups) || groups.length === 0) return fail(`${field}.number`, "must be a list of digit groups");
      return {
        kind: "whatsapp",
        label,
        country: text(channel.country, `${field}.country`, DIGITS, "must be a country code of 1 to 4 digits"),
        number: groups.map((group, groupAt) =>
          text(group, `${field}.number[${groupAt}]`, DIGITS, "must be 1 to 4 digits"),
        ),
      };
    }
    default:
      return {
        kind: "instagram",
        label,
        handle: text(channel.handle, `${field}.handle`, HANDLE, "must be a handle of letters, digits, dots, and underscores"),
      };
  }
}

/** Validates the file: one email, one WhatsApp, and one Instagram channel, in that order. */
export function parseContacts(value: unknown): ContactChannel[] {
  if (!Array.isArray(value)) return fail("", "must be a list of contact channels");
  if (value.length !== KINDS.length) return fail("", `must hold ${KINDS.join(", ")}`);
  return value.map(parseChannel);
}

// Parsed once, when the build reads this module: an invalid file fails the build.
const channels = parseContacts(file);

export const getContacts = () => channels;

export function getContact<K extends ContactChannel["kind"]>(kind: K) {
  return channels.find((channel) => channel.kind === kind) as Extract<ContactChannel, { kind: K }>;
}

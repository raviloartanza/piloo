import raw from "../../content/contacts.json";
import type { ChannelParts, EmailParts } from "./contact-link";

// The contact channels of `docs/ARCHITECTURE.md` (Data Model), read only through this module. An
// invalid file fails the build, naming the file and the field (`docs/SECURITY.md`, Input Validation).
// Each channel is stored as the parts its link is joined from, never as a whole address or link.

const FILE = "content/contacts.json";
export const KINDS = ["email", "whatsapp", "instagram"] as const satisfies readonly ChannelKind[];

/** A channel is its parts, tagged by its kind (`contact-link.ts`), and the label its row and its footer link show. */
export type ContactChannel = ChannelParts & { label: string };
export type ChannelKind = ContactChannel["kind"];
export type EmailChannel = Extract<ContactChannel, { kind: "email" }>;
export type WhatsappChannel = Extract<ContactChannel, { kind: "whatsapp" }>;
export type InstagramChannel = Extract<ContactChannel, { kind: "instagram" }>;

const fail = (field: string, rule: string): never => {
  throw new Error(`${FILE}: ${field ? `${field}: ` : ""}${rule}`);
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function text(channel: Record<string, unknown>, at: string, key: string, pattern?: RegExp, rule?: string) {
  const value = channel[key];
  if (typeof value !== "string" || value.trim() === "") return fail(`${at}.${key}`, "must be a non-empty text");
  if (pattern && !pattern.test(value)) return fail(`${at}.${key}`, rule ?? "has a character it may not hold");
  return value;
}

/** Checks the parsed file against the data model and returns its channels. */
export function parseContacts(data: unknown): ContactChannel[] {
  if (!Array.isArray(data)) return fail("", "must be a list of channels");
  return data.map((item: unknown, index): ContactChannel => {
    const at = `channels[${index}]`;
    if (!isObject(item)) return fail(at, "must be an object");
    const label = text(item, at, "label");
    switch (item.kind) {
      case "email":
        return {
          kind: "email",
          label,
          user: text(item, at, "user", /^[A-Za-z0-9._%+-]+$/, "must hold letters, digits, and . _ % + - only, never a whole address"),
          domain: text(item, at, "domain", /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/, "must be a domain name such as example.org"),
        };
      case "whatsapp":
        return {
          kind: "whatsapp",
          label,
          country: text(item, at, "country", /^[0-9]{1,3}$/, "must be a country code of one to three digits, with no plus sign"),
          number: text(
            item,
            at,
            "number",
            /^[0-9]{3,}( [0-9]+)*$/,
            "must be digits in groups separated by one space, with no country code and no link",
          ),
        };
      case "instagram":
        return {
          kind: "instagram",
          label,
          handle: text(item, at, "handle", /^[A-Za-z0-9._]{1,30}$/, "must be a handle of letters, digits, . and _, without an at sign or a link"),
        };
      default:
        return fail(`${at}.kind`, `must be one of ${KINDS.join(", ")}`);
    }
  });
}

/** The channel of one kind. */
export function channelOf<K extends ChannelKind>(channels: ContactChannel[], kind: K) {
  const found = channels.find((channel): channel is Extract<ContactChannel, { kind: K }> => channel.kind === kind);
  if (!found) throw new Error(`${FILE}: no ${kind} channel`);
  return found;
}

/** The parts of the PO's email address. */
export function emailChannel(channels: ContactChannel[]): EmailParts {
  const { user, domain } = channelOf(channels, "email");
  return { user, domain };
}

/** The channels of `content/contacts.json`, checked once when the module loads. */
export const contacts = parseContacts(raw);

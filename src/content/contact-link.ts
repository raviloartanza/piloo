/** The parts an email channel is stored as (`docs/SECURITY.md`, Input Validation, Contact links). */
export type EmailParts = { user: string; domain: string };

/** The parts a WhatsApp channel is stored as: the country code and the number as the PO writes it. */
export type WhatsappParts = { country: string; number: string };

/** The part an Instagram channel is stored as: the handle without its at sign. */
export type InstagramParts = { handle: string };

/** The parts of every kind of channel, tagged by its kind: what `content/contacts.json` stores, and what each link is joined from. */
export type ChannelParts =
  | ({ kind: "email" } & EmailParts)
  | ({ kind: "whatsapp" } & WhatsappParts)
  | ({ kind: "instagram" } & InstagramParts);

/**
 * Joins an email channel's parts into its link. It runs in the browser after the page has loaded, so
 * neither the source nor the static HTML holds a complete address.
 */
export const mailtoHref = ({ user, domain }: EmailParts) => "mailto:" + user + "@" + domain;

/** What a visitor with no script reads in place of the at sign, so the address can still be typed out. */
export const EMAIL_SEPARATOR_SPELLED = " at ";

/** The WhatsApp number as it is read: `+62 811 117 791`. */
export const whatsappNumber = ({ country, number }: WhatsappParts) => "+" + country + " " + number;

/** The link of a WhatsApp number: the digits alone, joined after the page has loaded. */
export const whatsappHref = ({ country, number }: WhatsappParts) =>
  "https://wa.me/" + country + number.replace(/\s/g, "");

/** The Instagram handle as it is read: `@handle`. */
export const instagramHandle = ({ handle }: InstagramParts) => "@" + handle;

/** The link of an Instagram profile, joined after the page has loaded. */
export const instagramHref = ({ handle }: InstagramParts) => "https://instagram.com/" + handle;

/** The link of any channel, joined from its parts. */
export function channelHref(channel: ChannelParts) {
  switch (channel.kind) {
    case "email":
      return mailtoHref(channel);
    case "whatsapp":
      return whatsappHref(channel);
    case "instagram":
      return instagramHref(channel);
  }
}

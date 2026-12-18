import {
  instagramHandle,
  whatsappNumber,
  EMAIL_SEPARATOR_SPELLED,
} from "@/content/contact-link";
import { contacts, emailChannel, type ContactChannel } from "@/content/contacts";
import { Button } from "../button/button";
import { ChannelLink } from "../channel-link";
import { PixelIcon } from "../pixel-icon";
import { Section } from "../section";
import { ContactsPanel } from "./contacts-panel";
import "./contacts.css";

/** What a row reads as its address. A page with no script reads an email with the at sign spelled out. */
function Address({ channel }: { channel: ContactChannel }) {
  switch (channel.kind) {
    case "email":
      return (
        <>
          {channel.user}
          <span data-separator>{EMAIL_SEPARATOR_SPELLED}</span>
          {channel.domain}
        </>
      );
    case "whatsapp":
      return whatsappNumber(channel);
    case "instagram":
      return instagramHandle(channel);
  }
}

/**
 * Contacts (GLOSSARY.md, Contact channel): the statement, its paragraph, the large Start a project
 * button, and one row for each channel, on the dithered panel. Every channel shows as readable text
 * with no script, and its link is joined in the browser (`docs/SECURITY.md`, Input Validation).
 */
export function Contacts() {
  const mail = emailChannel(contacts);
  return (
    <Section id="contacts">
      <div className="wrap">
        <ContactsPanel mail={mail}>
          <div data-deck className="contacts-deck">
            <canvas data-dither aria-hidden="true" className="contacts-dither" />
            <div className="contacts-inner">
              <div className="contacts-main">
                <h3 data-statement className="contacts-statement">
                  <span data-line className="statement-line">
                    <span>Open for</span>
                  </span>{" "}
                  <span data-line className="statement-line">
                    <span>new projects</span>
                  </span>
                </h3>
                <p data-lead className="contacts-lead">
                  Websites, web apps and full-stack apps, from idea to production. Tell me what you need designed, built or run.
                </p>
                <Button href="#contacts" tone="red" size="large" icon="ne">
                  Start a project
                </Button>
              </div>
              <ul data-rows className="contact-rows">
                {contacts.map((channel) => (
                  <li key={channel.kind} data-row>
                    <i data-row-rule aria-hidden="true" className="row-rule" />
                    <ChannelLink channel={channel} className="contact-row">
                      <span className="contact-label">{channel.label}</span>
                      <span className="contact-address">
                        <Address channel={channel} />
                      </span>
                      <span className="contact-arrow">
                        <PixelIcon name="ne" />
                      </span>
                    </ChannelLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ContactsPanel>
      </div>
    </Section>
  );
}

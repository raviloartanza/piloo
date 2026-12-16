import { getContact, getContacts } from "@/content/contacts";
import { Section } from "../section";
import { ContactButton } from "./contact-button";
import { ContactRow } from "./contact-row";
import { ContactsPanel } from "./contacts-panel";

const CHANNELS_ID = "contact-channels";

/**
 * The Contacts section (FR-11): the statement, a line to the visitor, the Start a project button,
 * and one row for each channel. The channels come from `content/contacts.json` as parts, and the
 * browser joins them into links after the page loads (`docs/SECURITY.md`, Input Validation).
 */
export const Contacts = () => (
  <Section id="contacts">
    <div className="wrap contact-wrap">
      <ContactsPanel>
        <div className="contact-main">
          <h3 className="contact-statement">
            <span data-line>Open for</span> <span data-line>new projects.</span>
          </h3>
          <p data-line className="contact-lead">
            Have a product that needs designing, building or running? Tell me what you need.
          </p>
          <ContactButton channel={getContact("email")} fallback={`#${CHANNELS_ID}`} large icon="ne">
            Start a project
          </ContactButton>
        </div>
        <ul id={CHANNELS_ID} className="contact-rows">
          {getContacts().map((channel) => (
            <li key={channel.kind} data-row>
              <ContactRow channel={channel} />
            </li>
          ))}
        </ul>
      </ContactsPanel>
    </div>
  </Section>
);

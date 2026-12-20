import Image from "next/image";
import { contacts } from "@/content/contacts";
import { siteVersion, siteYear } from "@/version";
import { ChannelLink } from "../channel-link";
import { PixelIcon } from "../pixel-icon";
import { sections } from "../sections";
import { FooterEntrance } from "./footer-entrance";
import "./footer.css";

/**
 * The footer (DESIGN.md, Interface Components and Effects): the logo and the wordmark, the Sections
 * and Contacts columns, and the copyright line. The year and the version come from the build
 * (`next.config.ts`), never from this code. The footer's links scramble on hover (Text Scramble).
 */
export function Footer({ year = siteYear, version = siteVersion }: { year?: string; version?: string }) {
  return (
    <FooterEntrance>
      <i data-footer-fill aria-hidden="true" className="footer-fill" />
      <i data-footer-rule aria-hidden="true" className="footer-rule" />
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <span data-footer-brand className="foot-mark">
              <Image src="/piloo_white.svg" alt="" width={40} height={40} unoptimized />
            </span>
            <span data-footer-brand className="foot-name">
              Piloo
            </span>
          </div>
          <nav aria-label="Footer" className="foot-cols">
            <div data-footer-column className="foot-column">
              <h4 className="text-halo">Sections</h4>
              <ul>
                {sections.map(({ id, title }) => (
                  <li key={id}>
                    <a href={`#${id}`} data-cursor="Go" className="foot-link">
                      <span data-scramble>{title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div data-footer-column className="foot-column">
              <h4 className="text-halo">Contacts</h4>
              <ul>
                {contacts.map((channel) => (
                  <li key={channel.kind}>
                    <ChannelLink channel={channel} className="foot-link">
                      <span data-scramble>{channel.label}</span>
                      <PixelIcon name="ne" />
                    </ChannelLink>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
        <p className="foot-note text-halo">
          <i data-note-rule aria-hidden="true" className="note-rule" />
          <span data-note-text>
            © {year} Piloo <b>·</b> {version} <b>·</b> All rights reserved.
          </span>
        </p>
      </div>
    </FooterEntrance>
  );
}

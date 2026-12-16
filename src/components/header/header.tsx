import Image from "next/image";
import { sections } from "../sections";
import { Clock } from "./clock";
import { FxSwitch } from "./fx-switch";
import { HeaderEntrance } from "./header-entrance";
import { SiteNav } from "./site-nav";

/** The fixed header: logo and wordmark, the navigation, the live clock, and the FX switch. */
export function Header() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <HeaderEntrance>
        <a href="#main" aria-label="Piloo, back to top" className="brand">
          <Image src="/piloo_white.svg" alt="" width={32} height={32} priority unoptimized />
          <span aria-hidden="true" className="wordmark">
            Piloo
          </span>
        </a>
        <SiteNav
          ink={sections.map(({ id, number, title }) => (
            <span key={id} data-nav-ink-item className="nav-item">
              <span className="nav-number">{number}</span>
              <span className="nav-label">{title}</span>
            </span>
          ))}
        >
          {sections.map(({ id, number, title }) => (
            <a key={id} href={`#${id}`} data-nav-item className="nav-item">
              <span className="nav-number">{number}</span>{" "}
              <span data-scramble className="nav-label">
                {title}
              </span>
            </a>
          ))}
        </SiteNav>
        <div className="site-tools">
          <Clock />
          <FxSwitch />
        </div>
        <i data-rule aria-hidden="true" className="head-rule" />
      </HeaderEntrance>
    </>
  );
}

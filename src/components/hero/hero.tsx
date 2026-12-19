import { Button } from "../button/button";
import { Divider } from "../divider/divider";
import { HeroEntrance } from "./hero-entrance";

/** The PO's three roles, in the order the role bubble types them (`DESIGN.md`, Effects, Typewriter). */
const roles = ["UI/UX Designer", "Site Reliability Engineer", "Post Sales Engineer"] as const;

/**
 * The hero (GLOSSARY.md): the first section after the island, the place the island names `00 Home`.
 * The right column is the cat's place (`.cat-anchor`): the cat is drawn on the background's canvas
 * over it, on the laptop only. An ASCII divider closes the hero at the bottom.
 */
export function Hero() {
  return (
    <HeroEntrance roles={roles}>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="name-wrap">
            <div data-bubble aria-hidden="true" className="role-bubble">
              <div className="bubble-pop">
                <span className="bubble-box">
                  <span className="bubble-line">
                    {"I'm a "}
                    <b data-role>{roles[0]}</b>
                    <i className="bubble-cursor" />
                  </span>
                </span>
                <i className="bubble-tail" />
              </div>
            </div>
            <h1 id="hero-name" data-name aria-label="Piloo" className="hero-name">
              Piloo
            </h1>
          </div>
          <p data-tagline className="hero-tagline">
            From idea to production, turning concepts into meaningful digital experiences.
          </p>
          <p className="sr-only">Roles: {roles.join(", ")}.</p>
          <div className="hero-cta">
            <Button href="#projects" tone="red" icon="down" cursor="Go">
              Explore
            </Button>
            <Button href="#contacts" tone="line" cursor="Write">
              Start a project
            </Button>
          </div>
        </div>
        <div aria-hidden="true" className="cat-anchor" />
      </div>
      <Divider />
    </HeroEntrance>
  );
}

import { Fragment } from "react";
import { Button } from "../button/button";
import { Divider } from "../divider/divider";
import { HeroEntrance } from "./hero-entrance";

/**
 * The greetings the hero's bubble types, in order (`DESIGN.md`, Effects, Typewriter), and the language of each.
 * The interface is English, so a screen reader is told the language of each greeting that is not.
 */
const greetings = [
  { text: "Hello!", lang: "en" },
  { text: "Halo!", lang: "id" },
  { text: "Hola!", lang: "es" },
  { text: "Bonjour!", lang: "fr" },
  { text: "Ciao!", lang: "it" },
] as const;
const typed = greetings.map(({ text }) => text);

/**
 * The hero (GLOSSARY.md): the first section after the island, the place the island names `00 Home`.
 * The right column is the cat's place (`.cat-anchor`): the cat is drawn on the background's canvas
 * over it, on the laptop only. An ASCII divider closes the hero at the bottom.
 */
export function Hero() {
  return (
    <HeroEntrance greetings={typed}>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="name-wrap">
            <div data-bubble aria-hidden="true" className="role-bubble">
              <div className="bubble-pop">
                <span className="bubble-box">
                  <span className="bubble-line">
                    <b data-phrase>{typed[0]}</b>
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
          <p className="sr-only">
            Hello in five languages:{" "}
            {greetings.map(({ text, lang }, i) => (
              <Fragment key={text}>
                {i > 0 && ", "}
                {lang === "en" ? text.slice(0, -1) : <span lang={lang}>{text.slice(0, -1)}</span>}
              </Fragment>
            ))}
            .
          </p>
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

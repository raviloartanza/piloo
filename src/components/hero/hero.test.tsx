import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PixelIconSprite } from "../pixel-icon";
import { Hero } from "./hero";

const markup = renderToStaticMarkup(<Hero />);
const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- `name` is a literal this test passes in; no visitor input reaches the pattern.
const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const links = [...markup.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].map(([, tag, inner]) => ({
  tag,
  href: attribute(tag, "href"),
  text: stripTags(inner),
  icon: /<use href="([^"]*)"/.exec(inner)?.[1],
}));

describe("the hero as the server renders it", () => {
  it("is the section #top, named by its heading", () => {
    expect(markup).toMatch(/^<section\b[^>]*\bid="top"[^>]*\baria-labelledby="hero-name"/);
    expect(markup).toMatch(/<h1\b[^>]*\bid="hero-name"/);
  });

  it("names the page 'Piloo', in the text and to a screen reader", () => {
    const heading = /<h1\b([^>]*)>(.*?)<\/h1>/s.exec(markup)!;
    expect(attribute(heading[1], "aria-label")).toBe("Piloo");
    expect(stripTags(heading[2])).toBe("Piloo");
  });

  it("lists the five greetings to a screen reader, whatever the bubble types, with the language of each that is not English", () => {
    const line = /<p class="sr-only">(.*?)<\/p>/.exec(markup)![1];
    expect(stripTags(line)).toBe("Hello in five languages: Hello, Halo, Hola, Bonjour, Ciao.");
    expect([...line.matchAll(/<span lang="([^"]*)">([^<]*)<\/span>/g)].map(([, lang, word]) => [lang, word])).toEqual([
      ["id", "Halo"],
      ["es", "Hola"],
      ["fr", "Bonjour"],
      ["it", "Ciao"],
    ]);
  });

  it("hides the bubble from a screen reader and starts it on the first greeting, with no prefix", () => {
    const bubble = /<div\b([^>]*\bdata-bubble\b[^>]*)>(.*?)<\/div><\/div>/s.exec(markup)!;
    expect(attribute(bubble[1], "aria-hidden")).toBe("true");
    expect(stripTags(bubble[2])).toBe("Hello!");
  });

  it("carries the tagline", () => {
    expect(markup).toContain("From idea to production, turning concepts into meaningful digital experiences.");
  });

  it("has an Explore button to Projects with the down arrow", () => {
    const explore = links.find(({ text }) => text === "Explore")!;
    expect(explore.href).toBe("#projects");
    expect(explore.icon).toBe("#i-down");
    expect(attribute(explore.tag, "class")).toContain("btn-red");
  });

  it("has a Start a project button to Contacts, outlined and with no icon", () => {
    const start = links.find(({ text }) => text === "Start a project")!;
    expect(start.href).toBe("#contacts");
    expect(start.icon).toBeUndefined();
    expect(attribute(start.tag, "class")).toContain("btn-line");
  });

  it("gives the Thinking Orb Cursor its words: Go on Explore, Write on Start a project", () => {
    expect(attribute(links.find(({ text }) => text === "Explore")!.tag, "data-cursor")).toBe("Go");
    expect(attribute(links.find(({ text }) => text === "Start a project")!.tag, "data-cursor")).toBe("Write");
  });

  it("leaves the right column for the cat, hidden from a screen reader", () => {
    expect(markup).toMatch(/<div\b[^>]*\bclass="cat-anchor"[^>]*\baria-hidden="true"|<div\b[^>]*\baria-hidden="true"[^>]*\bclass="cat-anchor"/);
  });
});

describe("the icon sprite", () => {
  it("defines the down arrow Explore uses", () => {
    expect(renderToStaticMarkup(<PixelIconSprite />)).toContain('id="i-down"');
  });
});

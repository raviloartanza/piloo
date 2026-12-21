import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Footer } from "./footer";

const markup = renderToStaticMarkup(<Footer year="2031" version="v9.8.7" />);
const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- `name` is a literal this test passes in; no visitor input reaches the pattern.
const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const columns = [...markup.matchAll(/<div\b[^>]*data-footer-column[^>]*>(.*?)<\/div>/gs)].map(([, inner]) => ({
  title: stripTags(/<h4\b[^>]*>(.*?)<\/h4>/s.exec(inner)![1]),
  links: [...inner.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].map(([, tag, text]) => ({ tag, text: stripTags(text) })),
}));

describe("the footer as the server renders it", () => {
  it("is a footer landmark", () => {
    expect(markup).toMatch(/^<footer\b/);
  });

  it("holds the logo at 40 px and the wordmark Piloo beside it", () => {
    expect(markup).toMatch(/<img\b[^>]*\bsrc="\/piloo_white\.svg"/);
    expect(markup).toMatch(/<img\b[^>]*\bwidth="40"/);
    expect(markup).toMatch(/<img\b[^>]*\bheight="40"/);
    expect(stripTags(/<span\b[^>]*class="foot-name"[^>]*>(.*?)<\/span>/s.exec(markup)![1]).trim()).toBe("Piloo");
  });

  it("holds the columns Sections and Contacts, in that order, in a navigation named Footer", () => {
    expect(markup).toMatch(/<nav\b[^>]*aria-label="Footer"/);
    expect(columns.map(({ title }) => title)).toEqual(["Sections", "Contacts"]);
  });

  it("links the Sections column to Projects and Contacts", () => {
    expect(columns[0].links.map(({ tag, text }) => [attribute(tag, "href"), text])).toEqual([
      ["#projects", "Projects"],
      ["#contacts", "Contacts"],
    ]);
  });

  it("lists Email, WhatsApp, and Instagram in the Contacts column, the last two opening in a new tab", () => {
    expect(columns[1].links.map(({ text }) => text)).toEqual(["Email", "WhatsApp", "Instagram"]);
    const [email, whatsapp, instagram] = columns[1].links.map(({ tag }) => tag);
    expect(attribute(email, "target")).toBeUndefined();
    for (const tag of [whatsapp, instagram]) {
      expect(attribute(tag, "target")).toBe("_blank");
      expect(attribute(tag, "rel")).toBe("noopener noreferrer");
    }
  });

  it("gives the Thinking Orb Cursor its words: Go on the section links, Email, Chat, and Follow on the contact links", () => {
    expect(columns[0].links.map(({ tag }) => attribute(tag, "data-cursor"))).toEqual(["Go", "Go"]);
    expect(columns[1].links.map(({ tag }) => attribute(tag, "data-cursor"))).toEqual(["Email", "Chat", "Follow"]);
  });

  it("marks each link's label for the hover scramble", () => {
    expect([...markup.matchAll(/<span data-scramble="true">/g)]).toHaveLength(5);
  });

  it("gives the column titles and the note the halo, as the Panel fill under them is translucent", () => {
    // Small Red and Ink mute text carries `.text-halo` (DESIGN.md, Accessibility); the Red light separators are cleared in the stylesheet.
    expect([...markup.matchAll(/<h4 class="text-halo">/g)]).toHaveLength(2);
    expect(markup).toMatch(/<p class="foot-note text-halo">/);
  });

  it("ends with the note: the year, the product's name, the version, and the rights, taken from what it is given", () => {
    const note = /<span\b[^>]*data-note-text[^>]*>(.*?)<\/span>/s.exec(markup)![1];
    expect(stripTags(note).replace(/\s+/g, " ")).toBe("© 2031 Piloo · v9.8.7 · All rights reserved.");
  });

  it("holds no whole address, no mailto link, and no WhatsApp link", () => {
    expect(markup).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.-]+/);
    expect(markup).not.toContain("mailto:");
    expect(markup).not.toContain("wa.me");
  });
});

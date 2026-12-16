import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Header } from "./header";

const markup = renderToStaticMarkup(<Header />);
const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");
const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const links = [...markup.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].map(([, tag, inner]) => ({
  tag,
  href: attribute(tag, "href"),
  text: stripTags(inner),
}));

describe("the header as the server renders it", () => {
  it("starts with a Skip to content link to the main content", () => {
    // Nothing but a preload hint comes before it, and it comes before the header.
    expect(markup.indexOf("<a ")).toBeLessThan(markup.indexOf("<header"));
    expect(links[0]).toMatchObject({ href: "#main", text: "Skip to content" });
  });

  it("holds the logo with the PILOO wordmark", () => {
    const brand = links.find(({ tag }) => attribute(tag, "aria-label") === "Piloo, back to top")!;
    expect(brand.text).toBe("Piloo");
    expect(markup).toMatch(/<img\b[^>]*\bsrc="\/piloo_white\.svg"/);
  });

  it("holds the navigation to the three sections, in order", () => {
    const nav = /<nav\b[^>]*aria-label="Sections"[^>]*>(.*?)<\/nav>/s.exec(markup)![1];
    const items = [...nav.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].map(([, tag, inner]) => [
      attribute(tag, "href"),
      stripTags(inner),
    ]);
    expect(items).toEqual([
      ["#projects", "01 Projects"],
      ["#skills", "02 Skills"],
      ["#contacts", "03 Contacts"],
    ]);
  });

  it("holds the highlight's block and the Black copy of the navigation after it, hidden from assistive technology", () => {
    const block = /<i\b([^>]*\bclass="nav-highlight"[^>]*)><\/i>/.exec(markup)!;
    expect(attribute(block[1], "aria-hidden")).toBe("true");
    expect(markup.indexOf("</nav>")).toBeLessThan(markup.indexOf(block[0]));

    const copy = /<div\b([^>]*\bclass="site-nav nav-ink"[^>]*)>(.*?)<\/div>/s.exec(markup)!;
    expect(markup.indexOf(block[0])).toBeLessThan(markup.indexOf(copy[0]));
    expect(attribute(copy[1], "aria-hidden")).toBe("true");
    expect(copy[1]).toMatch(/\binert\b/);
    // The same three items, with no link in them to reach or to name.
    expect([...copy[2].matchAll(/<span\b[^>]*\bdata-nav-ink-item\b[^>]*>(.*?)<\/span><\/span>/gs)].map(([, inner]) => stripTags(inner))).toEqual([
      "01Projects",
      "02Skills",
      "03Contacts",
    ]);
    expect(copy[2]).not.toMatch(/<a\b|href=|tabindex/);
    expect(markup).not.toContain("aria-current");
  });

  it("marks each navigation label and the FX label for Text Scramble, and leaves their text as it is", () => {
    const labels = [...markup.matchAll(/<span\b([^>]*\bdata-scramble\b[^>]*)>(.*?)<\/span>/gs)].map(([, , text]) => text);
    expect(labels).toEqual(["Projects", "Skills", "Contacts", "FX"]);
  });

  it("holds the clock, empty until the browser knows the visitor's time", () => {
    expect(markup).toMatch(/<time\b[^>]*><\/time>/);
  });

  it("holds the FX switch, named FX animations, on until the browser says otherwise", () => {
    const button = /<button\b([^>]*)>(.*?)<\/button>/s.exec(markup)!;
    expect(attribute(button[1], "role")).toBe("switch");
    expect(attribute(button[1], "aria-label")).toBe("FX animations");
    expect(attribute(button[1], "aria-checked")).toBe("true");
    expect(stripTags(button[2])).toBe("FX");
  });
});

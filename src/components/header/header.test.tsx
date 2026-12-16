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

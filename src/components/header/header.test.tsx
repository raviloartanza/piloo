import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Header } from "./header";

const markup = renderToStaticMarkup(<Header />);
const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- `name` is a literal this test passes in; no visitor input reaches the pattern.
const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const links = [...markup.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].map(([, tag, inner]) => ({
  tag,
  href: attribute(tag, "href"),
  text: stripTags(inner),
}));

describe("the island as the server renders it", () => {
  it("starts with a Skip to content link to the main content", () => {
    // Nothing but a preload hint comes before it, and it comes before the header.
    expect(markup.indexOf("<a ")).toBeLessThan(markup.indexOf("<header"));
    expect(links[0]).toMatchObject({ href: "#main", text: "Skip to content" });
  });

  it("is the header, and holds the three layers of its stepped shape", () => {
    expect(markup).toMatch(/<header\b[^>]*class="island"/);
    expect(markup).toContain('class="island-shadow"');
    expect(markup).toContain('class="island-border"');
    expect(markup).toContain('class="island-fill"');
  });

  it("holds the logo with the PILOO wordmark, in one link back to the top", () => {
    const brand = links.find(({ tag }) => attribute(tag, "aria-label") === "Piloo, back to top")!;
    expect(brand.href).toBe("#top");
    expect(brand.text).toBe("Piloo");
    expect(markup).toMatch(/<img\b[^>]*\bsrc="\/piloo_white\.svg"/);
    expect(markup).toMatch(/<img\b[^>]*\bwidth="16"/);
  });

  it("holds the navigation to the two sections, in order, and no Skills", () => {
    const nav = /<nav\b[^>]*aria-label="Sections"[^>]*>(.*?)<\/nav>/s.exec(markup)![1];
    const items = [...nav.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].map(([, tag, inner]) => [
      attribute(tag, "href"),
      stripTags(inner),
    ]);
    expect(items).toEqual([
      ["#projects", "01 Projects"],
      ["#contacts", "02 Contacts"],
    ]);
    expect(markup).not.toMatch(/skills/i);
  });

  it("holds the mini label at 00 Home, hidden from assistive technology", () => {
    const mini = /<p\b([^>]*data-mini[^>]*)>(.*?)<\/p>/s.exec(markup)!;
    expect(attribute(mini[1], "aria-hidden")).toBe("true");
    expect(stripTags(mini[2])).toBe("00Home");
    expect(mini[2].match(/data-digit/g)).toHaveLength(2);
  });

  it("gives the Thinking Orb Cursor its words: Go on the brand and the navigation, Press on the FX switch", () => {
    const brand = links.find(({ tag }) => attribute(tag, "aria-label") === "Piloo, back to top")!;
    expect(attribute(brand.tag, "data-cursor")).toBe("Go");
    const nav = /<nav\b[^>]*aria-label="Sections"[^>]*>(.*?)<\/nav>/s.exec(markup)![1];
    const words = [...nav.matchAll(/<a\b([^>]*)>/g)].map(([, tag]) => attribute(tag, "data-cursor"));
    expect(words).toEqual(["Go", "Go"]);
    expect(attribute(/<button\b([^>]*role="switch"[^>]*)>/.exec(markup)![1], "data-cursor")).toBe("Press");
  });

  it("holds the clock of Jakarta, with dashes until the browser says the time", () => {
    const clock = /<time\b([^>]*)>(.*?)<\/time>/s.exec(markup)!;
    expect(attribute(clock[1], "aria-label")).toBe("Time in Jakarta");
    expect(stripTags(clock[2])).toBe("--:-- WIB");
  });

  it("holds the FX switch, named FX animations, on until the browser says otherwise", () => {
    const button = /<button\b([^>]*role="switch"[^>]*)>(.*?)<\/button>/s.exec(markup)!;
    expect(attribute(button[1], "role")).toBe("switch");
    expect(attribute(button[1], "aria-label")).toBe("FX animations");
    expect(attribute(button[1], "aria-checked")).toBe("true");
    expect(attribute(button[1], "title")).toBe("Animations on/off");
    expect(stripTags(button[2])).toBe("FX");
  });

  it("holds a polite status line for the section changes, hidden from the eye", () => {
    const status = /<p\b([^>]*data-status[^>]*)>/.exec(markup)!;
    expect(attribute(status[1], "role")).toBe("status");
    expect(attribute(status[1], "aria-live")).toBe("polite");
    expect(attribute(status[1], "class")).toContain("sr-only");
  });

  it("holds the field's canvas inside the fill, hidden from assistive technology, under the contents", () => {
    const fill = /<div\b[^>]*class="island-fill"[^>]*>(.*)/s.exec(markup)![1];
    expect(fill.trimStart()).toMatch(/^<canvas\b[^>]*data-field/);
    const field = /<canvas\b([^>]*data-field[^>]*)>/.exec(markup)!;
    expect(attribute(field[1], "aria-hidden")).toBe("true");
    expect(attribute(field[1], "class")).toBe("island-field");
  });

  it("holds the droplet's canvas beside the island, hidden until the entrance plays and from assistive technology", () => {
    const drop = /<canvas\b([^>]*island-drop[^>]*)>/.exec(markup)!;
    expect(drop[1]).toMatch(/\bhidden\b/);
    expect(attribute(drop[1], "aria-hidden")).toBe("true");
    expect(markup.indexOf("island-drop")).toBeGreaterThan(markup.indexOf("</header>"));
  });

  it("holds the live line, empty and hidden from assistive technology (the status line says it), with the arrow beside the text", () => {
    const line = /<p\b([^>]*data-live-line[^>]*)>(.*?)<\/p>/s.exec(markup)!;
    expect(attribute(line[1], "aria-hidden")).toBe("true");
    expect(stripTags(line[2])).toBe("");
    expect(line[2]).toContain("data-live-text");
    expect(line[2]).toContain('class="live-arrow"');
  });

  it("holds the phone's one control that opens the mini island, named, collapsed, and before every other control of the island", () => {
    const open = /<button\b([^>]*data-open[^>]*)>/.exec(markup)!;
    expect(attribute(open[1], "type")).toBe("button");
    expect(attribute(open[1], "aria-label")).toBe("Open navigation");
    expect(attribute(open[1], "aria-expanded")).toBe("false");
    expect(attribute(open[1], "data-cursor")).toBe("Press");
    expect(markup.indexOf("data-open")).toBeLessThan(markup.indexOf("data-brand"));
  });

  it("holds the scroll-progress line, and the six controls the keyboard reaches in order", () => {
    expect(markup).toContain('class="island-progress"');
    const order = [...markup.matchAll(/<(a|button)\b([^>]*)>/g)].map(([, , tag]) => attribute(tag, "aria-label") ?? attribute(tag, "href"));
    expect(order).toEqual(["#main", "Open navigation", "Piloo, back to top", "#projects", "#contacts", "FX animations"]);
  });
});

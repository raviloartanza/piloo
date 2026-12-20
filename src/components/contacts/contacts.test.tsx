import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Contacts } from "./contacts";

const markup = renderToStaticMarkup(<Contacts />);
const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- `name` is a literal this test passes in; no visitor input reaches the pattern.
const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const rows = [...markup.matchAll(/<li\b[^>]*data-row[^>]*>(.*?)<\/li>/gs)].map(([, inner]) => {
  const anchor = /<a\b([^>]*)>(.*?)<\/a>/s.exec(inner)!;
  return {
    tag: anchor[1],
    label: stripTags(/<span class="contact-label">(.*?)<\/span>/s.exec(anchor[2])![1]),
    address: stripTags(/<span class="contact-address">(.*?)<\/span><span class="contact-arrow">/s.exec(anchor[2])![1]),
  };
});

describe("the Contacts section as the server renders it", () => {
  it("is the section with the id contacts", () => {
    expect(markup).toMatch(/<section\b[^>]*\bid="contacts"/);
  });

  it("states Open for new projects, in two lines", () => {
    const statement = /<h3\b[^>]*data-statement[^>]*>(.*?)<\/h3>/s.exec(markup)![1];
    expect(stripTags(statement)).toBe("Open for new projects");
    expect([...statement.matchAll(/data-line/g)]).toHaveLength(2);
  });

  it("holds the paragraph word for word", () => {
    const lead = /<p\b[^>]*data-lead[^>]*>(.*?)<\/p>/s.exec(markup)![1];
    expect(lead).toBe(
      "Websites, web apps and full-stack apps, from idea to production. Tell me what you need designed, built or run.",
    );
  });

  it("holds the large Start a project button", () => {
    const button = /<a\b([^>]*class="[^"]*\bbtn\b[^"]*"[^>]*)>(.*?)<\/a>/s.exec(markup)!;
    expect(stripTags(button[2])).toBe("Start a project");
    expect(attribute(button[1], "class")).toContain("btn-lg");
    expect(attribute(button[1], "class")).toContain("btn-red");
  });

  it("holds one row for each channel, Email, WhatsApp, and Instagram, in that order", () => {
    expect(rows.map(({ label }) => label)).toEqual(["Email", "WhatsApp", "Instagram"]);
    expect(rows.map(({ tag }) => attribute(tag, "data-channel"))).toEqual(["email", "whatsapp", "instagram"]);
  });

  it("gives the Thinking Orb Cursor its words: Write on the button, Email, Chat, and Follow on the rows", () => {
    const button = /<a\b([^>]*class="[^"]*\bbtn\b[^"]*"[^>]*)>/s.exec(markup)!;
    expect(attribute(button[1], "data-cursor")).toBe("Write");
    expect(rows.map(({ tag }) => attribute(tag, "data-cursor"))).toEqual(["Email", "Chat", "Follow"]);
  });

  it("shows each channel as readable text with no script: the email's at sign spelled out", () => {
    expect(rows.map(({ address }) => address)).toEqual(["ravilo.divanil at gmail.com", "+62 811 117 791", "@raviloartanza"]);
  });

  it("opens WhatsApp and Instagram in a new tab, safely, and the email in this one", () => {
    const [email, whatsapp, instagram] = rows.map(({ tag }) => tag);
    for (const tag of [whatsapp, instagram]) {
      expect(attribute(tag, "target")).toBe("_blank");
      expect(attribute(tag, "rel")).toBe("noopener noreferrer");
    }
    expect(attribute(email, "target")).toBeUndefined();
  });

  it("holds no whole address, no mailto link, and no WhatsApp link, because the script joins them", () => {
    expect(markup).not.toContain("@gmail");
    expect(markup).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.-]+/);
    expect(markup).not.toContain("mailto:");
    expect(markup).not.toContain("wa.me");
    expect(markup).not.toContain("62811117791");
    expect(markup).not.toContain("instagram.com");
    for (const { tag } of rows) expect(attribute(tag, "href")).toBeUndefined();
  });

  it("holds the dither canvas, hidden from assistive technology", () => {
    expect(markup).toMatch(/<canvas\b[^>]*data-dither[^>]*aria-hidden="true"/);
  });
});

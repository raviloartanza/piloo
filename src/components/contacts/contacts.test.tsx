import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "../button";
import { PixelIcon, PixelIconSprite } from "../pixel-icon";
import { Contacts } from "./contacts";

const markup = renderToStaticMarkup(<Contacts />);
const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");
const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const rows = [...markup.matchAll(/<li\b[^>]*><a\b([^>]*)>(.*?)<\/a><\/li>/gs)].map(([, tag, inner]) => ({
  tag,
  label: stripTags(/<span class="row-label">(.*?)<\/span>/s.exec(inner)![1]),
  address: stripTags(/<span class="row-address">(.*?)<\/span>/s.exec(inner)![1]),
}));

describe("the Contacts section as the server renders it", () => {
  it("holds the statement on two lines, then the line to the visitor", () => {
    const statement = /<h3\b[^>]*>(.*?)<\/h3>/s.exec(markup)![1];
    const lines = [...statement.matchAll(/<span\b[^>]*>(.*?)<\/span>/g)].map(([, text]) => text);
    expect(lines).toEqual(["Open for", "new projects."]);
    expect(stripTags(statement)).toBe("Open for new projects.");
    expect(stripTags(/<p\b[^>]*class="contact-lead"[^>]*>(.*?)<\/p>/s.exec(markup)![1])).toBe(
      "Have a product that needs designing, building or running? Tell me what you need.",
    );
  });

  it("holds one row for each channel, in order, each with the north-east icon", () => {
    expect(rows.map(({ label }) => label)).toEqual(["Email", "WhatsApp", "Instagram"]);
    expect(markup.match(/<use href="#pixel-icon-ne">/g)).toHaveLength(rows.length + 1);
  });

  it("shows each address as readable text, with the email's at sign spelled out", () => {
    expect(rows.map(({ address }) => address)).toEqual(["ravilo.divanil at gmail.com", "+62 811 117 791", "@raviloartanza"]);
  });

  it("holds no link in a row and no complete address or link anywhere, until the browser joins them", () => {
    for (const { tag } of rows) expect(attribute(tag, "href")).toBeUndefined();
    const needles = [["ravilo.divanil", "gmail.com"].join("@"), "mailto:", "wa.me", ["62", "811", "117", "791"].join("")];
    for (const needle of needles) expect(markup.includes(needle), needle).toBe(false);
  });

  it("leads the Start a project button to the readable addresses until the browser joins its link", () => {
    const button = /<a\b([^>]*class="btn [^"]*")[^>]*>(.*?)<\/a>/s.exec(markup)!;
    expect(stripTags(button[2])).toBe("Start a project");
    expect(attribute(button[1], "href")).toBe("#contact-channels");
    expect(markup).toMatch(/<ul id="contact-channels"/);
    expect(attribute(button[1], "class")).toContain("btn-large");
  });
});

describe("the shared button", () => {
  const render = (props: Partial<Parameters<typeof Button>[0]> = {}) =>
    renderToStaticMarkup(
      <Button href="#x" {...props}>
        Go
      </Button>,
    );

  it("is primary by default and outlined on request, and large for the Contacts call to action", () => {
    expect(render()).toContain('class="btn btn-primary"');
    expect(render({ variant: "outlined" })).toContain('class="btn btn-outlined"');
    expect(render({ large: true })).toContain('class="btn btn-primary btn-large"');
  });

  it("holds its label and its icon inside the part that the pull moves further than the body", () => {
    const html = render({ icon: "down" });
    expect(html).toMatch(/data-btn-in[^>]*><span[^>]*data-btn-label[^>]*>Go<\/span><svg[^>]*data-icon="down"/);
  });

  it("opens in a new tab with rel noopener noreferrer only when told to", () => {
    expect(render({ newTab: true })).toMatch(/target="_blank"[^>]*rel="noopener noreferrer"|rel="noopener noreferrer"[^>]*target="_blank"/);
    expect(render()).not.toMatch(/target=|rel=/);
  });

  it("holds the layers that stand in for its border and fill while a unit builds it, hidden from screen readers", () => {
    const html = render();
    expect(html).toMatch(/<i data-btn-fill="true" aria-hidden="true"/);
    expect(html).toMatch(/<i data-btn-frame="true" aria-hidden="true"/);
  });
});

describe("the Pixel Icons", () => {
  it("holds a sprite of the four icons the design uses, hidden from screen readers", () => {
    const sprite = renderToStaticMarkup(<PixelIconSprite />);
    expect(sprite).toContain('aria-hidden="true"');
    expect(sprite).toContain('focusable="false"');
    for (const name of ["down", "ne", "cross", "heart"]) expect(sprite).toContain(`id="pixel-icon-${name}"`);
    // Crisp edges: no anti-aliased line.
    expect(sprite.match(/shape-rendering="crispEdges"/g)).toHaveLength(4);
    expect(sprite).toContain('viewBox="0 0 7 6"');
  });

  it("uses an icon by reference, hidden from screen readers, with the symbol's own grid", () => {
    const icon = renderToStaticMarkup(<PixelIcon name="heart" />);
    expect(icon).toContain('aria-hidden="true"');
    expect(icon).toContain('viewBox="0 0 7 6"');
    expect(icon).toContain('<use href="#pixel-icon-heart">');
  });
});

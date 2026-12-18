import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Projects } from "./projects";

const markup = renderToStaticMarkup(<Projects />);
const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const slots = [...markup.matchAll(/<li\b([^>]*)>(.*?)<\/li>/gs)].map(([, tag, inner]) => ({ tag, inner }));

describe("Projects as the server renders it", () => {
  it("is a carousel region labelled Projects, holding ten slides named by their place", () => {
    const region = /<div\b[^>]*data-ring[^>]*>/.exec(markup)![0];
    expect(attribute(region, "role")).toBe("region");
    expect(attribute(region, "aria-roledescription")).toBe("carousel");
    expect(attribute(region, "aria-label")).toBe("Projects");

    expect(slots).toHaveLength(10);
    slots.forEach(({ tag }, i) => {
      expect(attribute(tag, "role")).toBe("group");
      expect(attribute(tag, "aria-roledescription")).toBe("slide");
      expect(attribute(tag, "aria-label")).toBe(`${i + 1} of 10`);
    });
  });

  it("makes slot 1 one link to Piloo, opened in a new tab without a link back", () => {
    const links = [...markup.matchAll(/<a\b([^>]*)>/g)].map(([, tag]) => tag);
    expect(links).toHaveLength(1);
    expect(attribute(links[0], "href")).toBe("https://piloo.site");
    expect(attribute(links[0], "target")).toBe("_blank");
    expect(attribute(links[0], "rel")).toBe("noopener noreferrer");
    expect(attribute(links[0], "aria-label")).toBe("Piloo, opens piloo.site in a new tab");
    expect(slots[0].inner).toContain("<a ");
    expect(slots[0].inner).toMatch(/card-no">01</);
    expect(slots[0].inner).toMatch(/card-title">Piloo</);
    expect(slots[0].inner).toMatch(/card-host">piloo\.site</);
  });

  it("shows the nine other slots as empty cards with a number to draw", () => {
    slots.slice(1).forEach(({ inner }, i) => {
      const number = String(i + 2).padStart(2, "0");
      expect(inner).not.toContain("<a ");
      expect(inner).toContain("card-empty");
      expect(inner).toContain("Empty slot");
      expect(inner).toMatch(/aria-hidden="true">--</);
      expect(inner).toMatch(new RegExp(`<canvas\\b[^>]*aria-hidden="true"[^>]*data-n="${number}"`));
    });
  });

  it("stands the slots as the plain row until the script takes over, the front one flat", () => {
    expect(slots[0].tag).toContain("--d:0");
    expect(slots[1].tag).toContain("--d:1");
    expect(slots[9].tag).toContain("--d:-1");
    // Far from the front, a slot is left out of the row.
    expect(attribute(slots[5].tag, "data-far")).toBe("");
    expect(slots[0].tag).not.toContain("data-far");
  });

  it("holds the counter and one tick for each slot, the first current", () => {
    expect(markup).toMatch(/data-counter[^>]*aria-live="polite"/);
    expect(markup).toMatch(/data-count-current="true">01</);
    expect(markup).toMatch(/data-count-total="true">10</);
    const ticks = /<div\b[^>]*data-ticks[^>]*>(.*?)<\/div>/s.exec(markup)!;
    expect(attribute(ticks[0], "aria-hidden")).toBe("true");
    expect([...ticks[1].matchAll(/<i\b([^>]*)>/g)]).toHaveLength(10);
    expect(attribute([...ticks[1].matchAll(/<i\b([^>]*)>/g)][0][1], "data-tick")).toBe("now");
  });

  it("has a scroller a keyboard can reach", () => {
    const stage = /<div\b[^>]*data-ring-stage[^>]*>/.exec(markup)![0];
    expect(attribute(stage, "tabindex")).toBe("0");
  });
});

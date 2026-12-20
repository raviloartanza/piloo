import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Projects } from "./projects";

const markup = renderToStaticMarkup(<Projects />);
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- `name` is a literal this test passes in; no visitor input reaches the pattern.
const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
// A recording's address carries a version made from its bytes, so a recording filmed again is fetched anew (`versionedPreview`).
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- `name` is a literal this test passes in; no visitor input reaches the pattern.
const VERSIONED = (name: string) => new RegExp(`^/projects/piloo/${name.replace(".", "\\.")}\\?v=[0-9a-f]{8}$`);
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

  it("names the live activity of the filled slot by the host of its address, with no name and no version, and of no other", () => {
    expect(attribute(slots[0].tag, "data-front-activity")).toBe("piloo.site");
    slots.slice(1).forEach(({ tag }) => expect(tag).not.toContain("data-front-activity"));
  });

  it("fills the card's body with the poster and a recording that has no source yet", () => {
    const body = /<span class="card-field card-preview">(.*?)<\/span><\/a>/s.exec(slots[0].inner)![1];
    // The poster is a picture: the tall one under 560 px, the wide one otherwise, fetched eagerly, and described by nothing.
    expect(body).toMatch(/<source\b[^>]*media="\(max-width: 560px\)"[^>]*srcSet="\/projects\/piloo\/preview-tall\.jpg\?v=[0-9a-f]{8}"/);
    const poster = /<img\b[^>]*>/.exec(body)![0];
    expect(attribute(poster, "src")).toMatch(VERSIONED("preview-wide.jpg"));
    expect(attribute(poster, "alt")).toBe("");
    expect(attribute(poster, "loading")).toBe("eager");
    // The recording is muted, looping, inline, hidden from assistive technology, and has no controls, no place in the tab order, and no source.
    const video = /<video\b[^>]*>/.exec(body)![0];
    expect(video).toMatch(/\bmuted(="")?[\s>]/);
    expect(video).toMatch(/\bloop(="")?[\s>]/);
    expect(video).toMatch(/\bplaysinline(="")?[\s>]/i);
    expect(attribute(video, "aria-hidden")).toBe("true");
    expect(attribute(video, "tabindex")).toBe("-1");
    expect(video).not.toMatch(/\bcontrols\b|\bsrc=|\bautoplay\b/i);
    expect(attribute(video, "data-wide")).toMatch(VERSIONED("preview-wide.webm"));
    expect(attribute(video, "data-tall")).toMatch(VERSIONED("preview-tall.webm"));
    expect(attribute(video, "data-wide-poster")).toMatch(VERSIONED("preview-wide.jpg"));
    expect(attribute(video, "data-tall-poster")).toMatch(VERSIONED("preview-tall.jpg"));
  });

  it("shows the nine other slots as empty cards with a number to draw", () => {
    slots.slice(1).forEach(({ inner }, i) => {
      const number = String(i + 2).padStart(2, "0");
      expect(inner).not.toContain("<a ");
      expect(inner).toContain("card-empty");
      expect(inner).toContain("Empty slot");
      expect(inner).toMatch(/aria-hidden="true">--</);
      // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- `number` is a two-digit string this loop builds; no visitor input reaches the pattern.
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

  it("gives the counter's Ink mute total the halo and its White current number none", () => {
    // Small Ink mute text straight on the background carries `.text-halo` (DESIGN.md, Accessibility); the White number needs none.
    const counter = /<p\b[^>]*data-counter[^>]*>(.*?)<\/p>/s.exec(markup)![1];
    expect(counter).toMatch(/^<b data-count-current="true">01<\/b><span class="text-halo"> \/ <span data-count-total="true">10<\/span><\/span>$/);
  });

  it("has a scroller a keyboard can reach", () => {
    const stage = /<div\b[^>]*data-ring-stage[^>]*>/.exec(markup)![0];
    expect(attribute(stage, "tabindex")).toBe("0");
  });

  it("gives the Thinking Orb Cursor its words: Drag over the row, Go on the front card, Press on the others, none on an empty front card", () => {
    const stage = /<div\b[^>]*data-ring-stage[^>]*>/.exec(markup)![0];
    expect(attribute(stage, "data-cursor")).toBe("Drag");
    const cards = slots.map(({ inner }) => /<(?:a|div)\b[^>]*\bclass="card [^"]*"[^>]*>/.exec(inner)![0]);
    expect(attribute(cards[0], "data-cursor")).toBe("Go");
    cards.slice(1).forEach((card) => expect(attribute(card, "data-cursor")).toBe("Press"));
  });
});

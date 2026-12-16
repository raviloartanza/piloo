import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Projects } from "./projects";
import { COUNT_DURATION, SLIDE_DISTANCE, SLIDE_DURATION, SLOT_STAGGER, TYPE_DURATION } from "./projects-motion";
import { SLOT_COUNT } from "./slots";

const markup = renderToStaticMarkup(<Projects />);
const slots = [...markup.matchAll(/<div\b[^>]*\bdata-card="true"[^>]*>(.*?)<canvas\b[^>]*><\/canvas>/gs)];
const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");

describe("the Projects section as the server renders it", () => {
  it("is the section anchored at #projects, with the carousel inside", () => {
    expect(markup).toMatch(/<section\b[^>]*\bid="projects"/);
    expect(markup).toMatch(/<div\b[^>]*role="region"[^>]*aria-roledescription="carousel"[^>]*aria-label="Projects"/);
  });

  it("holds ten slots, each empty, in order", () => {
    expect(SLOT_COUNT).toBe(10);
    expect(slots).toHaveLength(10);
    slots.forEach(([, inner], order) => {
      expect(stripTags(inner)).toBe(`${String(order + 1).padStart(2, "0")}Empty slot`);
    });
  });

  it("names each slot for a screen reader and reaches it with Tab", () => {
    const tags = [...markup.matchAll(/<div\b[^>]*\bdata-card="true"[^>]*>/g)].map(([tag]) => tag);
    expect(tags).toHaveLength(10);
    tags.forEach((tag, order) => {
      expect(tag).toContain('tabindex="0"');
      expect(tag).toContain('role="group"');
      expect(tag).toContain('aria-roledescription="slide"');
      expect(tag).toContain(`aria-label="Slot ${order + 1} of 10, empty"`);
    });
  });

  it("gives each slot a number to draw in ASCII, hidden from a screen reader", () => {
    const canvases = [...markup.matchAll(/<canvas\b([^>]*)><\/canvas>/g)].map(([, tag]) => tag);
    expect(canvases).toHaveLength(10);
    canvases.forEach((tag, order) => {
      expect(tag).toContain('aria-hidden="true"');
      expect(tag).toContain(`data-label="${String(order + 1).padStart(2, "0")}"`);
    });
  });

  it("starts the counter at 01 / 10 and the level bar on the first slot, the counter hidden from a screen reader", () => {
    const counter = /<p\b[^>]*class="counter"[^>]*>(.*?)<\/p>/s.exec(markup)!;
    expect(counter[0]).toContain('aria-hidden="true"');
    expect(stripTags(counter[1]).replace(/\s+/g, " ")).toBe("01 / 10");
    const ticks = [...markup.matchAll(/<i\b[^>]*\bdata-tick="true"[^>]*\bdata-state="(\w+)"/g)].map(([, state]) => state);
    expect(ticks).toEqual(["current", ...Array(9).fill("ahead")]);
    // The live region is empty at load: a screen reader says a slot only when the slot in front changes, and
    // no text in the body face is on the first screen to hold up its paint.
    expect(markup).toMatch(/<p\b[^>]*aria-live="polite"[^>]*data-announce="true"[^>]*><\/p>/);
  });
});

describe("the settings of the entrance, as DESIGN.md gives them", () => {
  it("slides the slots in 90 px over 0.9 s, 0.1 s apart", () => {
    expect([SLIDE_DISTANCE, SLIDE_DURATION, SLOT_STAGGER]).toEqual([90, 0.9, 0.1]);
  });

  it("types each number on over 0.9 s and counts the counter over 0.7 s", () => {
    expect([TYPE_DURATION, COUNT_DURATION]).toEqual([0.9, 0.7]);
  });
});

import { describe, expect, it } from "vitest";
import { orbStateFor } from "./orb-target";

/** The part of an element the orb reads: what it is, its attributes, and the nearest ancestor that matches a selector. */
function element(tag: string, attributes: Record<string, string> = {}, up: Record<string, unknown> = {}) {
  const self: Record<string, unknown> = {
    tagName: tag.toUpperCase(),
    dataset: Object.fromEntries(
      Object.entries(attributes)
        .filter(([name]) => name.startsWith("data-"))
        .map(([name, value]) => [name.slice(5), value]),
    ),
    hasAttribute: (name: string) => name in attributes,
    getAttribute: (name: string) => attributes[name] ?? null,
    closest: (selector: string) => {
      for (const [part, found] of Object.entries(up)) if (selector.includes(part)) return found;
      return null;
    },
  };
  return self as unknown as HTMLElement;
}

const link = (word?: string) => element("a", { href: "#x", ...(word ? { "data-cursor": word } : {}) });

describe("the orb's state for what is under the pointer", () => {
  it("is a ring with the element's own word over a clickable", () => {
    const target = element("span", {}, { "a[href]": link("Write") });
    expect(orbStateFor(target)).toEqual({ mode: "ring", label: "Write" });
  });

  it("says Go over a link with no word, and Press over any other control", () => {
    expect(orbStateFor(element("span", {}, { "a[href]": link() }))).toEqual({ mode: "ring", label: "Go" });
    expect(orbStateFor(element("span", {}, { "a[href]": element("button") }))).toEqual({ mode: "ring", label: "Press" });
  });

  it("takes a word from an element that is no link, as the Projects row does", () => {
    const row = element("div", { "data-cursor": "Drag" });
    expect(orbStateFor(element("div", {}, { "a[href]": row }))).toEqual({ mode: "ring", label: "Drag" });
  });

  it("skips a disabled control, and one marked aria-disabled", () => {
    for (const control of [element("button", { disabled: "" }), element("button", { "aria-disabled": "true" })]) {
      expect(orbStateFor(element("span", {}, { "a[href]": control })).mode).toBe("globe");
    }
  });

  it("shrinks to a few particles over text, and is a globe anywhere else", () => {
    expect(orbStateFor(element("span", {}, { "h1, h2": element("h2") }))).toEqual({ mode: "text", label: "" });
    expect(orbStateFor(element("div"))).toEqual({ mode: "globe", label: "" });
  });

  it("prefers the control to the text it sits in", () => {
    const target = element("span", {}, { "a[href]": link("Go"), "h1, h2": element("li") });
    expect(orbStateFor(target).mode).toBe("ring");
  });
});

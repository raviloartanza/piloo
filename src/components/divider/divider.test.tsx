import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Hero } from "../hero/hero";
import { Divider } from "./divider";
import { SectionDivider } from "./section-divider";

describe("the divider as the server renders it", () => {
  const markup = renderToStaticMarkup(<Divider />);

  it("is one canvas in a band that a screen reader skips", () => {
    expect(markup).toBe('<div class="ascii-divider" aria-hidden="true"><canvas></canvas></div>');
  });

  it("has nothing a keyboard can reach", () => {
    expect(markup).not.toMatch(/<(a|button|input|select|textarea)\b|tabindex/i);
  });

  it("is the same band between the sections, which plays its own entrance", () => {
    expect(renderToStaticMarkup(<SectionDivider />)).toBe(markup);
  });

  it("closes the hero, inside its section, as its last part", () => {
    const hero = renderToStaticMarkup(<Hero />);
    expect(hero).toMatch(/<\/div><div class="ascii-divider" aria-hidden="true"><canvas><\/canvas><\/div><\/section>$/);
  });
});

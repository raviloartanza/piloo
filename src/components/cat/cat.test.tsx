import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Cat } from "./cat";

describe("the cat's button as the server renders it", () => {
  it("gives the Thinking Orb Cursor its word: Press", () => {
    const button = /<button\b([^>]*)>/.exec(renderToStaticMarkup(<Cat />))![1];
    expect(button).toContain('data-cursor="Press"');
  });
});

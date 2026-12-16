import { expect, test } from "@playwright/test";

// DESIGN.md, Color: each token's name in CSS and its value as the document gives it.
const tokens: Record<string, string> = {
  black: "#120E0C",
  white: "#EBE7DF",
  panel: "oklch(0.225 0.008 55)",
  "panel-2": "oklch(0.27 0.009 55)",
  line: "oklch(0.4 0.01 60)",
  "line-dim": "oklch(0.3 0.008 60)",
  "ink-dim": "oklch(0.77 0.012 80)",
  "ink-mute": "oklch(0.66 0.012 75)",
  red: "oklch(0.68 0.2 27)",
  "red-text": "oklch(0.72 0.16 27)",
  "red-dim": "oklch(0.4 0.12 27)",
  orange: "oklch(0.79 0.14 62)",
  "button-dark": "oklch(0.2 0.01 50)",
  "dither-a": "oklch(0.275 0.035 40)",
  "dither-b": "oklch(0.315 0.05 40)",
};

test("makes every colour token of the design available under its name", async ({ page }) => {
  await page.goto("/");

  // The build may write a colour in another notation (hex, lab) than the document does, so
  // compare what the browser paints: the 8-bit sRGB of the token and of the document's value.
  const colours = await page.evaluate((expected) => {
    const probe = document.createElement("div");
    document.body.append(probe);
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const painted = (colour: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = colour;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data];
    };
    const token = (name: string) => {
      probe.style.backgroundColor = `var(--color-${name})`;
      return getComputedStyle(probe).backgroundColor;
    };
    return Object.entries(expected).map(([name, value]) => ({
      name,
      token: token(name),
      tokenPainted: painted(token(name)),
      valuePainted: painted(value),
    }));
  }, tokens);

  for (const { name, token, tokenPainted, valuePainted } of colours) {
    expect(token, name).not.toBe("rgba(0, 0, 0, 0)");
    tokenPainted.forEach((channel, at) => {
      expect(Math.abs(channel - valuePainted[at]), `${name} channel ${at}`).toBeLessThanOrEqual(1);
    });
  }
});

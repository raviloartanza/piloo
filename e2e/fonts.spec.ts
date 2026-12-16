import { expect, test } from "@playwright/test";

test("serves the four typefaces from its own origin as WOFF2, 250 KB or less together", async ({
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const requested: string[] = [];
  const received: Promise<{ url: string; type: string; bytes: number }>[] = [];
  page.on("request", (request) => requested.push(request.url()));
  page.on("response", (response) => {
    if (response.request().resourceType() !== "font") return;
    received.push(
      response.body().then((body) => ({
        url: response.url(),
        type: response.headers()["content-type"],
        bytes: body.length,
      })),
    );
  });

  await page.goto("/", { waitUntil: "networkidle" });
  // A page that uses no font fetches none, so load every face the site declares.
  const faces = await page.evaluate(async () => {
    const all = [...document.fonts];
    await Promise.all(all.map((face) => face.load()));
    return all.map(({ family, weight, status }) => ({ family, weight, status }));
  });
  await page.waitForLoadState("networkidle");
  const fonts = await Promise.all(received);

  // Pixelify Sans 400 and 700, Departure Mono 400, JetBrains Mono 400, 500, and 700, Antonio 700.
  expect(faces.every(({ status }) => status === "loaded")).toBe(true);
  const weights = faces.map(({ family, weight }) => `${family.replaceAll('"', "")} ${weight}`);
  expect(weights.sort()).toEqual([
    "antonio 700",
    "departure 400",
    "jetbrains 400",
    "jetbrains 500",
    "jetbrains 700",
    "pixelify 400",
    "pixelify 700",
  ]);

  expect(fonts).toHaveLength(7);
  for (const { url, type } of fonts) {
    expect(new URL(url).origin).toBe(origin);
    expect(url).toMatch(/\.woff2$/);
    expect(type).toBe("font/woff2");
  }
  expect(fonts.reduce((sum, { bytes }) => sum + bytes, 0)).toBeLessThanOrEqual(250 * 1024);

  // No request of the page, the fonts included, goes anywhere else.
  expect(requested.filter((url) => new URL(url).origin !== origin)).toEqual([]);
});

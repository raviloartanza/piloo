import type { Page } from "@playwright/test";
import { expect, islandAtRest, painted, storeFx, test, whenSettled } from "./support";
import { siteVersion } from "../scripts/site-version.ts";

const description =
  "Piloo designs, builds, ships, and keeps applications running: UI/UX designer, site reliability engineer, and post-sales engineer.";

function pngSize(bytes: Buffer): [number, number] {
  expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

/** What a tag points at, which a link in a preview names by its production address. */
async function linked(page: Page, selector: string, attribute: string, type: string) {
  const tag = await page.locator(selector).getAttribute(attribute);
  expect(tag, selector).toBeTruthy();
  const address = new URL(tag!, "https://piloo.site");
  expect(address.origin, selector).toBe("https://piloo.site");
  const response = await page.request.get(address.pathname + address.search);
  expect(response.status(), tag!).toBe(200);
  expect(response.headers()["content-type"], tag!).toBe(type);
  return response.body();
}

const image = async (page: Page, selector: string, attribute: string) =>
  pngSize(await linked(page, selector, attribute, "image/png"));

test("is a dark English page with the title and description of the site", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("Piloo | Portfolio");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
    "dark",
  );
  // Black of DESIGN.md: oklch(0.17 0.008 50).
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(await painted(page, background)).toBe("rgb(18, 14, 12)");
});

test("carries the favicon as an SVG on a rounded square of Black", async ({ page }) => {
  await page.goto("/");

  const svg = (
    await linked(page, 'link[rel="icon"][type="image/svg+xml"]', "href", "image/svg+xml")
  ).toString();
  const rect = /<rect\b[^>]*>/.exec(svg)![0];
  expect(svg).toMatch(/viewBox="0 0 64 64"/);
  expect(rect).toContain('fill="#120E0C"');
  // The corner radius is 20% of the width.
  expect(Number(/\brx="([^"]+)"/.exec(rect)![1])).toBeCloseTo(0.2 * 64, 10);
});

test("serves favicon.ico at the site root, with the favicon at 16, 32, and 48 px", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator('link[rel="icon"][type="image/x-icon"]')).toHaveAttribute(
    "href",
    /^\/favicon\.ico(\?|$)/,
  );

  const response = await request.get("/favicon.ico");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/x-icon");
  const ico = await response.body();
  expect([ico.readUInt16LE(0), ico.readUInt16LE(2)], "an icon file").toEqual([0, 1]);
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16]);
  expect(sizes).toEqual([16, 32, 48]);
});

test("carries the iOS icon and the link preview image", async ({ page }) => {
  await page.goto("/");

  expect(await image(page, 'link[rel="apple-touch-icon"]', "href")).toEqual([180, 180]);
  expect(await image(page, 'meta[property="og:image"]', "content")).toEqual([1200, 630]);
});

test("knows the version of the site", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator('meta[name="version"]')).toHaveAttribute("content", siteVersion());
  expect(siteVersion()).toMatch(/^v\d+\.\d+\.\d+$/);
});

// An empty page paints nothing, and Lighthouse then reports no First or Largest Contentful Paint
// at all, so `test:perf` could not pass. With FX off the logo of the island is painted from the
// first frame; with FX on the island arrives out of its droplet (the droplet's canvas and the
// loader are what paint first), and the logo is whole once it has.
test("paints the logo of the island on the dark page from the first frame with FX off", async ({ page }) => {
  await storeFx(page, "off");
  await page.goto("/");

  const logo = page.locator("header img");
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await logo.evaluate((img) => getComputedStyle(img.closest("header a")!).opacity)).toBe("1");
});

test("paints the logo of the island on the dark page once the island has arrived", async ({ page }) => {
  await page.goto("/");
  await whenSettled(page);
  await islandAtRest(page);

  const logo = page.locator("header img");
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await logo.evaluate((img) => getComputedStyle(img.closest("header a")!).opacity)).toBe("1");
});

import { expect, test, type Page } from "@playwright/test";
import { siteVersion } from "../scripts/site-version.ts";

const description =
  "Piloo designs, builds, ships, and keeps applications running: UI/UX designer, site reliability engineer, and post-sales engineer.";

function pngSize(bytes: Buffer): [number, number] {
  expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

/** The size of the PNG a tag points at, which a link in a preview names by its production address. */
async function image(page: Page, selector: string, attribute: string) {
  const tag = await page.locator(selector).getAttribute(attribute);
  expect(tag, selector).toBeTruthy();
  const address = new URL(tag!, "https://piloo.site");
  expect(address.origin, selector).toBe("https://piloo.site");
  const response = await page.request.get(address.pathname + address.search);
  expect(response.status(), tag!).toBe(200);
  expect(response.headers()["content-type"], tag!).toBe("image/png");
  return pngSize(await response.body());
}

test("is a dark English page with the title and description of the site", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("Piloo | Portfolio");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
    "dark",
  );
  // Black of DESIGN.md: #120E0C.
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
    "rgb(18, 14, 12)",
  );
});

test("carries the favicon, the iOS icon, and the link preview image", async ({ page }) => {
  await page.goto("/");

  expect(await image(page, 'link[rel="icon"]', "href")).toEqual([64, 64]);
  expect(await image(page, 'link[rel="apple-touch-icon"]', "href")).toEqual([180, 180]);
  expect(await image(page, 'meta[property="og:image"]', "content")).toEqual([1200, 630]);
});

test("knows the version of the site", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator('meta[name="version"]')).toHaveAttribute("content", siteVersion());
  expect(siteVersion()).toMatch(/^v\d+\.\d+\.\d+$/);
});

// An empty body paints nothing, and Lighthouse then reports no First or Largest Contentful Paint
// at all, so `test:perf` could not pass. The logo stands on the page until the sections arrive.
test("paints the logo, and nothing else, on the dark page", async ({ page }) => {
  await page.goto("/");

  const logo = page.getByRole("img", { name: "Piloo" });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator("main > *")).toHaveCount(1);
});

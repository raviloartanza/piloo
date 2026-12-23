import type { Route } from "@playwright/test";
import { entrances, expect, insertOtherOriginScript, openIsland, placeHeading, recordEntrances, scrollGently, test, titleOpacity, whenSettled } from "./support";

// A script another party inserted into the page, such as the web analytics beacon a CDN in front of
// the site adds to its HTML, is not the page's own, and its failure must change nothing: not when the
// Content Security Policy refuses its origin, and not when an ad blocker stops the beacon, which the
// policy lets load. The page keeps its start states, its clock, and its FX switch.

const BEACON = "https://static.cloudflareinsights.com/beacon.min.js";
/** An origin the policy's `script-src` does not name. */
const REFUSED = "https://other-origin.example/script.js";

/** Answers a script's address inside the test, so that no test reaches the network. */
const serve = (route: Route) => route.fulfill({ contentType: "text/javascript", body: "window.__inserted = true;" });

const failures = [
  // The address is answered, so only the policy can make this script fail.
  { name: "a script the policy refuses", src: REFUSED, answer: serve },
  { name: "a beacon an ad blocker stops", src: BEACON, answer: (route: Route) => route.abort("blockedbyclient") },
];

test("the policy lets the beacon load", async ({ page }) => {
  await page.route(BEACON, serve);
  const failed = await insertOtherOriginScript(page, BEACON);
  await page.goto("/");

  await expect.poll(() => page.evaluate(() => (window as unknown as { __inserted?: boolean }).__inserted)).toBe(true);
  expect(await failed()).toEqual([]);
});

for (const { name, src, answer } of failures) {
  test(`${name} changes nothing: the headings wait hidden and play, the clock and the FX switch show`, async ({ page }) => {
    await recordEntrances(page);
    await page.route(src, answer);
    const failed = await insertOtherOriginScript(page, src);
    await page.goto("/");
    await whenSettled(page);

    // The script was inserted and failed, so the failsafe had its chance to answer.
    expect(await failed()).toEqual([src]);

    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-motion", "on");
    await expect(html).toHaveAttribute("data-fx", "on");
    await expect(page.getByRole("switch", { name: "FX animations" })).toBeVisible();
    // The island's clock shows in the mini island, in every window.
    await expect(page.locator("header time")).toBeVisible();

    // Just below the 88% line: the heading waits at its start state, not in full.
    await placeHeading(page, "projects", "top", 0.95);
    await page.waitForTimeout(300);
    expect(await titleOpacity(page, "projects")).toBe("0");
    expect(await page.locator("#projects [data-badge]").evaluate((e) => getComputedStyle(e).opacity)).toBe("0");
    await placeHeading(page, "projects", "top", 0.9);
    await page.waitForTimeout(300);
    expect(await titleOpacity(page, "projects")).toBe("0");
    expect((await entrances(page)).projects ?? []).toEqual([]);

    // Across the line it plays, and the page still works as with no inserted script.
    await scrollGently(page, 0.1);
    await expect.poll(async () => (await entrances(page)).projects).toEqual(["run", "done"]);
    expect(await titleOpacity(page, "projects")).toBe("1");
    await expect(html).toHaveAttribute("data-motion", "on");
  });
}

test("the FX switch still turns the motion off and on with a blocked script from another origin in the page", async ({ page }) => {
  await page.route(REFUSED, serve);
  await insertOtherOriginScript(page, REFUSED);
  await page.goto("/");
  await whenSettled(page);
  await openIsland(page);
  const fxSwitch = page.getByRole("switch", { name: "FX animations" });
  await fxSwitch.click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  expect(await titleOpacity(page, "contacts")).toBe("1");
  await openIsland(page);
  await fxSwitch.click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  expect(await titleOpacity(page, "contacts")).toBe("0");
});

import { entrances, expect, insertOtherOriginScript, openIsland, placeHeading, recordEntrances, scrollGently, test, titleOpacity, whenSettled } from "./support";

// A script another party inserted into the page, such as the web analytics beacon a CDN in front of
// the site adds to its HTML, is not the page's own: the Content Security Policy blocks it, and the
// failure must change nothing. The page keeps its start states, its clock, and its FX switch.

const BEACON = "https://static.cloudflareinsights.com/beacon.min.js";

test("a blocked script from another origin changes nothing: the headings wait hidden and play, the clock and the FX switch show", async ({ page }, testInfo) => {
  await recordEntrances(page);
  const failed = await insertOtherOriginScript(page, BEACON);
  await page.goto("/");
  await whenSettled(page);

  // The script was inserted and refused, so the failsafe had its chance to answer.
  expect(await failed()).toEqual([BEACON]);

  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-motion", "on");
  await expect(html).toHaveAttribute("data-fx", "on");
  await expect(page.getByRole("switch", { name: "FX animations" })).toBeVisible();
  // The island's clock shows on the laptop, where the mini island carries it, and not below 900 px wide.
  const clock = page.locator("header time");
  if (testInfo.project.name === "laptop") await expect(clock).toBeVisible();
  else await expect(clock).toBeHidden();

  // Just below the 88% line: the heading waits at its start state, not in full.
  await placeHeading(page, "projects", "top", 0.95);
  await page.waitForTimeout(300);
  expect(await titleOpacity(page, "projects")).toBe("0");
  expect(await page.locator("#projects [data-badge]").evaluate((e) => getComputedStyle(e).opacity)).toBe("0");
  await placeHeading(page, "projects", "top", 0.9);
  await page.waitForTimeout(300);
  expect(await titleOpacity(page, "projects")).toBe("0");
  expect((await entrances(page)).projects ?? []).toEqual([]);

  // Across the line it plays, and the page still works as with no beacon.
  await scrollGently(page, 0.1);
  await expect.poll(async () => (await entrances(page)).projects).toEqual(["run", "done"]);
  expect(await titleOpacity(page, "projects")).toBe("1");
  await expect(html).toHaveAttribute("data-motion", "on");
});

test("the FX switch still turns the motion off and on with a blocked script from another origin in the page", async ({ page }) => {
  await insertOtherOriginScript(page, BEACON);
  await page.goto("/");
  await whenSettled(page);
  await openIsland(page);
  const fxSwitch = page.getByRole("switch", { name: "FX animations" });
  await fxSwitch.click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  expect(await titleOpacity(page, "contacts")).toBe("1");
  await fxSwitch.click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  expect(await titleOpacity(page, "contacts")).toBe("0");
});

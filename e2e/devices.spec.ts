import { expect, test } from "@playwright/test";

const devices: Record<string, { width: number; height: number; touch: boolean }> = {
  laptop: { width: 1440, height: 900, touch: false },
  tablet: { width: 820, height: 1180, touch: true },
  phone: { width: 390, height: 844, touch: true },
};

test("runs at the size and with the input of its device", async ({ page }, testInfo) => {
  const device = devices[testInfo.project.name];
  await page.goto("/");

  expect(await page.evaluate(() => [innerWidth, innerHeight])).toEqual([
    device.width,
    device.height,
  ]);
  expect(await page.evaluate(() => navigator.maxTouchPoints > 0)).toBe(device.touch);
  // The input a laptop has is the one hover effects wait for (`STACK.md`, Quality bar).
  expect(await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)).toBe(
    !device.touch,
  );
});

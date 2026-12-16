import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { deriveIcons } from "./derive-icons.ts";

const root = process.cwd();
const logo = readFileSync(join(root, "public/piloo_white.svg"), "utf8");

const BLACK = [0x12, 0x0e, 0x0c];
const WHITE = [0xeb, 0xe7, 0xdf];

async function pixel(png: Buffer, x: number, y: number): Promise<number[]> {
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const at = (y * info.width + x) * info.channels;
  return [data[at], data[at + 1], data[at + 2]];
}

describe("deriveIcons", () => {
  it("makes the favicon, the iOS icon, and the link preview image", async () => {
    const icons = await deriveIcons(logo);
    expect(Object.keys(icons).sort()).toEqual([
      "apple-icon.png",
      "icon.png",
      "opengraph-image.png",
    ]);
    const size = async (name: string) => {
      const { width, height } = await sharp(icons[name]).metadata();
      return [width, height];
    };
    expect(await size("icon.png")).toEqual([64, 64]);
    expect(await size("apple-icon.png")).toEqual([180, 180]);
    expect(await size("opengraph-image.png")).toEqual([1200, 630]);
  });

  it("gives the iOS icon no transparency", async () => {
    const icons = await deriveIcons(logo);
    const { hasAlpha } = await sharp(icons["apple-icon.png"]).metadata();
    expect(hasAlpha).toBe(false);
  });

  it("sets the white logo on Black", async () => {
    const icons = await deriveIcons(logo);
    // The iOS icon is 180 px with the logo in a 120 px square at 30 px: the logo's top-left
    // cell is Black and the cell to its right is White.
    expect(await pixel(icons["apple-icon.png"], 2, 2)).toEqual(BLACK);
    expect(await pixel(icons["apple-icon.png"], 75, 45)).toEqual(WHITE);
    // The link preview image is 1200 by 630 with the logo's square of 360 px centred, at 420 px
    // from the left and 135 px from the top; its cells are 90 px.
    expect(await pixel(icons["opengraph-image.png"], 2, 2)).toEqual(BLACK);
    expect(await pixel(icons["opengraph-image.png"], 420 + 135, 135 + 45)).toEqual(WHITE);
  });

  it("produces identical files when it runs again", async () => {
    const first = await deriveIcons(logo);
    const second = await deriveIcons(logo);
    for (const name of Object.keys(first)) {
      expect(second[name].equals(first[name])).toBe(true);
    }
  });

  it("matches the files committed in src/app", async () => {
    const icons = await deriveIcons(logo);
    for (const [name, bytes] of Object.entries(icons)) {
      expect(readFileSync(join(root, "src/app", name)).equals(bytes), name).toBe(true);
    }
  });
});

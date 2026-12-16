import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { deriveIcons } from "./derive-icons.ts";

const root = process.cwd();
const logo = readFileSync(join(root, "public/piloo_white.svg"), "utf8");

const BLACK = [0x12, 0x0e, 0x0c];
const WHITE = [0xeb, 0xe7, 0xdf];

/** The red, green, blue, and alpha of one pixel of an image. */
async function pixel(image: Buffer, x: number, y: number): Promise<number[]> {
  const { data, info } = await sharp(image)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (y * info.width + x) * 4;
  return [...data.subarray(at, at + 4)];
}

const opaque = (rgb: number[]) => [...rgb, 255];

/** The images of an ICO file: each one's size from its directory entry, and its PNG bytes. */
function readIco(ico: Buffer): { size: number; png: Buffer }[] {
  expect(ico.readUInt16LE(0), "reserved").toBe(0);
  expect(ico.readUInt16LE(2), "type: icon").toBe(1);
  return Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
    const entry = 6 + i * 16;
    const length = ico.readUInt32LE(entry + 8);
    const offset = ico.readUInt32LE(entry + 12);
    return { size: ico[entry] || 256, png: ico.subarray(offset, offset + length) };
  });
}

describe("deriveIcons", () => {
  it("makes the favicon as SVG and ICO, the iOS icon, and the link preview image", async () => {
    const icons = await deriveIcons(logo);
    expect(Object.keys(icons).sort()).toEqual([
      "apple-icon.png",
      "favicon.ico",
      "icon.svg",
      "opengraph-image.png",
    ]);
    const size = async (name: string) => {
      const { width, height } = await sharp(icons[name]).metadata();
      return [width, height];
    };
    expect(await size("apple-icon.png")).toEqual([180, 180]);
    expect(await size("opengraph-image.png")).toEqual([1200, 630]);
  });

  describe("the favicon as SVG", () => {
    it("is a rounded square of Black whose corner radius is 20% of its width", async () => {
      const svg = (await deriveIcons(logo))["icon.svg"].toString();
      const root = /<svg\b[^>]*>/.exec(svg)![0];
      const [, , width, height] = /viewBox="([^"]+)"/.exec(root)![1].split(" ").map(Number);
      expect(width).toBe(height);
      const rect = /<rect\b[^>]*>/.exec(svg)![0];
      expect(Number(/\bwidth="([^"]+)"/.exec(rect)![1])).toBe(width);
      expect(Number(/\brx="([^"]+)"/.exec(rect)![1])).toBeCloseTo(0.2 * width, 10);
      expect(rect).toContain('fill="#120E0C"');
    });

    it("scales with its box, since it declares a view box and no size", async () => {
      const svg = (await deriveIcons(logo))["icon.svg"].toString();
      expect(/<svg\b[^>]*>/.exec(svg)![0]).not.toMatch(/\s(width|height)=/);
    });

    it("leaves the corners clear and sets the white logo on Black", async () => {
      const png = await sharp((await deriveIcons(logo))["icon.svg"], { density: 72 * 3 })
        .png()
        .toBuffer();
      // Rendered at 192 px: the corner radius is 38.4 px and the logo is a 144 px square at 24 px.
      expect((await pixel(png, 0, 0))[3]).toBe(0);
      expect((await pixel(png, 191, 191))[3]).toBe(0);
      expect(await pixel(png, 96, 0)).toEqual(opaque(BLACK));
      expect(await pixel(png, 12, 96)).toEqual(opaque(BLACK));
      expect(await pixel(png, 24 + 36 + 18, 24 + 18)).toEqual(opaque(WHITE));
    });
  });

  describe("favicon.ico", () => {
    it("holds the favicon at 16, 32, and 48 px", async () => {
      const images = readIco((await deriveIcons(logo))["favicon.ico"]);
      expect(images.map((image) => image.size)).toEqual([16, 32, 48]);
      for (const { size, png } of images) {
        const { width, height, format } = await sharp(png).metadata();
        expect([format, width, height], `${size} px`).toEqual(["png", size, size]);
      }
    });

    it("rounds each size at 20% of its width and keeps its edges Black", async () => {
      const images = readIco((await deriveIcons(logo))["favicon.ico"]);
      for (const { size, png } of images) {
        const last = size - 1;
        for (const [x, y] of [
          [0, 0],
          [last, 0],
          [0, last],
          [last, last],
        ]) {
          // The arc clips a sliver of the corner pixel at 16 px (alpha 2 of 255).
          expect((await pixel(png, x, y))[3], `${size} px corner ${x},${y}`).toBeLessThanOrEqual(8);
        }
        expect(await pixel(png, size / 2, 0), `${size} px top edge`).toEqual(opaque(BLACK));
        expect(await pixel(png, 0, size / 2), `${size} px left edge`).toEqual(opaque(BLACK));
      }
      // At 48 px the radius is 9.6 px: the pixel at 1,1 lies wholly outside the arc and the
      // pixel at 4,4 wholly inside it.
      const [, , big] = images;
      expect((await pixel(big.png, 1, 1))[3]).toBe(0);
      expect((await pixel(big.png, 4, 4))[3]).toBe(255);
    });

    it("keeps the logo's cells on whole pixels, 3 px each at 16 px", async () => {
      const [small, medium, big] = readIco((await deriveIcons(logo))["favicon.ico"]);
      // The logo is 3/4 of the width, centred, on a grid of 4 cells: at 16 px it is 12 px at
      // 2 px from each edge, so its second column starts at x = 5 and its first row ends at y = 5.
      expect(await pixel(small.png, 4, 3)).toEqual(opaque(BLACK));
      expect(await pixel(small.png, 5, 3)).toEqual(opaque(WHITE));
      expect(await pixel(small.png, 6, 4)).toEqual(opaque(WHITE));
      expect(await pixel(small.png, 6, 5)).toEqual(opaque(BLACK));
      // At 32 px: 24 px at 4 px, cells of 6 px. At 48 px: 36 px at 6 px, cells of 9 px.
      expect(await pixel(medium.png, 4 + 6 + 3, 4 + 3)).toEqual(opaque(WHITE));
      expect(await pixel(medium.png, 4 + 3, 4 + 3)).toEqual(opaque(BLACK));
      expect(await pixel(big.png, 6 + 9 + 4, 6 + 4)).toEqual(opaque(WHITE));
      expect(await pixel(big.png, 6 + 4, 6 + 4)).toEqual(opaque(BLACK));
    });
  });

  describe("the iOS icon", () => {
    it("has no transparency", async () => {
      const { hasAlpha } = await sharp((await deriveIcons(logo))["apple-icon.png"]).metadata();
      expect(hasAlpha).toBe(false);
    });

    it("runs Black edge to edge with square corners", async () => {
      const icon = (await deriveIcons(logo))["apple-icon.png"];
      for (const [x, y] of [
        [0, 0],
        [179, 0],
        [0, 179],
        [179, 179],
      ]) {
        expect(await pixel(icon, x, y), `corner ${x},${y}`).toEqual(opaque(BLACK));
      }
    });

    it("sets the white logo on Black", async () => {
      const icon = (await deriveIcons(logo))["apple-icon.png"];
      // 180 px with the logo in a 120 px square at 30 px: the logo's top-left cell is Black and
      // the cell to its right is White.
      expect(await pixel(icon, 2, 2)).toEqual(opaque(BLACK));
      expect(await pixel(icon, 75, 45)).toEqual(opaque(WHITE));
    });
  });

  it("sets the white logo on Black in the link preview image", async () => {
    const image = (await deriveIcons(logo))["opengraph-image.png"];
    // The link preview image is 1200 by 630 with the logo's square of 360 px centred, at 420 px
    // from the left and 135 px from the top; its cells are 90 px.
    expect(await pixel(image, 2, 2)).toEqual(opaque(BLACK));
    expect(await pixel(image, 420 + 135, 135 + 45)).toEqual(opaque(WHITE));
  });

  it("produces identical files when it runs again", async () => {
    const first = await deriveIcons(logo);
    const second = await deriveIcons(logo);
    expect(Object.keys(second)).toEqual(Object.keys(first));
    for (const name of Object.keys(first)) {
      expect(second[name].equals(first[name]), name).toBe(true);
    }
  });

  it("matches the files committed in src/app", async () => {
    const icons = await deriveIcons(logo);
    for (const [name, bytes] of Object.entries(icons)) {
      expect(readFileSync(join(root, "src/app", name)).equals(bytes), name).toBe(true);
    }
  });
});

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

/** Black of `DESIGN.md` (Brand Identity, Logo): the background of every icon. */
const ICON_BACKGROUND = "#120E0C";

/**
 * The favicon (`STACK.md`, Project conventions, Icons) is drawn on a 64-unit square. Its
 * corner radius is 20% of the width. The logo is 3/4 of the width, centred, which is 12 px at
 * 16 px: the largest square whose four cells of 3 px land on whole pixels and whose corners
 * stay clear of the rounded corners (a square of 4 px cells would be cut by them). It also
 * lands on whole pixels at 32 px (6 px cells) and 48 px (9 px cells).
 */
const FAVICON = { width: 64, height: 64, logo: 48, radius: 0.2 * 64 };
/** The sizes `favicon.ico` holds, for the tools that ask for it at the site root. */
const FAVICON_SIZES = [16, 32, 48];

/**
 * The icons with square corners, each with the logo's square centred on Black. Every logo size
 * is a multiple of 4 and every margin a whole number of the logo's cells, so the cells land on
 * whole pixels.
 */
const SQUARE_ICONS = [
  { file: "apple-icon.png", width: 180, height: 180, logo: 120 },
  { file: "opengraph-image.png", width: 1200, height: 630, logo: 360 },
];

type Logo = { viewBox: string; content: string };
type Canvas = { width: number; height: number; logo: number; radius?: number };

/** The logo's markup and view box, to place inside another SVG. */
function parseLogo(svg: string): Logo {
  const root = /<svg\b[^>]*>/.exec(svg)?.[0];
  const viewBox = root && /\bviewBox="([^"]+)"/.exec(root)?.[1];
  if (!root || !viewBox) throw new Error("The logo is not an SVG with a viewBox");
  const content = svg.slice(svg.indexOf(root) + root.length, svg.lastIndexOf("</svg>"));
  return { viewBox, content };
}

/** An SVG of the logo's square centred on Black, the corners rounded by `radius`. It declares a
 * view box and no size, so it renders at the size of its box or of whatever shows it. */
function iconSvg(logo: Logo, { width, height, logo: size, radius = 0 }: Canvas): string {
  const x = (width - size) / 2;
  const y = (height - size) / 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">` +
    `<rect width="${width}" height="${height}" rx="${radius}" fill="${ICON_BACKGROUND}"/>` +
    `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${logo.viewBox}">${logo.content}</svg>` +
    `</svg>`
  );
}

/** An ICO file holding one PNG per size, which every browser since Vista reads. */
function toIco(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    header[entry] = size; // width, then height; a colour count and a reserved byte of 0 follow
    header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

/** Every icon as bytes, derived from the white logo's SVG. */
export async function deriveIcons(logoSvg: string): Promise<Record<string, Buffer>> {
  const logo = parseLogo(logoSvg);
  const favicon = Buffer.from(iconSvg(logo, FAVICON));
  const derived: Record<string, Buffer> = { "icon.svg": favicon };

  // Each size is the favicon's SVG drawn at that size, so the two forms never differ.
  const frames = await Promise.all(
    FAVICON_SIZES.map(async (size) => ({
      size,
      png: await sharp(favicon, { density: (72 * size) / FAVICON.width })
        .png({ compressionLevel: 9 })
        .toBuffer(),
    })),
  );
  derived["favicon.ico"] = toIco(frames);

  for (const { file, ...canvas } of SQUARE_ICONS) {
    derived[file] = await sharp(Buffer.from(iconSvg(logo, canvas)), { density: 72 })
      .removeAlpha()
      .png({ compressionLevel: 9 })
      .toBuffer();
  }
  return derived;
}

if (import.meta.main) {
  const root = process.cwd();
  const icons = await deriveIcons(readFileSync(join(root, "public/piloo_white.svg"), "utf8"));
  for (const [file, bytes] of Object.entries(icons)) {
    writeFileSync(join(root, "src/app", file), bytes);
  }
}

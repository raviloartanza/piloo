import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

/** Black of `DESIGN.md` (Brand Identity, Logo): the background of every icon. */
const ICON_BACKGROUND = "#120E0C";

type Icon = { file: string; width: number; height: number; logo: number };

/**
 * The icons of `STACK.md` (Project conventions) this site ships, each with the logo's
 * square centred on Black. Every logo size is a multiple of 4 and every margin a whole
 * number of the logo's cells, so the cells land on whole pixels.
 */
const ICONS: Icon[] = [
  { file: "icon.png", width: 64, height: 64, logo: 48 },
  { file: "apple-icon.png", width: 180, height: 180, logo: 120 },
  { file: "opengraph-image.png", width: 1200, height: 630, logo: 360 },
];

/** The logo's markup and view box, to place inside another SVG. */
function parseLogo(svg: string): { viewBox: string; content: string } {
  const root = /<svg\b[^>]*>/.exec(svg)?.[0];
  const viewBox = root && /\bviewBox="([^"]+)"/.exec(root)?.[1];
  if (!root || !viewBox) throw new Error("The logo is not an SVG with a viewBox");
  const content = svg.slice(svg.indexOf(root) + root.length, svg.lastIndexOf("</svg>"));
  return { viewBox, content };
}

/** Every icon as PNG bytes, derived from the white logo's SVG. */
export async function deriveIcons(logoSvg: string): Promise<Record<string, Buffer>> {
  const { viewBox, content } = parseLogo(logoSvg);
  const derived: Record<string, Buffer> = {};
  for (const { file, width, height, logo } of ICONS) {
    const x = (width - logo) / 2;
    const y = (height - logo) / 2;
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<rect width="${width}" height="${height}" fill="${ICON_BACKGROUND}"/>` +
      `<svg x="${x}" y="${y}" width="${logo}" height="${logo}" viewBox="${viewBox}">${content}</svg>` +
      `</svg>`;
    derived[file] = await sharp(Buffer.from(svg), { density: 72 })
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

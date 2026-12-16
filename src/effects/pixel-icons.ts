// Pixel Icons (TOOLKIT.md): the icons the design uses, each a list of rectangles [x, y, width,
// height] on a whole-number grid. The sprite in `components/pixel-icon.tsx` turns them into SVG
// paths, and the Pixel Transition canvas draws the same rectangles when it needs a dark copy of an
// icon, so the two never differ.

export const ICONS = {
  /** The Explore button. */
  down: {
    cols: 12,
    rows: 12,
    rects: [[5, 1, 2, 9], [3, 7, 2, 2], [7, 7, 2, 2]],
  },
  /** Start a project and every contact link. */
  ne: {
    cols: 12,
    rows: 12,
    rects: [[4, 2, 6, 2], [8, 4, 2, 4], [6, 5, 2, 2], [4, 7, 2, 2], [2, 9, 2, 2]],
  },
  /** The close buttons of the project panel and the skill dialog. */
  cross: {
    cols: 12,
    rows: 12,
    rects: [[1, 1, 2, 2], [3, 3, 2, 2], [5, 5, 2, 2], [7, 7, 2, 2], [9, 9, 2, 2], [9, 1, 2, 2], [7, 3, 2, 2], [3, 7, 2, 2], [1, 9, 2, 2]],
  },
  /** The cat's slow-blink bubble. */
  heart: {
    cols: 7,
    rows: 6,
    rects: [[1, 0, 2, 1], [4, 0, 2, 1], [0, 1, 7, 2], [1, 3, 5, 1], [2, 4, 3, 1], [3, 5, 1, 1]],
  },
} as const satisfies Record<string, { cols: number; rows: number; rects: readonly (readonly [number, number, number, number])[] }>;

export type PixelIconName = keyof typeof ICONS;

/** The rectangles as one SVG path, each one a closed box. */
export const iconPath = (rects: readonly (readonly [number, number, number, number])[]) =>
  rects.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}H${x}z`).join("");

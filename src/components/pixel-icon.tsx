// Pixel Icons (TOOLKIT.md): each icon is one symbol on a 12 × 12 grid, drawn only from whole-unit
// rectangles, in one hidden sprite at the top of the page; a use is a small `svg` sized in `em`, in
// the label's own colour. The sprite holds only the icons `DESIGN.md` uses.

const icons = {
  ne: "M4 2h6v2H4zM8 4h2v4H8zM6 5h2v2H6zM4 7h2v2H4zM2 9h2v2H2z",
  down: "M5 1h2v9H5zM3 7h2v2H3zM7 7h2v2H7z",
} as const;

export type IconName = keyof typeof icons;

/** The sprite: rendered once, near the top of the page. */
export function PixelIconSprite() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
      <defs>
        {(Object.entries(icons) as [IconName, string][]).map(([name, path]) => (
          <symbol key={name} id={`i-${name}`} viewBox="0 0 12 12">
            <path shapeRendering="crispEdges" fill="currentColor" d={path} />
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

/** One icon, 1.05 em wide, in the colour of the text beside it. */
export function PixelIcon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className="size-[1.05em] flex-none">
      <use href={`#i-${name}`} />
    </svg>
  );
}

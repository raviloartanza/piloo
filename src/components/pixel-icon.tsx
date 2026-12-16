import { ICONS, iconPath, type PixelIconName } from "@/effects/pixel-icons";

// Pixel Icons (TOOLKIT.md): one hidden sprite of SVG symbols at the top of the page, and a small
// `svg` for each use. Server components with no script.

/** The sprite: render it once, at the top of the page. */
export function PixelIconSprite() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="pixel-sprite">
      <defs>
        {Object.entries(ICONS).map(([name, { cols, rows, rects }]) => (
          <symbol key={name} id={`pixel-icon-${name}`} viewBox={`0 0 ${cols} ${rows}`}>
            <path shapeRendering="crispEdges" fill="currentColor" d={iconPath(rects)} />
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

/** One use of an icon: sized by `em`, so it follows the type size and the colour of its label. */
export function PixelIcon({ name }: { name: PixelIconName }) {
  const { cols, rows } = ICONS[name];
  return (
    <svg
      viewBox={`0 0 ${cols} ${rows}`}
      aria-hidden="true"
      focusable="false"
      data-icon={name}
      className="pixel-icon"
    >
      <use href={`#pixel-icon-${name}`} />
    </svg>
  );
}

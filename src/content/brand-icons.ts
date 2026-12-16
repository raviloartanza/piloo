import * as simpleIcons from "simple-icons";

// Simple Icons names each icon export `si` plus its slug with a capital first letter (`siNextdotjs`),
// so a skill names its logo by slug in the content file and the build finds it here. Only a server
// component and the content loader import this module: the browser receives the finished SVG.

export type BrandIcon = { title: string; slug: string; path: string };

/** The logo of a Simple Icons slug, or `undefined` when the package holds no such slug. */
export function brandIcon(slug: string): BrandIcon | undefined {
  if (!/^[a-z0-9]+$/.test(slug)) return undefined;
  const icons = simpleIcons as unknown as Record<string, BrandIcon | undefined>;
  return icons[`si${slug[0].toUpperCase()}${slug.slice(1)}`];
}

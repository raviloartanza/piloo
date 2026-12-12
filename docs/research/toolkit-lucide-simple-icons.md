# Research: Lucide and Simple Icons tool entries

Draft TOOLKIT.md tool entries, researched for Piloo during discovery (December 2026). They wait for a maintenance session, because the workspace tests pin the list of tools and the number of kinds. In that session, add both entries to TOOLKIT.md as written here (Lucide before Matter.js, Simple Icons before Three.js) and update tests/test_toolkit.py (test_the_tools_the_po_named_are_documented, test_tools_that_overlap_share_a_kind).

Lucide was named by the PO. Simple Icons was proposed by the Tech Lead and accepted by the PO, for official logos only.

### Lucide

- **Also called.** Lucide Icons, the community fork of Feather Icons, `lucide-react` (its React package), `lucide` (plain JavaScript).
- **Kind.** Icon set
- **What it is.** An open-source set of about 2,200 outline icons on a 24-pixel grid with a 2-pixel stroke, published as one React component per icon that renders inline SVG.
- **Makes.** Interface icons: navigation, actions, status, arrows, and small glyphs beside labels and inside buttons.
- **Avoid when.** A brand or technology logo is needed: Lucide accepts none and removed all of them in version 1, so Simple Icons does that job. It is actively maintained: version 1.91.0 came out on 12 December 2026, and releases come most weeks.
- **Licence.** ISC (Lucide Icons and Contributors), free; the icons derived from Feather, listed on its licence page, stay under MIT; nothing costs money.
- **Cost.** Only icons imported by name ship, each a small inline SVG; Next.js optimises `lucide-react` imports by default; the shared `Icon` base is marked `"use client"`, so it reaches the browser even when icons sit in server components.
- **In this stack.** The `lucide-react` package; each icon is imported by name from `lucide-react` or by path from `lucide-react/icons/<name>`, in server or client components; it draws with `currentColor` by default, so Tailwind text-colour classes colour it.
- **Direction.** Import icons statically by name and never through `DynamicIcon` (`lucide-react/dynamic`), which its docs say imports every icon at build time and flashes while loading; set `size` (default 24), `color` (default `currentColor`), and `strokeWidth` (default 2) by props or `className`; use `nonScalingStroke` to keep the stroke constant when resized, not the deprecated `absoluteStrokeWidth`; leave decorative icons with their default `aria-hidden="true"`; put the accessible name on an icon-only button, not on its icon; add `aria-*`, `role`, or `title` only to an icon that carries meaning alone, because any of them removes `aria-hidden`; `LucideProvider` works only inside client components.
- **Sources.** https://lucide.dev/ and https://github.com/lucide-icons/lucide and https://lucide.dev/license and https://lucide.dev/guide/react/getting-started and https://lucide.dev/guide/react/advanced/accessibility and https://lucide.dev/guide/react/advanced/dynamic-icon-component and https://lucide.dev/guide/react/basics/stroke-width and https://lucide.dev/guide/version-1 and https://github.com/lucide-icons/lucide/blob/main/BRAND_LOGOS_STATEMENT.md and https://registry.npmjs.org/lucide-react and https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports

### Simple Icons

- **Also called.** simple-icons (its npm package), simpleicons.org, the Simple Icons CDN.
- **Kind.** Brand icon set
- **What it is.** A collection of about 3,500 brand logos, each one SVG path on a 24-by-24 grid, with the brand's colour, the logo's source, and a link to the brand's guidelines when one exists.
- **Makes.** Official technology and company logos: skill cards, social and contact links, "built with" rows.
- **Avoid when.** An interface icon is needed, which is Lucide's job; or the brand is absent: LinkedIn, every Microsoft brand (Visual Studio Code, Azure, Playwright), AWS, Adobe, Slack, OpenAI, and Canva were removed at their request (checked December 2026), and such a logo comes from the brand's own press kit under its terms or is left out. Brands are removed on request, usually in its twice-yearly major release, so an upgrade can delete an import. It is actively maintained: version 16.40.0 came out on 6 December 2026.
- **Licence.** The project is CC0-1.0, free; its legal disclaimer says this does not make every icon CC0 (some carry MIT, Apache-2.0, CC-BY-SA, or custom licences in their `license` data), and that each brand's guidelines and trademark rights still apply.
- **Cost.** One path string per icon; the package declares `sideEffects: false`, so unused icons drop out, and a logo rendered in a server component sends only its SVG markup to the browser.
- **In this stack.** The `simple-icons` package exports one object per icon, named `si` plus the capitalised slug (`siNextdotjs`), holding `title`, `slug`, `hex`, `source`, `path`, `svg`, and optional `guidelines` and `license`; there is no official React package, so a server component renders an `svg` with `viewBox="0 0 24 24"` and `fill="currentColor"` around one `path` whose `d` is `path`.
- **Direction.** Import each icon by its named export; draw from `path` rather than injecting the `svg` string; colour with `currentColor`, and use `hex` only where the brand's guidelines allow it and contrast holds; name a standalone logo with `role="img"` and its `title`, and set `aria-hidden` when visible text already names it; pin the major version and read a major release's list of removed icons before upgrading; open each icon's `guidelines` link before use.
- **Sources.** https://simpleicons.org/ and https://github.com/simple-icons/simple-icons and https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md and https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md and https://github.com/simple-icons/simple-icons/issues/11236 and https://github.com/simple-icons/simple-icons/issues/11372 and https://registry.npmjs.org/simple-icons and https://cdn.jsdelivr.net/npm/simple-icons@16.40.0/data/simple-icons.json

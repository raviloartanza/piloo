import type { OrbMode } from "./orb-particles";

// What lies under the pointer decides the orb's state (Thinking Orb Cursor, DESIGN.md, Effects): a ring with a
// label over anything clickable, a few particles over text, the globe anywhere else.

/** What a click does: links, buttons, summaries, and anything that carries a word of its own in `data-cursor`. */
const CLICKABLE = "a[href], button, [role='button'], [data-cursor], summary";
/** Text a reader reads. */
const TEXT = "p, h1, h2, h3, h4, li, dd, dt, time";

export type OrbState = { mode: OrbMode; label: string };

const GLOBE: OrbState = { mode: "globe", label: "" };
const TEXTUAL: OrbState = { mode: "text", label: "" };

/**
 * The state for `target`, the element the pointer came over. A clickable one gives its own word
 * (`data-cursor`, see `cursor-labels.ts`); a link with none says Go, any other control Press.
 */
export function orbStateFor(target: Element): OrbState {
  const hit = target.closest<HTMLElement>(CLICKABLE);
  if (hit && !hit.hasAttribute("disabled") && hit.getAttribute("aria-disabled") !== "true") {
    return { mode: "ring", label: hit.dataset.cursor || (hit.tagName === "A" ? "Go" : "Press") };
  }
  return target.closest(TEXT) ? TEXTUAL : GLOBE;
}

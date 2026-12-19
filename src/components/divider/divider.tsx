import type { Ref } from "react";
import "./divider.css";

/**
 * An ASCII divider (DESIGN.md, Layout and Spacing): a band across the page that a canvas draws into
 * (`ascii-divider.ts`). It is decoration, so a screen reader skips it, and it takes no pointer events.
 * The hero holds one at its bottom; the one between Projects and Contacts is `SectionDivider`.
 */
export function Divider({ host }: { host?: Ref<HTMLDivElement> }) {
  return (
    <div ref={host} className="ascii-divider" aria-hidden="true">
      <canvas />
    </div>
  );
}

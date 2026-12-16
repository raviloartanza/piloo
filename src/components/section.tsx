import type { ReactNode } from "react";
import { SectionHeading } from "./section-heading";
import { sections, type SectionId } from "./sections";

/** One section of the page: its numbered heading, then its content. */
export function Section({ id, children }: { id: SectionId; children?: ReactNode }) {
  const { number, title } = sections.find((section) => section.id === id)!;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="section">
      <SectionHeading id={id} number={number} title={title} />
      {children}
    </section>
  );
}

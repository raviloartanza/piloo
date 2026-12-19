"use client";

import { useEffect, useRef } from "react";
import { Divider } from "./divider";
import { setupSectionDivider } from "./divider-unit";

/**
 * The divider between two sections, which prints itself when it comes into view and each time it
 * comes back (`divider-unit.ts`).
 */
export function SectionDivider() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => setupSectionDivider(host.current!), []);

  return <Divider host={host} />;
}

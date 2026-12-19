"use client";

import { useEffect } from "react";
import { onFinePointer } from "@/effects/fine-pointer";

/**
 * The Thinking Orb Cursor (`DESIGN.md`, Effects) on a mouse or trackpad: the pointer becomes a small
 * orb of particles. It renders nothing; the effect's module and its stylesheet are fetched only
 * under `(hover: hover) and (pointer: fine)`, so a touch screen gets none of it.
 */
export function OrbCursor() {
  useEffect(
    () =>
      onFinePointer(() => {
        let cancelled = false;
        let stop = () => {};
        void import("@/effects/thinking-orb-cursor")
          .then(({ setupThinkingOrbCursor }) => {
            if (!cancelled) stop = setupThinkingOrbCursor();
          })
          // A chunk that did not arrive: the page works with the system cursor.
          .catch((error) => console.error("The orb cursor did not start.", error));
        return () => {
          cancelled = true;
          stop();
        };
      }),
    [],
  );
  return null;
}

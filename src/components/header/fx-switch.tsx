"use client";

import { useSyncExternalStore } from "react";
import { getMotionState, serverMotionState, setFx, subscribeMotion } from "@/effects/motion-engine";

/**
 * The FX switch (GLOSSARY.md): turns the site's animations on and off, and the choice persists.
 * Under the reduced-motion preference it shows off and cannot be turned on here, because the
 * preference overrides it.
 */
export function FxSwitch() {
  const { fx, reduced } = useSyncExternalStore(subscribeMotion, getMotionState, () => serverMotionState);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={fx && !reduced}
      aria-disabled={reduced}
      aria-label="FX animations"
      title={reduced ? "Animations are off in your system settings." : undefined}
      className="fx-switch"
      onClick={() => {
        if (!reduced) setFx(!fx);
      }}
    >
      <span>FX</span>
      <span data-fx-track aria-hidden="true" className="fx-track">
        <i className="fx-knob" />
      </span>
    </button>
  );
}

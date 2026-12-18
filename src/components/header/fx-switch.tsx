"use client";

import { useSyncExternalStore } from "react";
import { raiseLiveActivity } from "@/effects/live-activity";
import { getMotionState, serverMotionState, setFx, subscribeMotion } from "@/effects/motion-engine";

/**
 * The FX switch (GLOSSARY.md): turns the site's animations on and off, and the choice persists, and
 * the island says which as a live activity. Under the reduced-motion preference it shows off and
 * cannot be turned on here, because the preference overrides it.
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
      title={reduced ? "Animations are off, set by your system. Cannot be turned on here." : "Animations on/off"}
      className="fx-switch"
      onClick={() => {
        if (reduced) return;
        setFx(!fx);
        raiseLiveActivity({ text: fx ? "FX off" : "FX on" });
      }}
    >
      <span data-scramble className="fx-label">
        FX
      </span>
      <span data-fx-track aria-hidden="true" className="fx-track">
        <i className="fx-knob" />
      </span>
    </button>
  );
}

// The policy of an entrance that replays (`DESIGN.md`, Motion, Replay): what the engine does with a
// unit each time it takes stock of it. It reads no page, so a unit test can hold every case.

/** Where a unit's `data-entrance` stands: absent while it waits, `run` while it plays, `done` after. */
export type UnitState = {
  /** Whether it has been shown at least once in this page load. */
  shown: boolean;
  state: "wait" | "run" | "done";
};

export type Place = {
  /** Any part of the unit is in the viewport. */
  inViewport: boolean;
  /** Its top has reached the line at 88% of the viewport, or the trigger says it has. */
  pastLine: boolean;
};

export type Step =
  /** Play the entrance. */
  | "play"
  /** Show the finished look at once. */
  | "final"
  /** Return to the hidden start state, ready to play when it comes into view. */
  | "reset"
  /** Leave it as it is. */
  | "keep";

export type Mode = {
  /** The setup has just run: at load, or again after the FX switch or the preference came back. */
  setup: boolean;
  /** The unit was reached in a jump or at speed. */
  jumped: boolean;
};

/**
 * The one rule behind every case: nothing ever vanishes in sight, and nothing waits hidden in sight.
 * A unit plays only from its hidden start state, and returns to it only once wholly out of view.
 */
export function stepFor(unit: UnitState, place: Place, mode: Mode): Step {
  // The FX switch or the preference came back: what is in view keeps its final state, and the rest
  // returns to its hidden start state.
  if (mode.setup && unit.shown) return place.inViewport ? "final" : "reset";
  if (!place.inViewport) return unit.state === "wait" ? "keep" : "reset";
  if (unit.state !== "wait" || !place.pastLine) return "keep";
  return mode.jumped ? "final" : "play";
}

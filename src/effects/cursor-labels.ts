// The words of the Thinking Orb Cursor's label (`DESIGN.md`, Effects, Thinking Orb Cursor). A control
// carries its word in `data-cursor`; the orb reads it when the pointer comes over the control. This
// file holds only the words and the rules that pick them, so the markup can name them without the
// orb's code, which loads only on a fine pointer (`docs/ARCHITECTURE.md`, Loading order).

export type CursorLabel = "Go" | "Press" | "Drag" | "Write" | "Email" | "Chat" | "Follow";

/** What a contact link says, by its channel (`DESIGN.md`: the email, WhatsApp, and Instagram links). */
export const CHANNEL_CURSOR = { email: "Email", whatsapp: "Chat", instagram: "Follow" } as const satisfies Record<
  string,
  CursorLabel
>;

/** A card closer to the front than this many slots is the front card. */
const FRONT = 0.5;

/**
 * The label of a project card `distance` slots from the front (`DESIGN.md`: Go at the front card, which
 * opens the project; Press on any other card, which only comes to the front when pressed). An empty
 * card at the front has nothing to press, so it has no label of its own, and the pointer over it
 * reads the ring's (Drag).
 */
export function cardCursor(distance: number, filled: boolean): CursorLabel | undefined {
  if (Math.abs(distance) < FRONT) return filled ? "Go" : undefined;
  return "Press";
}

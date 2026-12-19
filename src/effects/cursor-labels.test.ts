import { describe, expect, it } from "vitest";
import { cardCursor, CHANNEL_CURSOR } from "./cursor-labels";

describe("the words of the cursor label", () => {
  it("says Email, Chat, or Follow for each contact channel", () => {
    expect(CHANNEL_CURSOR).toEqual({ email: "Email", whatsapp: "Chat", instagram: "Follow" });
  });

  it("says Go on the front card when it holds a project, and nothing on an empty front card", () => {
    expect(cardCursor(0, true)).toBe("Go");
    expect(cardCursor(0, false)).toBeUndefined();
  });

  it("says Press on every other card, filled or empty, on either side", () => {
    for (const distance of [-4, -1, -0.5, 0.5, 1, 3]) {
      expect(cardCursor(distance, true), `${distance}, filled`).toBe("Press");
      expect(cardCursor(distance, false), `${distance}, empty`).toBe("Press");
    }
  });

  it("counts a card as the front one while the ring is less than half a slot from it", () => {
    expect(cardCursor(0.49, true)).toBe("Go");
    expect(cardCursor(-0.49, true)).toBe("Go");
    expect(cardCursor(0.5, true)).toBe("Press");
  });
});

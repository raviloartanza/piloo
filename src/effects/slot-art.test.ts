import { describe, expect, it } from "vitest";
import { createFrameLoop } from "@/background/frame-plan";
import {
  chooseDraws,
  drawable,
  FRONT_RATE,
  OTHER_RATE,
  planCards,
  startClock,
  takeDraws,
  tickClock,
  wants,
  type Card,
  type Drawn,
} from "./slot-art";

/** The frames of `seconds` at `fps` on which a card's digits are due. */
function dueIn(seconds: number, fps: number, front: boolean, clock = startClock(0, 1)) {
  const frames: number[] = [];
  for (let i = 0; i < Math.round(seconds * fps); i++) {
    if (tickClock(clock, 1 / fps, front)) frames.push(i);
  }
  return frames;
}

const ready: Card = { visible: true, held: false, dirty: false, cell: {} };
const card = (state: Partial<Card> = {}): Card => ({ ...ready, ...state });

describe("the living digits' clock", () => {
  it("redraws 16 times a second at the front and 12 elsewhere", () => {
    expect(FRONT_RATE).toBe(16);
    expect(OTHER_RATE).toBe(12);
    expect(dueIn(1, 120, true).length).toBeGreaterThanOrEqual(15);
    expect(dueIn(1, 120, true).length).toBeLessThanOrEqual(17);
    expect(dueIn(1, 120, false).length).toBeGreaterThanOrEqual(11);
    expect(dueIn(1, 120, false).length).toBeLessThanOrEqual(13);
    expect(dueIn(1, 60, false).length).toBe(12);
  });

  it("never redraws faster than the screen refreshes", () => {
    expect(dueIn(1, 10, true).length).toBeLessThanOrEqual(10);
  });

  it("starts the ten cards' clocks apart, so their draws never land in one frame", () => {
    const clocks = Array.from({ length: 10 }, (_, index) => startClock(index, 10));
    const perFrame: number[] = [];
    for (let i = 0; i < 60; i++) {
      perFrame.push(clocks.filter((clock) => tickClock(clock, 1 / 60, false)).length);
    }
    expect(Math.max(...perFrame)).toBeLessThanOrEqual(3);
    expect(perFrame.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(115);
  });
});

describe("what a card needs to be drawn", () => {
  it("is drawn only while it is on screen, not held back by the ring, and sized", () => {
    expect(drawable(card())).toBe(true);
    expect(drawable(card({ visible: false }))).toBe(false);
    expect(drawable(card({ held: true }))).toBe(false);
    expect(drawable(card({ cell: null }))).toBe(false);
  });

  it("draws nothing while the card is off screen, held back, or unsized, whether due or asked for", () => {
    for (const state of [{ visible: false }, { held: true }, { cell: null }]) {
      expect(wants(true, card(state))).toBe(false);
      expect(wants(false, card({ ...state, dirty: true }))).toBe(false);
    }
  });

  it("draws a card when its digits are due, or when it was asked for", () => {
    expect(wants(true, card())).toBe(true);
    expect(wants(false, card({ dirty: true }))).toBe(true);
    expect(wants(false, card())).toBe(false);
  });

  it("resumes within one period when the card comes back on screen, without a burst of draws", () => {
    const clock = startClock(0, 1);
    const hidden = card({ visible: false });
    for (let i = 0; i < 300; i++) expect(wants(tickClock(clock, 1 / 60, false), hidden)).toBe(false);
    const frames: number[] = [];
    for (let i = 0; i < 60; i++) if (wants(tickClock(clock, 1 / 60, false), ready)) frames.push(i);
    expect(frames[0]).toBeLessThan(6);
    expect(frames.length).toBe(12);
  });
});

describe("the draws of one frame", () => {
  const wanted = [true, false, true, true, true, false, true];

  it("takes every card that wants a draw while they are within the budget", () => {
    expect(takeDraws(wanted, 8, 0)).toEqual([0, 2, 3, 4, 6]);
    expect(takeDraws([false, false], 2, 0)).toEqual([]);
  });

  it("takes no more than the budget, so a frame never carries the draws of every card at once", () => {
    expect(takeDraws(wanted, 2, 0)).toEqual([0, 2]);
    expect(takeDraws(wanted, 1, 0)).toEqual([0]);
  });

  it("starts at the card after the last one drawn, wrapping round, so none waits for ever", () => {
    expect(takeDraws(wanted, 2, 3)).toEqual([3, 4]);
    expect(takeDraws(wanted, 2, 5)).toEqual([6, 0]);
  });

  it("writes into the array it is given, emptied first, and makes none of its own", () => {
    const taken = [9, 9, 9];
    expect(takeDraws(wanted, 2, 0, taken)).toBe(taken);
    expect(taken).toEqual([0, 2]);
    expect(takeDraws([false], 2, 0, taken)).toBe(taken);
    expect(taken).toEqual([]);
  });
});

describe("the loop's plan", () => {
  it("runs with motion on while any card can be drawn, and rests when none can", () => {
    expect(planCards([card({ visible: false }), card()], false)).toBe("run");
    expect(planCards([card({ visible: false }), card({ held: true }), card({ cell: null })], false)).toBe("rest");
    expect(planCards([], false)).toBe("rest");
  });

  it("keeps running with motion on while the cards on screen have nothing dirty, since the digits live", () => {
    expect(planCards([card({ dirty: false })], false)).toBe("run");
  });

  it("draws the still frame with motion off, then rests", () => {
    expect(planCards([card({ dirty: true })], true)).toBe("redraw");
    expect(planCards([card({ dirty: false })], true)).toBe("rest");
  });

  it("waits with motion off for a card that is dirty but cannot be drawn yet, and asks for no frame", () => {
    expect(planCards([card({ dirty: true, visible: false })], true)).toBe("rest");
    expect(planCards([card({ dirty: true, held: true })], true)).toBe("rest");
    expect(planCards([card({ dirty: true, cell: null })], true)).toBe("rest");
  });
});

/** A card with a clock, as the frame's choice reads it. */
const drawn = (index: number, count: number, state: Partial<Drawn> = {}): Drawn => ({
  ...ready,
  clock: startClock(index, count),
  front: false,
  ...state,
});

describe("the choice of one frame", () => {
  it("draws a card that was asked for in the next frame, whatever its clock says", () => {
    const cards = [drawn(0, 3, { dirty: true }), drawn(1, 3), drawn(2, 3)];
    const wanted = [false, false, false];
    const taken: number[] = [];
    const next = chooseDraws(cards, 0.001, true, 0, wanted, taken);
    expect(taken).toEqual([0]);
    expect(next).toBe(1);
  });

  it("moves no clock with motion off, and draws only the cards asked for", () => {
    const cards = [drawn(0, 2, { dirty: true }), drawn(1, 2)];
    const before = cards.map((c) => c.clock.acc);
    const taken: number[] = [];
    chooseDraws(cards, 1, false, 0, [false, false], taken);
    expect(taken).toEqual([0]);
    expect(cards.map((c) => c.clock.acc)).toEqual(before);
  });

  it("leaves a card wanted but not taken dirty, so it is drawn first in a later frame", () => {
    const cards = [0, 1, 2, 3].map((i) => drawn(i, 4, { dirty: true }));
    const wanted = [false, false, false, false];
    const taken: number[] = [];
    const cursor = chooseDraws(cards, 0.016, false, 0, wanted, taken);
    expect(taken).toEqual([0, 1]);
    // The loop clears what it drew; the two it left are still dirty.
    taken.forEach((i) => void (cards[i].dirty = false));
    expect(cards.map((c) => c.dirty)).toEqual([false, false, true, true]);
    chooseDraws(cards, 0.016, false, cursor, wanted, taken);
    expect(taken).toEqual([2, 3]);
  });

  it("keeps the arrays it is given and makes no other, frame after frame", () => {
    const cards = Array.from({ length: 10 }, (_, i) => drawn(i, 10, { front: i === 0 }));
    const wanted = cards.map(() => false);
    const taken: number[] = [];
    const arrays = { wanted, taken };
    let cursor = 0;
    for (let i = 0; i < 600; i++) {
      cursor = chooseDraws(cards, 1 / 60, true, cursor, wanted, taken);
      expect(taken.length).toBeLessThanOrEqual(2);
      taken.forEach((n) => void (cards[n].dirty = false));
    }
    expect(arrays.wanted).toBe(wanted);
    expect(arrays.taken).toBe(taken);
    expect(wanted).toHaveLength(10);
  });

  it("draws the front card 16 times a second and the others 12, over a second of frames", () => {
    const cards = [drawn(0, 3, { front: true }), drawn(1, 3), drawn(2, 3)];
    const wanted = [false, false, false];
    const taken: number[] = [];
    const drawsOf = [0, 0, 0];
    let cursor = 0;
    for (let i = 0; i < 120; i++) {
      cursor = chooseDraws(cards, 1 / 120, true, cursor, wanted, taken);
      taken.forEach((n) => {
        drawsOf[n]++;
        cards[n].dirty = false;
      });
    }
    expect(drawsOf[0]).toBeGreaterThanOrEqual(15);
    expect(drawsOf[0]).toBeLessThanOrEqual(17);
    expect(drawsOf[1]).toBeGreaterThanOrEqual(11);
    expect(drawsOf[1]).toBeLessThanOrEqual(13);
  });
});

describe("the loop's requests for frames", () => {
  /** The loop of the cards on a host that counts how often it is asked, and a screen that calls it by hand. */
  function page(cards: Drawn[], still: boolean) {
    let asked: ((time: number) => void) | null = null;
    let starts = 0;
    const wanted = cards.map(() => false);
    const taken: number[] = [];
    let cursor = 0;
    const draws: number[] = [];
    const loop = createFrameLoop(
      {
        start: (frame) => {
          starts++;
          asked = frame;
        },
        stop: () => void (asked = null),
      },
      () => 0,
      () => planCards(cards, still),
      (dt, run) => {
        cursor = chooseDraws(cards, dt, run, cursor, wanted, taken);
        taken.forEach((i) => {
          cards[i].dirty = false;
          draws.push(i);
        });
      },
    );
    return {
      loop,
      draws,
      get asking() {
        return asked !== null;
      },
      get starts() {
        return starts;
      },
      frames(count: number, from = 0) {
        for (let i = 1; i <= count; i++) asked?.(from + i * 16);
      },
    };
  }

  it("with motion off asks for frames until each visible card has its still frame, then for none", () => {
    const cards = [drawn(0, 3, { dirty: true }), drawn(1, 3, { dirty: true }), drawn(2, 3, { visible: false, dirty: true })];
    const screen = page(cards, true);
    screen.loop.wake();
    expect(screen.asking).toBe(true);
    screen.frames(1);
    expect(screen.draws).toEqual([0, 1]);
    screen.frames(1, 16);
    expect(screen.asking).toBe(false);
    screen.frames(5, 32);
    expect(screen.draws).toEqual([0, 1]);
  });

  it("with motion off draws a card again once it comes back on screen and is asked for, and rests again", () => {
    const cards = [drawn(0, 1, { dirty: true, visible: false })];
    const screen = page(cards, true);
    expect(planCards(cards, true)).toBe("rest");
    cards[0].visible = true;
    screen.loop.wake();
    screen.frames(2);
    expect(screen.draws).toEqual([0]);
    expect(screen.asking).toBe(false);
    cards[0].dirty = true;
    screen.loop.wake();
    screen.frames(2);
    expect(screen.draws).toEqual([0, 0]);
    expect(screen.asking).toBe(false);
    expect(screen.starts).toBe(2);
  });

  it("with motion on keeps drawing while a card is on screen, and stops once none is", () => {
    const cards = [drawn(0, 2, { front: true }), drawn(1, 2)];
    const screen = page(cards, false);
    screen.loop.wake();
    screen.frames(30);
    expect(screen.asking).toBe(true);
    expect(screen.draws.length).toBeGreaterThan(5);
    cards.forEach((c) => void (c.visible = false));
    const before = screen.draws.length;
    screen.frames(1, 30 * 16);
    screen.frames(5, 31 * 16);
    expect(screen.asking).toBe(false);
    expect(screen.draws.length).toBe(before);
  });
});

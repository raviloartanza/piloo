import { gsap } from "gsap";
import { describe, expect, it } from "vitest";
import {
  BLOCK_EACH,
  BLOCK_FADE,
  CARD_EACH,
  CARD_LEAD,
  DECK_RISE,
  LAND,
  MAX_SPREAD,
  TURN_MAX,
  TURN_MIN,
  dealDelays,
  dealGroup,
  deckOffsets,
  turnFor,
} from "./stagger-reveal";

type Plain = Record<string, number>;
const plain = () => ({ opacity: 1, x: 0, y: 0, rotation: 0, scaleX: 1 }) as Plain;
const asElements = (items: Plain[]) => items as unknown as Element[];

/** A group of `cards`, each with `blocks[i]` blocks to light, as plain objects a timeline can tween. */
function build(blocks: number[]) {
  const cards = blocks.map(plain);
  const fills = blocks.map((count) => Array.from({ length: count }, plain));
  const offsets = cards.map((_, at) => ({ x: 120 - at * 30, y: -80 }));
  const rule = plain();
  const title = plain();
  const count = plain();
  const timeline = gsap.timeline({ paused: true });
  dealGroup(
    timeline,
    {
      rule: rule as unknown as Element,
      head: asElements([title, count]),
      cards: asElements(cards),
      fills: fills.map(asElements),
      offsets,
    },
    0,
  );
  return { timeline, cards, fills, rule, title, count, offsets };
}

const tweensOf = (timeline: gsap.core.Timeline, target: object) =>
  timeline.getChildren(true, true, false).filter((child) => child.targets().includes(target));

describe("the settings of Stagger Reveal in DESIGN.md (Effects)", () => {
  it("deals the cards 60 ms apart, spread over at most 0.5 s, landing in 0.75 s", () => {
    expect(CARD_EACH).toBe(0.06);
    expect(MAX_SPREAD).toBe(0.5);
    expect(LAND).toBe(0.75);
  });

  it("starts the cards 36 px above the top centre of the grid and lights the blocks 90 ms apart", () => {
    expect(DECK_RISE).toBe(36);
    expect(BLOCK_EACH).toBe(0.09);
    expect(BLOCK_FADE).toBeCloseTo(0.3, 5);
  });

  it("turns each card 3 to 8 degrees, one way and then the other, never a spin", () => {
    expect([TURN_MIN, TURN_MAX]).toEqual([3, 8]);
    const turns = Array.from({ length: 21 }, (_, at) => turnFor(at));
    turns.forEach((turn) => {
      expect(Math.abs(turn)).toBeGreaterThanOrEqual(3);
      expect(Math.abs(turn)).toBeLessThanOrEqual(8);
    });
    turns.slice(1).forEach((turn, at) => expect(Math.sign(turn)).toBe(-Math.sign(turns[at])));
    expect(new Set(turns.map(Math.abs)).size).toBeGreaterThan(2);
  });
});

describe("the delays between the cards of a skill group", () => {
  it("are 60 ms apart for a group of seven", () => {
    const delays = dealDelays(7);
    delays.slice(1).forEach((delay, at) => expect(delay - delays[at]).toBeCloseTo(0.06, 5));
    expect(delays[0]).toBe(0);
  });

  it("are spread over at most 0.5 s however many cards there are", () => {
    for (const count of [1, 2, 7, 9, 21, 40]) {
      const delays = dealDelays(count);
      expect(delays).toHaveLength(count);
      expect(Math.max(...delays)).toBeLessThanOrEqual(0.5 + 1e-9);
    }
    expect(dealDelays(1)).toEqual([0]);
  });
});

describe("the deck the cards leave", () => {
  it("is 36 px above the top centre of the grid, and each card's offset is measured to its own centre", () => {
    const grid = { left: 100, top: 300, width: 400, height: 200 };
    const cards = [
      { left: 100, top: 300, width: 100, height: 100 },
      { left: 300, top: 400, width: 100, height: 100 },
    ];
    // The deck is at (300, 264); the first card's centre is (150, 350), the second's (350, 450).
    expect(deckOffsets(grid, cards)).toEqual([
      { x: 150, y: -86 },
      { x: -50, y: -186 },
    ]);
  });
});

describe("the deal of one skill group", () => {
  it("draws the group's rule and shows its label before its cards start", () => {
    const { timeline, rule, title, cards } = build([3, 2]);
    const ruleStart = tweensOf(timeline, rule)[0].startTime();
    const titleStart = tweensOf(timeline, title)[0].startTime();
    const firstCard = Math.min(...cards.flatMap((card) => tweensOf(timeline, card).map((tween) => tween.startTime())));
    expect(ruleStart).toBe(0);
    expect(titleStart).toBeGreaterThan(0);
    expect(titleStart).toBeLessThan(firstCard);
    expect(firstCard).toBeCloseTo(CARD_LEAD, 5);
  });

  it("lands each card in 0.75 s on power3.out, 60 ms after the one before", () => {
    const { timeline, cards } = build([1, 1, 1, 1]);
    const lands = cards.map((card) => tweensOf(timeline, card)[0]);
    lands.forEach((tween, at) => {
      expect(tween.duration()).toBeCloseTo(0.75, 5);
      expect(tween.startTime()).toBeCloseTo(CARD_LEAD + at * 0.06, 5);
      expect((tween as gsap.core.Tween).vars.ease).toBe("power3.out");
    });
  });

  it("moves the cards only by transform and opacity, from the deck to their own place", () => {
    const { timeline, cards, offsets } = build([2, 2, 2]);
    timeline.seek(CARD_LEAD);
    cards.forEach((card, at) => {
      expect(card.opacity).toBe(0);
      expect(card.x).toBeCloseTo(offsets[at].x, 5);
      expect(card.y).toBeCloseTo(offsets[at].y, 5);
      expect(Math.abs(card.rotation)).toBeGreaterThanOrEqual(3);
      expect(Math.abs(card.rotation)).toBeLessThanOrEqual(8);
    });
    timeline.progress(1);
    cards.forEach((card) => expect(card).toMatchObject({ opacity: 1, x: 0, y: 0, rotation: 0 }));
  });

  it("lights the blocks of a card one after another, 90 ms apart, once the card is about to land", () => {
    const { timeline, cards, fills } = build([3, 2]);
    cards.forEach((card, at) => {
      const landing = tweensOf(timeline, card)[0];
      const starts = fills[at].map((fill) => tweensOf(timeline, fill)[0].startTime());
      expect(starts[0]).toBeCloseTo(landing.startTime() + LAND * 0.85, 5);
      starts.slice(1).forEach((start, step) => expect(start - starts[step]).toBeCloseTo(0.09, 5));
      fills[at].forEach((fill) => expect(tweensOf(timeline, fill)[0].duration()).toBeCloseTo(0.3, 5));
    });
    // A block fades in whole and never scales.
    timeline.seek(0);
    fills.flat().forEach((fill) => expect(fill.opacity).toBe(0));
    timeline.progress(1);
    fills.flat().forEach((fill) => expect(fill).toMatchObject({ opacity: 1, scaleX: 1 }));
  });

  it("lands the cards of the largest group, seven, within about 1.5 s of its start", () => {
    const { timeline, cards } = build(Array(7).fill(3));
    const ends = cards.map((card) => tweensOf(timeline, card)[0]).map((tween) => tween.startTime() + tween.duration());
    expect(Math.max(...ends)).toBeLessThanOrEqual(1.5);
  });
});

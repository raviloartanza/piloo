import { drawRule, dropIn, ENTRANCE_EASE } from "./entrance-choreography";
import { createUnit, gsap, onView, registerSetup, type Unit } from "./motion-engine";

// Stagger Reveal (TOOLKIT.md) on the Skills grid: the legend drops in, then each skill group is dealt
// on its own, its rule drawn and its label shown first, then its cards, which leave one deck above
// the grid's top centre and land in their slots, and as each lands its level blocks light one by one.

/** Seconds, pixels, and degrees, as in `DESIGN.md` (Effects): cards 60 ms apart, spread at most 0.5 s, landing in 0.75 s. */
export const CARD_EACH = 0.06;
export const MAX_SPREAD = 0.5;
export const LAND = 0.75;
/** The deck is this far above the top centre of the grid. */
export const DECK_RISE = 36;
/** Each card is turned 3 to 8 degrees, one way and then the other, and straightens as it lands. */
export const TURN_MIN = 3;
export const TURN_MAX = 8;
/** Level blocks light 90 ms apart, each with a short fade, from 85% into the card's landing. */
export const BLOCK_EACH = 0.09;
export const BLOCK_FADE = 0.3;
const BLOCK_AT = 0.85;
/** Seconds into a group's deal: its label is shown at 0.08 and its cards start at 0.3, after its rule has begun. */
const HEAD_AT = 0.08;
export const CARD_LEAD = 0.3;
/** Groups that come into view together follow one another, this far apart (not set by `DESIGN.md`). */
const GROUP_GAP = 0.3;
const LEGEND_AT = 0;

/** The start of each card's flight, in seconds after the first card's. */
export function dealDelays(count: number) {
  const step = count > 1 ? Math.min(CARD_EACH, MAX_SPREAD / (count - 1)) : 0;
  return Array.from({ length: count }, (_, at) => at * step);
}

/** The turn of the card at `index`, in degrees: 3 to 8, its sign alternating from card to card. */
export function turnFor(index: number) {
  return (index % 2 ? 1 : -1) * (TURN_MIN + ((index * 5) % (TURN_MAX - TURN_MIN + 1)));
}

type Rect = { left: number; top: number; width: number; height: number };

/** Where each card starts, as an offset from its own slot to the deck above the grid's top centre. */
export function deckOffsets(grid: Rect, cards: Rect[]) {
  const deckX = grid.left + grid.width / 2;
  const deckY = grid.top - DECK_RISE;
  return cards.map((card) => ({
    x: deckX - (card.left + card.width / 2),
    y: deckY - (card.top + card.height / 2),
  }));
}

export type Deal = {
  /** The group's rule, drawn from its left end. */
  rule: Element;
  /** The group's label and its count. */
  head: Element[];
  cards: Element[];
  /** For each card, the fills of the level blocks that light, in order. */
  fills: Element[][];
  /** For each card, where it starts, from `deckOffsets`. */
  offsets: { x: number; y: number }[];
};

/** Adds the deal of one skill group to `timeline`, starting at `at`. Only transform and opacity move. */
export function dealGroup(timeline: gsap.core.Timeline, deal: Deal, at: number) {
  drawRule(timeline, deal.rule, at);
  dropIn(timeline, deal.head, at + HEAD_AT);
  const delays = dealDelays(deal.cards.length);
  deal.cards.forEach((card, place) => {
    const start = at + CARD_LEAD + delays[place];
    const { x, y } = deal.offsets[place];
    timeline.fromTo(
      card,
      { x, y, rotation: turnFor(place), opacity: 0 },
      { x: 0, y: 0, rotation: 0, opacity: 1, duration: LAND, ease: ENTRANCE_EASE },
      start,
    );
    deal.fills[place].forEach((fill, block) => {
      timeline.fromTo(
        fill,
        { opacity: 0 },
        { opacity: 1, duration: BLOCK_FADE, ease: "power2.out" },
        start + LAND * BLOCK_AT + block * BLOCK_EACH,
      );
    });
  });
}

/**
 * Sets up the entrance of the Skills grid in `host`: the legend (`[data-skill-legend]`) and each
 * skill group (`[data-skill-group]`) are units of their own, each playing every time it comes into
 * view (`DESIGN.md`, Motion, Replay). Returns the cleanup.
 */
export function setupStaggerReveal(host: HTMLElement) {
  const legend = host.querySelector<HTMLElement>("[data-skill-legend]")!;
  const legendItems = [...legend.children];
  const groups = [...host.querySelectorAll<HTMLElement>("[data-skill-group]")].map((element) => {
    const q = <T extends Element>(selector: string) => element.querySelector<T>(selector)!;
    const cards = [...element.querySelectorAll<HTMLElement>("[data-skill-card]")];
    const fills = cards.map((card) => [...card.querySelectorAll<HTMLElement>("[data-skill-fill]")]);
    const rule = q("[data-skill-rule]");
    const head = [q("[data-skill-title]"), q("[data-skill-count]")];
    return { element, name: element.dataset.skillGroup!, grid: q("[data-skill-cards]"), cards, fills, rule, head };
  });

  return registerSetup(({ anim, ctx }) => {
    const running = new Map<Element, gsap.core.Timeline>();
    const stop = (element: Element, parts: Element[]) => {
      // A deal cut short must not finish later: it would show a group that has been put away.
      running.get(element)?.kill();
      running.delete(element);
      gsap.killTweensOf(parts);
      gsap.set(parts, { clearProps: "all" });
    };

    const legendUnit = createUnit("skills-legend", legend, () => stop(legend, legendItems));
    const playLegend = () =>
      ctx.add(() => {
        legendUnit.begin();
        gsap.set(legendItems, { willChange: "transform, opacity" });
        const timeline = gsap.timeline({ onComplete: legendUnit.final });
        running.set(legend, timeline);
        dropIn(timeline, legendItems, LEGEND_AT);
      });

    const views = groups.map(({ element, name, grid, cards, fills, rule, head }) => {
      const parts = [rule, ...head, ...cards, ...fills.flat()];
      const unit = createUnit(`skills-${name}`, element, () => stop(element, parts));
      const play = (place: number) =>
        ctx.add(() => {
          unit.begin();
          const offsets = deckOffsets(
            grid.getBoundingClientRect(),
            cards.map((card) => card.getBoundingClientRect()),
          );
          gsap.set(cards, { willChange: "transform, opacity" });
          const timeline = gsap.timeline({ delay: place * GROUP_GAP, onComplete: unit.final });
          running.set(element, timeline);
          dealGroup(timeline, { rule, head, cards, fills, offsets }, 0);
        });
      return { unit, play };
    });

    const units: Unit[] = [legendUnit, ...views.map(({ unit }) => unit)];
    const dispose = () => units.forEach((unit) => unit.dispose());

    if (!anim) {
      units.forEach((unit) => unit.final());
      return dispose;
    }
    // Focus that arrived before this code did: its unit is shown whole, as a focusin would show it.
    units.find((unit) => unit.host.contains(document.activeElement))?.final();
    const stopWatching = onView(ctx, [{ unit: legendUnit, play: playLegend }, ...views]);
    return () => {
      stopWatching();
      dispose();
    };
  });
}

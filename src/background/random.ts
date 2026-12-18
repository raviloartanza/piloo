/** A seeded generator (mulberry32) that can skip ahead in one step: its state moves by a fixed amount a draw. */
export type Random = {
  (): number;
  /** Moves on as if `count` numbers had been drawn. */
  skip(count: number): void;
};

export function rng(seed: number): Random {
  let state = seed >>> 0;
  const random = (() => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }) as Random;
  random.skip = (count) => {
    state = (state + Math.imul(count, 0x6d2b79f5)) >>> 0;
  };
  return random;
}

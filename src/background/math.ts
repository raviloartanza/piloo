export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Moves `from` toward `to` at a rate of `k` a second, the same at any frame rate. */
export const damp = (from: number, to: number, k: number, dt: number) => from + (to - from) * (1 - Math.exp(-k * dt));

/** 0 below `a`, 1 above `b`, and a smooth step between. */
export const smooth = (a: number, b: number, value: number) => {
  const t = clamp((value - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

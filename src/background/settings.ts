// The settings of the background row of DESIGN.md (Effects): Interactive Shader Background +
// 1-Bit Dithering + ASCII Effect + Interactive Particle Field + Parallax + Shooting Star. Lengths
// are CSS pixels, times seconds.

/** Far layer: noise dithered on cells of this size, at this opacity. */
export const FAR_CELL = 2;
export const FAR_OPACITY = 0.15;
/** Under the pointer's trail (this radius) the dither turns into ASCII on cells of this size. */
export const TRAIL_RADIUS = 56;
export const TRAIL_CELL = [8, 14] as const;
export const TRAIL_OPACITY = 0.3;
/** Middle layer: ASCII field on cells of this size, this ramp, this opacity; the share of cells in Red. */
export const MID_CELL = [9, 16] as const;
export const RAMP = " .:-=+*#%@";
export const MID_OPACITY = 0.11;
export const MID_RED_SHARE = 0.06;
/** Near layer: this many particles, each drawn this many px across (by its seed), pushed by the pointer within this radius. */
export const PARTICLES = 660;
export const PARTICLE_SIZE = [1.4, 3] as const;
export const PUSH_RADIUS = 112;
/** Every layer shifts with scroll and pointer; the near layer moves this share of the scroll. */
export const NEAR_SCROLL = 0.3;
/** Shooting stars: at most this many in flight, born from a floating particle, this many seconds apart. */
export const COMET_MAX = 3;
export const COMET_GAP = [1, 3] as const;
/** They head to the lower left, this many degrees below horizontal, for this many seconds. */
export const COMET_ANGLE = [11, 21] as const;
export const COMET_DURATION = [3.7, 4.6] as const;
/** Their tails are this long (px). */
export const COMET_TAIL = [170, 260] as const;
/** A comet is drawn in whole cells of this size. */
export const COMET_CELL = 3;

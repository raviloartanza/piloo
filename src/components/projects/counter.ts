/** A number written to two digits, as the section badges and the counter write it. */
export const pad = (value: number) => String(value).padStart(2, "0");

/**
 * The counter `01 / 10` while it counts up: both numbers rise together from 00, and land on the
 * slot in front (`index`, from 0) and on the total. `progress` runs from 0 to 1.
 */
export function countedText(progress: number, index: number, total: number) {
  return { current: pad(Math.round(progress * (index + 1))), total: pad(Math.round(progress * total)) };
}

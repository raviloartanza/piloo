const pad = (value: number) => String(value).padStart(2, "0");

/**
 * The text of the clock: hours and minutes, then the GMT offset of the visitor, such as
 * `14:05 · GMT+7`. `offsetMinutes` is the offset east of GMT, which is the opposite sign of
 * `Date.getTimezoneOffset()`.
 */
export function formatClock({
  hours,
  minutes,
  offsetMinutes,
}: {
  hours: number;
  minutes: number;
  offsetMinutes: number;
}) {
  const sign = offsetMinutes < 0 ? "-" : "+";
  const offset = Math.abs(offsetMinutes);
  const offsetMinutesPart = offset % 60 ? `:${pad(offset % 60)}` : "";
  return `${pad(hours)}:${pad(minutes)} · GMT${sign}${Math.floor(offset / 60)}${offsetMinutesPart}`;
}

/** The clock text for the visitor's own time zone. */
export const localClockText = (now = new Date()) =>
  formatClock({
    hours: now.getHours(),
    minutes: now.getMinutes(),
    offsetMinutes: -now.getTimezoneOffset(),
  });

const pad = (value: number) => String(value).padStart(2, "0");

// The PO's own time, whatever the visitor's zone: Jakarta is UTC+7 all year, with no daylight saving.
const jakarta = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** The hours and minutes of `now` in Jakarta, as two digits each. */
export function jakartaTime(now = new Date()) {
  const parts = jakarta.formatToParts(now);
  const read = (type: string) => Number(parts.find((part) => part.type === type)!.value);
  return { hours: pad(read("hour") % 24), minutes: pad(read("minute")) };
}

/** The value of the `time` element: `HH:MM`. */
export const clockValue = ({ hours, minutes }: ReturnType<typeof jakartaTime>) => `${hours}:${minutes}`;

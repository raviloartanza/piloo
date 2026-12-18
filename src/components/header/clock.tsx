"use client";

import { useEffect, useRef } from "react";
import { clockValue, jakartaTime } from "./clock-format";

/**
 * The PO's own time, in Jakarta (`HH:MM WIB`), whatever the visitor's zone, with a blinking colon.
 * The server renders it with dashes, because the page is static and the time is the browser's to
 * say, and the browser fills it in on each minute. The colon blinks in CSS, and only with motion on.
 */
export function Clock() {
  const element = useRef<HTMLTimeElement>(null);

  useEffect(() => {
    const clock = element.current!;
    const hours = clock.querySelector("[data-hours]")!;
    const minutes = clock.querySelector("[data-minutes]")!;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = new Date();
      const time = jakartaTime(now);
      hours.textContent = time.hours;
      minutes.textContent = time.minutes;
      clock.dateTime = clockValue(time);
      timer = setTimeout(tick, 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 20);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  return (
    <time ref={element} data-clock aria-label="Time in Jakarta" className="clock">
      <span data-hours>--</span>
      <span aria-hidden="true" className="clock-colon">
        :
      </span>
      <span data-minutes>--</span> WIB
    </time>
  );
}

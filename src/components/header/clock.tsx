"use client";

import { useEffect, useRef } from "react";
import { localClockText } from "./clock-format";

/**
 * The visitor's local time and GMT offset. The server cannot know either, so it renders the element
 * empty (its width is reserved by the stylesheet) and the browser fills it in, again on every
 * minute. The element's text is written here and, during the header's entrance, by the digit roll,
 * which sets `data-rolling` so the two never write at once.
 */
export function Clock() {
  const element = useRef<HTMLTimeElement>(null);

  useEffect(() => {
    const clock = element.current!;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = new Date();
      if (!clock.hasAttribute("data-rolling")) clock.textContent = localClockText(now);
      clock.dateTime = localClockText(now).slice(0, 5);
      timer = setTimeout(tick, 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 20);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  return <time ref={element} data-clock className="clock" />;
}

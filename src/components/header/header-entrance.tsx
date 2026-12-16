"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { drawRule, dropIn, fadeIn, rollDigits } from "@/effects/entrance-choreography";
import { createUnit, gsap, registerSetup } from "@/effects/motion-engine";
import { localClockText } from "./clock-format";

/** Seconds into the entrance: the rule starts first, the items just after, the clock's roll at 0.1. */
const ITEMS_AT = 0.04;
const CLOCK_AT = 0.1;

/**
 * The `<header>` element, which plays the header's entrance when the page opens (`DESIGN.md`,
 * Entrance Choreography): the rule draws, the navigation items drop, the clock rolls its digits.
 * The launch sequence re-times it later.
 */
export function HeaderEntrance({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const head = header.current!;
    const rule = head.querySelector("[data-rule]")!;
    const items = [...head.querySelectorAll("[data-nav-item]")];
    // The Black copy of the items, which the block shows, drops in with them, item for item.
    const inks = [...head.querySelectorAll("[data-nav-ink-item]")];
    const clock = head.querySelector<HTMLElement>("[data-clock]")!;
    const parts = [rule, ...items, ...inks, clock];

    return registerSetup(({ anim, ctx }) => {
      const unit = createUnit("header", head, () => {
        gsap.killTweensOf(parts);
        gsap.set(parts, { clearProps: "all" });
        clock.removeAttribute("data-rolling");
        clock.textContent = localClockText();
      });

      if (unit.shown || !anim) {
        unit.final();
      } else {
        ctx.add(() => {
          unit.begin();
          gsap.set(parts, { willChange: "transform, opacity" });
          clock.setAttribute("data-rolling", "");
          const timeline = gsap.timeline({ onComplete: unit.final });
          drawRule(timeline, rule, 0);
          dropIn(timeline, items, ITEMS_AT);
          dropIn(timeline, inks, ITEMS_AT);
          fadeIn(timeline, clock, CLOCK_AT);
          rollDigits(timeline, localClockText, (text) => void (clock.textContent = text), CLOCK_AT);
        });
      }
      return unit.dispose;
    });
  }, []);

  return (
    <header ref={header} className="site-head">
      {children}
    </header>
  );
}

"use client";

import { useEffect, useRef } from "react";
import type { CursorLabel } from "@/effects/cursor-labels";
import { onFinePointer } from "@/effects/fine-pointer";
import { PixelIcon, type IconName } from "../pixel-icon";
import "./button.css";

/**
 * A button of `DESIGN.md` (Interface Components): 54 px tall, a 2 px border, a hard shadow, and a
 * pixel icon after its label when it has one. `red` is the primary and `line` the outlined one. On a
 * fine hovering pointer it is a Magnetic Button and fills with pixels on hover and focus (Pixel
 * Transition); on touch it is a plain link.
 */
export function Button({
  href,
  tone,
  size,
  icon,
  cursor,
  children,
}: {
  href: string;
  tone: "red" | "line";
  /** `large` is the Contacts primary (`DESIGN.md`, Interface Components, Buttons). */
  size?: "large";
  icon?: IconName;
  /** The word the Thinking Orb Cursor shows over it: Go for Explore, Write for both Start a project buttons. */
  cursor: CursorLabel;
  children: string;
}) {
  const link = useRef<HTMLAnchorElement>(null);

  useEffect(
    () =>
      onFinePointer(() => {
        const button = link.current!;
        let cancelled = false;
        let stop = () => {};
        void Promise.all([import("@/effects/magnetic-button"), import("@/effects/pixel-transition")]).then(
          ([magnetic, pixels]) => {
            if (cancelled) return;
            const cleanups = [magnetic.setupMagneticButton(button), pixels.setupPixelFill(button, { outlined: tone === "line" })];
            stop = () => cleanups.forEach((cleanup) => cleanup());
          },
        );
        return () => {
          cancelled = true;
          stop();
        };
      }),
    [tone],
  );

  return (
    <a ref={link} href={href} data-cursor={cursor} className={`btn btn-${tone}${size === "large" ? " btn-lg" : ""}`}>
      <span className="btn-in">
        <span>{children}</span>
        {icon && <PixelIcon name={icon} />}
      </span>
    </a>
  );
}

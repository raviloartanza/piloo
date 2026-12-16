"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { onFinePointer } from "@/effects/fine-pointer";
import type { PixelIconName } from "@/effects/pixel-icons";
import { PixelIcon } from "./pixel-icon";

/**
 * The shared button (`DESIGN.md`, Interface Components, Buttons): primary (Red fill) or outlined
 * (White frame), and large for the Contacts call to action. Hover and focus lift it and run the
 * pixel fill, and a mouse or trackpad also gets the magnetic pull; both modules load only under a
 * fine pointer, so a touch screen has a plain button that moves down when pressed.
 *
 * `fill` and `frame` stand in for its real fill and border while the unit around it builds it, and
 * are hidden otherwise.
 */
export function Button({
  variant = "primary",
  large = false,
  icon,
  href,
  newTab = false,
  children,
}: {
  variant?: "primary" | "outlined";
  large?: boolean;
  icon?: PixelIconName;
  href: string;
  /** The link leaves the site: it opens in a new tab. */
  newTab?: boolean;
  children: ReactNode;
}) {
  const button = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const element = button.current!;
    return onFinePointer(async () => {
      const [{ setupPixelFill }, { setupMagneticButton }] = await Promise.all([
        import("@/effects/pixel-transition"),
        import("@/effects/magnetic-button"),
      ]);
      const stops = [setupPixelFill(element), setupMagneticButton(element)];
      return () => stops.forEach((stop) => stop());
    });
  }, []);

  return (
    <a
      ref={button}
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      className={`btn btn-${variant}${large ? " btn-large" : ""}`}
    >
      <i data-btn-fill aria-hidden="true" className="btn-fill" />
      <i data-btn-frame aria-hidden="true" className="btn-frame" />
      <span data-btn-in className="btn-in">
        <span data-btn-label className="btn-label">
          {children}
        </span>
        {icon && <PixelIcon name={icon} />}
      </span>
    </a>
  );
}

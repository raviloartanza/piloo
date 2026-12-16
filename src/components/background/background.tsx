"use client";

import { useEffect, useRef } from "react";
import { setupInteractiveShaderBackground } from "@/effects/interactive-shader-background";

/** The one fixed canvas behind every section, drawn by the background scene once it has loaded. */
export function Background() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => setupInteractiveShaderBackground(canvas.current!), []);
  return <canvas ref={canvas} aria-hidden="true" className="background" />;
}

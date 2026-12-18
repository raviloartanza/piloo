"use client";

import { useEffect, useRef } from "react";
import { createContext } from "@/background/context";

/**
 * Calls `run` after the page's load, once two frames have been drawn, so the first paint is behind
 * it, and at an idle moment; returns the call that cancels.
 */
function afterFirstPaint(run: () => void) {
  // Safari has no `requestIdleCallback`.
  const idle = "requestIdleCallback" in window;
  let frame = 0;
  let handle = 0;
  let cancelled = false;
  const whenIdle = () => {
    handle = idle ? requestIdleCallback(run, { timeout: 2000 }) : window.setTimeout(run, 200);
  };
  const go = () => {
    if (cancelled) return;
    frame = requestAnimationFrame(() => (frame = requestAnimationFrame(whenIdle)));
  };
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
  return () => {
    cancelled = true;
    removeEventListener("load", go);
    cancelAnimationFrame(frame);
    if (idle) cancelIdleCallback(handle);
    else clearTimeout(handle);
  };
}

/**
 * The background (GLOSSARY.md): one fixed canvas behind every section. The Three.js scene is a
 * chunk of its own, loaded after the first paint, so the loader and the text never wait for it; the
 * canvas is empty and invisible until its first frame is drawn. Where there is no WebGL the page
 * stays as it is, with a plain Black behind it, and the chunk is never fetched.
 */
export function Background() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stop = () => {};
    let cancelled = false;
    const start = async () => {
      const context = createContext(canvas.current!);
      if (!context) return;
      try {
        const scene = await import("@/background/scene");
        // The glyph atlas is drawn once, so it waits for its face; a face that fails shows a fallback.
        await scene.loadAtlasFont().catch(() => {});
        if (!cancelled) stop = scene.setupBackground(canvas.current!, context);
      } catch (error) {
        // A chunk that did not arrive: the page works without the background.
        console.error("The background did not start.", error);
      }
    };
    const cancelStart = afterFirstPaint(() => void start());
    return () => {
      cancelled = true;
      cancelStart();
      stop();
    };
  }, []);

  return <canvas ref={canvas} data-background aria-hidden="true" className="background" />;
}

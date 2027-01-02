"use client";

import { useEffect, useRef } from "react";
import { createContext } from "@/background/context";
import { backgroundReleased, settleScene } from "@/background/scene-ready";

/** Calls `done` once the browser has painted the page's first content; returns the call that cancels. */
function whenPainted(done: () => void) {
  const painted = () => performance.getEntriesByName("first-contentful-paint").length > 0;
  // A browser that does not report paints is not waited for.
  if (painted() || !PerformanceObserver.supportedEntryTypes?.includes("paint")) {
    done();
    return () => {};
  }
  const observer = new PerformanceObserver(() => {
    if (!painted()) return;
    observer.disconnect();
    done();
  });
  observer.observe({ type: "paint", buffered: true });
  return () => observer.disconnect();
}

/**
 * Calls `run` after the page's load and first paint, at an idle moment; returns the call that
 * cancels. A tab opened in the background has not painted, so it waits until it is shown.
 */
function afterFirstPaint(run: () => void) {
  // Safari has no `requestIdleCallback`.
  const idle = "requestIdleCallback" in window;
  let handle = 0;
  let cancelled = false;
  let stopWaiting = () => {};
  const whenIdle = () => {
    if (!cancelled) handle = idle ? requestIdleCallback(run, { timeout: 2000 }) : window.setTimeout(run, 200);
  };
  const go = () => {
    if (!cancelled) stopWaiting = whenPainted(whenIdle);
  };
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
  return () => {
    cancelled = true;
    removeEventListener("load", go);
    stopWaiting();
    if (idle) cancelIdleCallback(handle);
    else clearTimeout(handle);
  };
}

/**
 * The background (GLOSSARY.md): one fixed canvas behind every section. The Three.js scene is a
 * chunk of its own, loaded after the first paint, so the text never waits for it, and, where the
 * loader plays, not before its film holds still, so the scene's start takes no frame from it; the
 * canvas is empty and invisible until its first frame is drawn. Where there is no WebGL the page
 * stays as it is, with a plain Black behind it, and the chunk is never fetched.
 */
export function Background() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stop = () => {};
    let cancelled = false;
    const start = async () => {
      if (document.documentElement.hasAttribute("data-loader")) await backgroundReleased();
      if (cancelled) return;
      const context = createContext(canvas.current!);
      // No scene will be drawn: the dive does not wait for one.
      if (!context) return settleScene();
      try {
        const scene = await import("@/background/scene");
        // The glyph atlas is drawn once, so it waits for its face; a face that fails shows a fallback.
        await scene.loadAtlasFont().catch(() => {});
        if (!cancelled) stop = scene.setupBackground(canvas.current!, context);
      } catch (error) {
        // A chunk that did not arrive: the page works without the background.
        console.error("The background did not start.", error);
        settleScene();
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

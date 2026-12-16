"use client";

import { useEffect, useRef } from "react";
import { pad } from "./counter";
import { SLOT_COUNT } from "./slots";

/** Milliseconds after which the carousel starts even when no heading has been painted. */
const PAINT_LIMIT = 1500;

/**
 * Runs `run` once the browser has painted the section's heading, the largest paint of a phone, and
 * is idle: the carousel's code, its fonts, and its first drawing never delay it. Where the browser
 * reports no such paint, `run` starts after `PAINT_LIMIT`. Returns the cancel.
 */
function afterHeadingPaint(run: () => void) {
  let cancelIdle = () => {};
  let observer: PerformanceObserver | undefined;
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    observer?.disconnect();
    clearTimeout(limit);
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(run, { timeout: 200 });
      cancelIdle = () => cancelIdleCallback(id);
    } else run();
  };
  const limit = setTimeout(go, PAINT_LIMIT);
  try {
    observer = new PerformanceObserver((list) => {
      if (list.getEntries().some((entry) => (entry as PerformanceEntry & { element?: Element }).element?.tagName === "H2")) go();
    });
    observer.observe({ type: "largest-contentful-paint", buffered: true });
  } catch {
    // No such entry type here: the limit starts it.
  }
  return () => {
    started = true;
    observer?.disconnect();
    clearTimeout(limit);
    cancelIdle();
  };
}

const numbers = Array.from({ length: SLOT_COUNT }, (_, order) => pad(order + 1));

/**
 * The carousel of the Projects section (`DESIGN.md`, Swipe Carousel + Tilt Card): the counter and
 * the level bar under the heading, then the ten slots. Every slot is empty until a project fills
 * it. Server rendered whole; the browser wires the drag, the counter, and the effects.
 */
export function ProjectsCarousel() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The carousel's code, its fonts, and its first drawing wait for the heading's paint (see afterHeadingPaint).
    const element = host.current!;
    let stopped = false;
    let cleanup: (() => void) | undefined;
    const start = () =>
      import("./projects-motion")
        .then(({ setupProjects }) => {
          if (!stopped) cleanup = setupProjects(element);
        })
        .catch(() => {
          // The code did not arrive: show the slots as they are, never leave them under the start state.
          element.dataset.entrance = "done";
        });
    const cancelWait = afterHeadingPaint(start);
    return () => {
      stopped = true;
      cancelWait();
      cleanup?.();
    };
  }, []);

  return (
    <div ref={host} data-carousel className="carousel">
      <div className="wrap carousel-head">
        <p aria-hidden="true" className="counter">
          <b data-current>01</b> / <span data-total>{pad(SLOT_COUNT)}</span>
        </p>
        <p aria-live="polite" className="sr-only" data-announce />
        <div aria-hidden="true" className="level-bar">
          {numbers.map((number, order) => (
            <i key={number} data-tick data-state={order === 0 ? "current" : "ahead"} />
          ))}
        </div>
      </div>
      <div
        data-stage
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        className="stage"
      >
        <div className="track">
          {numbers.map((number, order) => (
            <div key={number} data-slot className="slot">
              <div data-slide className="slot-slide">
                <div
                  data-card
                  tabIndex={0}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Slot ${order + 1} of ${SLOT_COUNT}, empty`}
                  className="card"
                >
                  <div data-bar className="card-bar">
                    <span className="card-number">{number}</span>
                    <span>Empty slot</span>
                    <i aria-hidden="true" className="card-hatch" />
                  </div>
                  <div className="card-field">
                    <canvas aria-hidden="true" data-label={number} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

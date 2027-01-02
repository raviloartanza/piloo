import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { oneByOne } from "./motion-engine";

describe("the setups that waited for the page", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const waiting = (count: number) => {
    const ran: number[] = [];
    const starts = Array.from({ length: count }, (_, i) => () => void ran.push(i));
    return { ran, starts, set: new Set(starts) };
  };

  it("start one to a task, in the order they were registered, so no frame of the dive is held up by them all", () => {
    const { ran, set } = waiting(3);
    oneByOne(set);
    expect(ran).toEqual([0]);
    vi.advanceTimersToNextTimer();
    expect(ran).toEqual([0, 1]);
    vi.advanceTimersToNextTimer();
    expect(ran).toEqual([0, 1, 2]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leave out one that was taken back before its turn", () => {
    const { ran, starts, set } = waiting(3);
    oneByOne(set);
    set.delete(starts[1]);
    vi.runAllTimers();
    expect(ran).toEqual([0, 2]);
  });

  it("ask for nothing when none waits", () => {
    oneByOne(new Set());
    expect(vi.getTimerCount()).toBe(0);
  });
});

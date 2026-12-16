// A hover effect on a part of a unit waits until the unit's entrance has finished: a button's fill
// never starts before the button has built itself (`TOOLKIT.md`, Pixel Transition and Stripe Wipe).

/** Whether the unit around `element` shows its final state. An element in no unit is always ready. */
export function unitReady(element: Element) {
  const host = element.closest<HTMLElement>("[data-unit]");
  return !host || host.dataset.entrance === "done";
}

/** Calls `change` each time the unit around `element` moves to another state of its entrance. */
export function onUnitChange(element: Element, change: () => void) {
  const host = element.closest<HTMLElement>("[data-unit]");
  if (!host) return () => {};
  const watcher = new MutationObserver(change);
  watcher.observe(host, { attributes: true, attributeFilter: ["data-entrance"] });
  return () => watcher.disconnect();
}

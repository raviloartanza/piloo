/** The input an effect that needs a hovering pointer runs under (`STACK.md`, Quality bar). */
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * Loads an effect that needs a hovering pointer only where the page has one, so a touch screen
 * never fetches its module (`docs/ARCHITECTURE.md`, Loading order). `load` imports the module and
 * runs its setup; the cleanup it returns runs when this one does, even if that is before the
 * module has arrived.
 */
export function onFinePointer(load: () => Promise<() => void>) {
  if (!matchMedia(FINE_POINTER).matches) return () => {};
  let stop: (() => void) | undefined;
  let ended = false;
  void load().then((cleanup) => {
    if (ended) cleanup();
    else stop = cleanup;
  });
  return () => {
    ended = true;
    stop?.();
  };
}

// The input rule of `STACK.md` (Quality bar): an effect that needs a hovering pointer runs only under
// this query, and its module loads only then (`docs/ARCHITECTURE.md`, Loading order).
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * Calls `setup` while the visitor's main pointer is fine and hovers, and its cleanup when it stops
 * being so (a keyboard dock detached, a touch screen attached). Returns the cleanup.
 */
export function onFinePointer(setup: () => () => void) {
  const query = matchMedia(FINE_POINTER);
  let cleanup: (() => void) | undefined;
  const sync = () => {
    if (query.matches && !cleanup) cleanup = setup();
    else if (!query.matches && cleanup) {
      cleanup();
      cleanup = undefined;
    }
  };
  sync();
  query.addEventListener("change", sync);
  return () => {
    query.removeEventListener("change", sync);
    cleanup?.();
    cleanup = undefined;
  };
}

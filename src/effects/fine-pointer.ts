// Effects that need a hovering pointer load only while one is the input (`docs/ARCHITECTURE.md`,
// Components, Loading order), so a phone or a tablet never downloads them.

export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * Calls `start` while the input is a mouse or trackpad, and runs its cleanup when that ends or
 * when the returned cleanup is called. `start` imports the effect's module and sets it up.
 */
export function onFinePointer(start: () => Promise<() => void>) {
  const media = matchMedia(FINE_POINTER);
  let stop: (() => void) | undefined;
  // A change can come while a module is still loading: only the newest start may keep its cleanup.
  let turn = 0;

  const sync = () => {
    const mine = ++turn;
    stop?.();
    stop = undefined;
    if (!media.matches) return;
    start()
      .then((cleanup) => (mine === turn ? (stop = cleanup) : cleanup()))
      // A hover effect that fails to load leaves a plain control, which is still whole.
      .catch(() => {});
  };

  sync();
  media.addEventListener("change", sync);
  return () => {
    turn++;
    media.removeEventListener("change", sync);
    stop?.();
    stop = undefined;
  };
}

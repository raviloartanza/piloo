// Whether the background has settled (GLOSSARY.md, Background): the scene has drawn its first frame,
// or it never will, because the browser has no WebGL 2 or the scene's chunk did not arrive. The
// loader's rift waits for it before it opens, so it opens on a page whose scene is there, and does
// not wait for one that will not be, nor for one that starts and never draws a frame (a wait of at
// most a few seconds, `sceneSettledWithin`).

let settle = () => {};
const settled = new Promise<void>((resolve) => (settle = resolve));

/** Says the scene has settled. Saying it again changes nothing. */
export const settleScene = () => settle();

/**
 * Resolves when the scene has settled, or after `seconds`, whichever is first: a scene that starts
 * and never draws must not hold the rift. The timer is taken off as soon as the scene settles.
 */
export function sceneSettledWithin(seconds: number) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, seconds * 1000);
    void settled.then(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

// Two signals between the background (GLOSSARY.md, Background) and the loader. The loader says when
// its film no longer needs the main thread, and only then does the background do its heavy start.
// The background says when it has settled: the scene has drawn its first frame, or it never will,
// because the browser has no WebGL 2 or the scene's chunk did not arrive. The dive waits for that,
// so the window it opens is on a page whose scene is there, and does not wait for one that will not
// be, nor for one that starts and never draws a frame (`sceneSettledWithin`).

let release = () => {};
const released = new Promise<void>((resolve) => (release = resolve));

/** The film holds still, or is gone: the background may start. Saying it again changes nothing. */
export const releaseBackground = () => release();

/** Resolves once the background may start. */
export const backgroundReleased = () => released;

let settle = () => {};
const settled = new Promise<void>((resolve) => (settle = resolve));

/** Says the scene has settled. Saying it again changes nothing. */
export const settleScene = () => settle();

/**
 * Resolves when the scene has settled, or after `seconds`, whichever is first: a scene that starts
 * and never draws must not hold the dive. The timer is taken off as soon as the scene settles.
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

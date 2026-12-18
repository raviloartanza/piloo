// Whether the background has settled (GLOSSARY.md, Background): the scene has drawn its first frame,
// or it never will, because the browser has no WebGL 2 or the scene's chunk did not arrive. The
// loader's rift waits for it before it opens, so it opens on a page whose scene is there, and does
// not wait for one that will not be.

let settle = () => {};
const settled = new Promise<void>((resolve) => (settle = resolve));

/** Resolves when the scene has settled; the same promise for every caller. */
export const sceneSettled = () => settled;

/** Says the scene has settled. Saying it again changes nothing. */
export const settleScene = () => settle();

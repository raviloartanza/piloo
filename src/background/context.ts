/**
 * The canvas's WebGL 2 context, or `null` where the browser or the machine has none. It is asked for
 * before the scene's chunk is fetched, so a visitor who cannot run the scene never downloads it.
 */
export const createContext = (canvas: HTMLCanvasElement) =>
  canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });

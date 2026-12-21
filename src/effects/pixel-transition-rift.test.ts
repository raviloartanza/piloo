import { describe, expect, it } from "vitest";
import { createPainter, type HeatColours } from "./pixel-transition-rift";
import { blockFor, createRiftPlan } from "./rift-plan";

// The rift's painter draws a frame of the plan, for a time, with a canvas context. A recording
// stand-in for the context shows what it draws: no browser is needed, and no frame is sampled.

/** The three colours of the heat, as the browser resolves them (0 to 1 per channel). */
const HEAT_COLOURS: HeatColours = {
  white: [235 / 255, 231 / 255, 223 / 255],
  redLight: [254 / 255, 156 / 255, 145 / 255],
  red: [230 / 255, 70 / 255, 60 / 255],
};

type Call = { op: "clear" | "blit" | "fill"; box: number[]; style: string };
function recorder() {
  const calls: Call[] = [];
  const context = {
    fillStyle: "",
    clearRect: (...box: number[]) => calls.push({ op: "clear", box, style: "" }),
    drawImage: (_source: unknown, ...box: number[]) => calls.push({ op: "blit", box, style: "" }),
    fillRect(...box: number[]) {
      calls.push({ op: "fill", box, style: this.fillStyle });
    },
  };
  return { calls, context: context as unknown as CanvasRenderingContext2D };
}

const WIDTH = 1440;
const HEIGHT = 900;
const frame = (t: number, seed = 5) => {
  const plan = createRiftPlan({ width: WIDTH, height: HEIGHT, block: blockFor(1), seed });
  const painter = createPainter(HEAT_COLOURS);
  const { calls, context } = recorder();
  plan.advance(t);
  painter.draw(context, {} as CanvasImageSource, plan, t);
  return { plan, calls, blits: calls.filter((c) => c.op === "blit"), fills: calls.filter((c) => c.op === "fill") };
};
const covered = (blits: Call[]) => blits.reduce((sum, { box }) => sum + box[2] * box[3], 0);
/** The colours the rift may draw: the heat bands, and the crack's blend from White to Red light. */
const channel = (style: string) => style.match(/\d+/g)!.map(Number);

describe("the first frame", () => {
  const { calls, blits, fills } = frame(0);

  it("clears the canvas, then copies the whole of the cover from the bitmap: the screen is exactly what the film left", () => {
    expect(calls[0].op).toBe("clear");
    expect(covered(blits)).toBe(WIDTH * HEIGHT);
  });

  it("copies each block of the cover to the same place it came from, on whole device pixels", () => {
    for (const { box } of blits) {
      // drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh): the source and the destination are the same box.
      expect(box.slice(0, 4)).toEqual(box.slice(4, 8));
      expect(box.every(Number.isInteger)).toBe(true);
    }
  });

  it("shows only the spark at the centre of the screen over it", () => {
    expect(fills.length).toBeGreaterThan(0);
    expect(fills.length).toBeLessThanOrEqual(5);
    for (const { box } of fills) {
      const [x, y, w, h] = box;
      expect([w, h]).toEqual([12, 12]);
      expect(Math.abs(x + w / 2 - WIDTH / 2)).toBeLessThanOrEqual(12 * 1.5 + 1);
      expect(Math.abs(y + h / 2 - HEIGHT / 2)).toBeLessThanOrEqual(12 * 1.5 + 1);
    }
  });
});

describe("a frame in the middle of the opening", () => {
  const { plan, blits, fills } = frame(2200);

  it("copies less of the cover than the whole of it, and draws the heat on the lips of the gap", () => {
    expect(covered(blits)).toBeLessThan(WIDTH * HEIGHT);
    expect(covered(blits)).toBeGreaterThan(0);
    expect(fills.length).toBeGreaterThan(50);
  });

  it("draws only whole blocks, on whole device pixels, inside the screen", () => {
    for (const { box } of [...blits, ...fills]) {
      const [x, y, w, h] = box;
      expect(box.every(Number.isInteger)).toBe(true);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(WIDTH);
      expect(y + h).toBeLessThanOrEqual(HEIGHT);
    }
    for (const { box } of fills) expect(box[2]).toBeLessThanOrEqual(12);
    expect(plan.total).toBeGreaterThan(2200);
  });

  it("paints in White, Red light, and Red, and the blend of White to Red light of the crack, and in no other colour", () => {
    const [white, redLight, red] = [HEAT_COLOURS.white, HEAT_COLOURS.redLight, HEAT_COLOURS.red].map((c) => c.map((v) => Math.round(v * 255)));
    const seen = new Set(fills.map(({ style }) => style));
    expect(seen.size).toBeGreaterThanOrEqual(3);
    for (const style of seen) {
      const [r, g, b] = channel(style);
      const between = (a: number[], c: number[]) =>
        [r, g, b].every((v, i) => v >= Math.min(a[i], c[i]) && v <= Math.max(a[i], c[i]));
      // Either one of the three colours or on the way from White to Red light.
      expect(between(white, redLight) || (r === red[0] && g === red[1] && b === red[2])).toBe(true);
    }
  });
});

describe("the last frame", () => {
  it("copies none of the cover and draws no heat: the page shows in full", () => {
    const { plan, blits, fills } = frame(createRiftPlan({ width: WIDTH, height: HEIGHT, block: 12, seed: 5 }).total);
    expect(plan.total).toBeGreaterThan(3699);
    expect(blits).toHaveLength(0);
    // The crack's own blocks are gone too: every one sits inside the gap by then.
    expect(fills).toHaveLength(0);
  });
});

describe("drawing a frame", () => {
  it("does not draw the same moment two ways: the state is a function of time", () => {
    const direct = frame(1500);
    const plan = createRiftPlan({ width: WIDTH, height: HEIGHT, block: 12, seed: 5 });
    const painter = createPainter(HEAT_COLOURS);
    const { calls, context } = recorder();
    for (let t = 0; t < 1500; t += 16) {
      plan.advance(t);
      painter.draw(context, {} as CanvasImageSource, plan, t);
    }
    calls.length = 0;
    plan.advance(1500);
    painter.draw(context, {} as CanvasImageSource, plan, 1500);
    expect(calls).toEqual(direct.calls);
  });
});

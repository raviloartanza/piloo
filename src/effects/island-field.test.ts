import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createField, FIELD_FPS, fieldTone, STRENGTH, type Colours, type FieldFrame } from "./island-field";

// ---- the page's own tokens, read from the stylesheet and turned into sRGB as a browser does

type Rgb = readonly [number, number, number];
const css = readFileSync(new URL("../styles/globals.css", import.meta.url), "utf8");

function oklchToRgb(l: number, c: number, h: number): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const [lc, mc, sc] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b];
  const [L, M, S] = [lc ** 3, mc ** 3, sc ** 3];
  const linear = [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
  const encode = (v: number) => {
    const x = Math.min(1, Math.max(0, v));
    return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
  };
  return [encode(linear[0]), encode(linear[1]), encode(linear[2])];
}

function token(name: string): Rgb {
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- `name` is a token name written in this file; no visitor input reaches the pattern.
  const value = new RegExp(`--color-${name}:\\s*([^;]+);`).exec(css)![1].trim();
  if (value.startsWith("#")) return [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16)) as unknown as Rgb;
  const [l, c, h] = /oklch\(([^)]+)\)/.exec(value)![1].split(/\s+/).map(Number);
  return oklchToRgb(l, c, h);
}

const luminance = ([r, g, b]: Rgb) => {
  const lin = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a: Rgb, b: Rgb) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);

const colours: Colours = { base: token("black"), red: token("red"), orange: token("orange") };
const sections = [
  { name: "the hero", share: 0.5, strength: STRENGTH.hero },
  { name: "Projects", share: 0, strength: STRENGTH.projects },
  { name: "Contacts", share: 1, strength: STRENGTH.contacts },
] as const;

describe("the field's strength and tone (DESIGN.md, Effects, 1-Bit Dithering)", () => {
  it("is 0.085 in the hero and 0.115 in Projects and Contacts", () => {
    expect(STRENGTH).toEqual({ hero: 0.085, projects: 0.115, contacts: 0.115 });
  });

  it("runs at about 22 frames a second", () => {
    expect(FIELD_FPS).toBe(22);
  });

  it("makes every lit cell one dim warm tone: Black moved a little way toward Red, neutral, or Orange", () => {
    const projects = fieldTone(colours, 0, STRENGTH.projects);
    const contacts = fieldTone(colours, 1, STRENGTH.contacts);
    const hero = fieldTone(colours, 0.5, STRENGTH.hero);
    // Redder in Projects, warmer toward Orange in Contacts, and always close to Black.
    expect(projects[0] - projects[1]).toBeGreaterThan(contacts[0] - contacts[1]);
    expect(contacts[1]).toBeGreaterThan(projects[1]);
    for (const tone of [projects, contacts, hero]) {
      expect(contrast(tone, colours.base)).toBeLessThan(1.5);
    }
    expect(fieldTone(colours, 0.5, 0)).toEqual([...colours.base]);
  });
});

describe("the island's text on the field's brightest cell", () => {
  // The text the island shows: White (the wordmark, hovered labels, the live line), Ink dim (the
  // labels, the section's name, the clock, the FX label), and Red text (the numbers).
  const text = [
    ["White", token("white")],
    ["Ink dim", token("ink-dim")],
    ["Red text", token("red-text")],
  ] as const;

  for (const { name, share, strength } of sections) {
    for (const [label, colour] of text) {
      it(`meets 4.5:1 for ${label} in ${name}`, () => {
        // Every lit cell is the same colour, so the brightest cell is the tone itself.
        const brightest = fieldTone(colours, share, strength);
        expect(contrast(colour, brightest), `${label} on ${brightest}`).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  it("keeps the live line's arrow, in Orange, above 3:1", () => {
    for (const { share, strength } of sections) {
      expect(contrast(token("orange"), fieldTone(colours, share, strength))).toBeGreaterThanOrEqual(3);
    }
  });
});

// ---- the field on a fake canvas, which counts what it writes

function fakeCanvas() {
  const frames: ImageData[] = [];
  const context = {
    createImageData: (width: number, height: number) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }) as ImageData,
    putImageData: (image: ImageData) => void frames.push({ ...image, data: image.data.slice() } as ImageData),
  };
  const canvas = { getContext: () => context, style: {} as Record<string, string>, width: 0, height: 0 } as unknown as HTMLCanvasElement;
  return { canvas, frames };
}

const running: FieldFrame = { morphing: false, pointer: null, width: 272, height: 44 };
/** Runs the field for `seconds` of 60 Hz frames. */
function run(field: ReturnType<typeof createField>, seconds: number, frame: FieldFrame = running) {
  for (let i = 0; i < Math.round(seconds * 60); i++) field.tick(1 / 60, frame);
}
function distinctPixels(image: ImageData) {
  return new Set(new Uint32Array(image.data.buffer));
}

describe("the field on a canvas", () => {
  it("is one canvas pixel per cell, the canvas whole device pixels, at 100%, 125%, 150%, and 200%", () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      const { canvas } = fakeCanvas();
      createField(canvas, colours).resize(640, 56, dpr);
      const cell = Math.max(2, Math.round(2 * dpr)) / dpr;
      expect(canvas.width % 2).toBe(0);
      expect(canvas.height % 2).toBe(0);
      expect(canvas.width * cell).toBeGreaterThanOrEqual(640);
      expect(canvas.height * cell).toBeGreaterThanOrEqual(56);
      expect(canvas.style.width).toBe(`${canvas.width * cell}px`);
      const device = canvas.width * cell * dpr;
      expect(Math.abs(device - Math.round(device)), `${dpr}`).toBeLessThan(1e-9);
    }
  });

  it("draws about 22 frames in a second while the island is visible", () => {
    const { canvas, frames } = fakeCanvas();
    const field = createField(canvas, colours);
    field.resize(640, 56, 1);
    run(field, 1);
    expect(frames.length).toBeGreaterThanOrEqual(FIELD_FPS - 1);
    expect(frames.length).toBeLessThanOrEqual(FIELD_FPS + 1);
  });

  it("draws no frame until it is ticked, and none after a hard stall draws more than one", () => {
    const { canvas, frames } = fakeCanvas();
    const field = createField(canvas, colours);
    field.resize(640, 56, 1);
    expect(frames).toHaveLength(0);
    // A tab that was away comes back with one long frame: one drawing, not a burst to catch up.
    field.tick(30, running);
    expect(frames).toHaveLength(1);
    field.tick(0.001, running);
    expect(frames.length).toBeLessThanOrEqual(2);
  });

  it("keeps at most two ripples at once, the older giving way, and lets each die away in a second", () => {
    const { canvas, frames } = fakeCanvas();
    const field = createField(canvas, colours);
    field.resize(640, 56, 1);
    field.ripple();
    run(field, 0.3);
    field.ripple();
    run(field, 0.2);
    field.ripple();
    run(field, 0.2);
    expect(frames.length).toBeGreaterThan(10);
    run(field, 1.7);
    const quiet = fakeCanvas();
    const other = createField(quiet.canvas, colours);
    other.resize(640, 56, 1);
    run(other, 2.4);
    // With every ripple over, the two fields draw the same noise (the same time has passed).
    const last = (f: ImageData[]) => new Uint32Array(f[f.length - 1].data.buffer);
    expect(last(frames)).toEqual(last(quiet.frames));
  });

  it("is one still frame with FX off: it draws once and no more", () => {
    const { canvas, frames } = fakeCanvas();
    const field = createField(canvas, colours);
    field.resize(640, 56, 1);
    field.setStill(true);
    expect(frames).toHaveLength(1);
    run(field, 2);
    field.ripple();
    run(field, 1);
    expect(frames).toHaveLength(1);
    // A section change repaints the one frame at its tone, and still draws only that.
    field.setTone("projects", false);
    expect(frames).toHaveLength(2);
    run(field, 1);
    expect(frames).toHaveLength(2);
    field.setStill(false);
    run(field, 1);
    expect(frames.length).toBeGreaterThan(10);
  });

  it("has two colours only, the page's Black and one tone, so every lit cell is the same", () => {
    const { canvas, frames } = fakeCanvas();
    const field = createField(canvas, colours);
    field.resize(640, 56, 1);
    field.setTone("projects", true);
    run(field, 0.5);
    const [first] = frames;
    expect(distinctPixels(first).size).toBe(2);
    const tone = fieldTone(colours, 0, STRENGTH.projects);
    const lit = [...distinctPixels(first)].find((pixel) => pixel !== ((255 << 24) | (colours.base[2] << 16) | (colours.base[1] << 8) | colours.base[0]) >>> 0)!;
    expect([lit & 255, (lit >>> 8) & 255, (lit >>> 16) & 255]).toEqual([...tone]);
    expect(field.tone).toEqual(tone);
  });

  it("changes tone with the section in view, crossfading over about a second", () => {
    const { canvas } = fakeCanvas();
    const field = createField(canvas, colours);
    field.resize(640, 56, 1);
    field.setTone("hero", true);
    run(field, 0.1);
    const hero = [...field.tone];
    field.setTone("contacts", false);
    run(field, 0.1);
    const between = [...field.tone];
    run(field, 3);
    const contacts = [...field.tone];
    expect(contacts).toEqual([...fieldTone(colours, 1, STRENGTH.contacts)]);
    expect(between[1]).toBeGreaterThan(hero[1]);
    expect(between[1]).toBeLessThan(contacts[1]);
  });

  it("sends one soft ripple through the field for a live activity, which dies away in about a second", () => {
    const quiet = fakeCanvas();
    const rippled = fakeCanvas();
    const a = createField(quiet.canvas, colours);
    const b = createField(rippled.canvas, colours);
    for (const field of [a, b]) field.resize(640, 56, 1);
    b.ripple();
    run(a, 0.2);
    run(b, 0.2);
    // The same frame of the same noise, lit differently where the ripple passes.
    const last = (f: ImageData[]) => new Uint32Array(f[f.length - 1].data.buffer);
    const [x, y] = [last(quiet.frames), last(rippled.frames)];
    expect(y.some((pixel, at) => pixel !== x[at])).toBe(true);
    // After a second the ripple has gone: the two fields draw the same frame again.
    run(a, 1.5);
    run(b, 1.5);
    const [x2, y2] = [last(quiet.frames), last(rippled.frames)];
    expect(y2).toEqual(x2);
  });

  it("draws one frame at once when asked, and not while still", () => {
    const { canvas, frames } = fakeCanvas();
    const field = createField(canvas, colours);
    field.resize(640, 56, 1);
    field.drawNow(18, 18);
    expect(frames).toHaveLength(1);
    field.setStill(true);
    field.drawNow(18, 18);
    expect(frames).toHaveLength(2);
  });
});

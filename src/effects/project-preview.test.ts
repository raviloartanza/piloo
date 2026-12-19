import { describe, expect, it } from "vitest";
import { chooseRecording, shouldLoad, shouldPlay, TALL_QUERY } from "./project-preview";

const playing = { motion: true, visible: true, held: false, ready: true, tab: true };

describe("when the preview plays", () => {
  it("plays while its card is drawn and in the viewport, the tab is visible, and motion is on", () => {
    expect(shouldPlay(playing)).toBe(true);
  });

  it("pauses when the card has left the viewport", () => {
    expect(shouldPlay({ ...playing, visible: false })).toBe(false);
  });

  it("pauses while the ring holds the card back", () => {
    expect(shouldPlay({ ...playing, held: true })).toBe(false);
  });

  it("pauses while the tab is hidden", () => {
    expect(shouldPlay({ ...playing, tab: false })).toBe(false);
  });

  it("never plays with motion off, whatever else holds", () => {
    expect(shouldPlay({ ...playing, motion: false })).toBe(false);
  });

  it("waits for the first frame to be there", () => {
    expect(shouldPlay({ ...playing, ready: false })).toBe(false);
  });
});

const idle = { motion: true, visible: false, near: false, touched: false };

describe("when the recording is fetched", () => {
  it("is not fetched on a first load: Projects is near, but the visitor has not yet scrolled, pressed a key, or touched", () => {
    expect(shouldLoad({ ...idle, near: true })).toBe(false);
  });

  it("is fetched once Projects is within a screen of the viewport and the visitor has acted", () => {
    expect(shouldLoad({ ...idle, near: true, touched: true })).toBe(true);
  });

  it("is not fetched while Projects is farther than that, whatever the visitor does", () => {
    expect(shouldLoad({ ...idle, touched: true })).toBe(false);
  });

  it("is fetched at once when the card is already on screen, since it will play", () => {
    expect(shouldLoad({ ...idle, near: true, visible: true })).toBe(true);
  });

  it("is never fetched with motion off: the poster is the first frame", () => {
    expect(shouldLoad({ motion: false, visible: true, near: true, touched: true })).toBe(false);
  });
});

describe("which recording", () => {
  const recordings = {
    wide: { video: "/projects/a/preview-wide.webm", poster: "/projects/a/preview-wide.jpg" },
    tall: { video: "/projects/a/preview-tall.webm", poster: "/projects/a/preview-tall.jpg" },
  };

  it("is the tall one at 560 px and narrower, and the wide one above", () => {
    expect(TALL_QUERY).toBe("(max-width: 560px)");
    expect(chooseRecording(true, recordings)).toBe(recordings.tall);
    expect(chooseRecording(false, recordings)).toBe(recordings.wide);
  });
});

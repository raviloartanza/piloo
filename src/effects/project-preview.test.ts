import { afterEach, describe, expect, it, vi } from "vitest";
import { chooseRecording, REST_AT, setupProjectPreview, shouldLoad, shouldPlay, TALL_QUERY } from "./project-preview";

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

/** What the preview asks of a `<video>`, as a stand-in that keeps what it is told. */
function fakeVideo(source: string | null, time = 0) {
  const listeners = new Map<string, () => void>();
  const attributes = new Map<string, string>(source ? [["src", source]] : []);
  return {
    dataset: { wide: "/w.webm", widePoster: "/w.jpg", tall: "/t.webm", tallPoster: "/t.jpg" },
    muted: false,
    poster: "",
    preload: "",
    paused: true,
    currentTime: time,
    readyState: 0,
    getAttribute: (name: string) => attributes.get(name) ?? null,
    set src(value: string) {
      attributes.set("src", value);
    },
    load: vi.fn(),
    pause: vi.fn(),
    play: vi.fn(() => Promise.resolve()),
    addEventListener: (name: string, listener: () => void) => void listeners.set(name, listener),
    removeEventListener: (name: string) => void listeners.delete(name),
    fire: (name: string) => listeners.get(name)?.(),
  };
}
const asVideo = (video: ReturnType<typeof fakeVideo>) => video as unknown as HTMLVideoElement;

function stubBrowser() {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("addEventListener", () => {});
  vi.stubGlobal("removeEventListener", () => {});
  vi.stubGlobal("document", { hidden: false, addEventListener() {}, removeEventListener() {} });
  const watchers: ((entries: { isIntersecting: boolean }[]) => void)[] = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        watchers.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("HTMLMediaElement", { HAVE_CURRENT_DATA: 2 });
  return watchers;
}

afterEach(() => vi.unstubAllGlobals());

describe("the still frame of the card", () => {
  it("is the application at rest, after its entrance and before the loop dissolves, not the first frame of the recording", () => {
    // `scripts/record-preview.ts` checks this second against its own layout of the film.
    expect(REST_AT).toBeGreaterThan(0);
    expect(REST_AT).toBeLessThan(5);
  });

  it("is where a recording that played before motion went off stops, not frame 0", () => {
    stubBrowser();
    const video = fakeVideo("/w.webm", 1.4);
    setupProjectPreview(asVideo(video), { motion: false, near: {} as Element });
    expect(video.pause).toHaveBeenCalled();
    expect(video.currentTime).toBe(REST_AT);
  });

  it("leaves a card that never fetched its recording alone: the poster is its still frame", () => {
    stubBrowser();
    const video = fakeVideo(null, 0);
    setupProjectPreview(asVideo(video), { motion: false, near: {} as Element });
    expect(video.currentTime).toBe(0);
    expect(video.poster).toBe("/w.jpg");
  });

  it("starts a recording on the frame the poster shows, so the card does not jump when it begins to play", () => {
    const watchers = stubBrowser();
    const video = fakeVideo(null);
    setupProjectPreview(asVideo(video), { motion: true, near: {} as Element });
    // The card is on screen: its recording is fetched at once.
    watchers[0]([{ isIntersecting: true }]);
    expect(video.getAttribute("src")).toBe("/w.webm");
    expect(video.load).toHaveBeenCalledTimes(1);
    expect(video.currentTime).toBe(REST_AT);
  });

  it("puts a recording back on it if the browser began it at the start once its length is known", () => {
    const watchers = stubBrowser();
    const video = fakeVideo(null);
    setupProjectPreview(asVideo(video), { motion: true, near: {} as Element });
    watchers[0]([{ isIntersecting: true }]);
    video.currentTime = 0;
    video.fire("loadedmetadata");
    expect(video.currentTime).toBe(REST_AT);
    // Only that once: a recording that has played on is not pulled back.
    video.currentTime = 4.1;
    video.fire("loadedmetadata");
    expect(video.currentTime).toBe(4.1);
  });
});

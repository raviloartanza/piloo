// The preview of a filled project card (`DESIGN.md`, Effects, Ring Carousel 3D; GLOSSARY.md): the
// looping screen recording of what the application shows when it opens, in the browser's own
// `<video>` (muted, looping, inline, no controls, no canvas). The recording opens on the empty
// background, so no still of the card is its first frame: the card's poster, a picture in the
// markup, is the frame at `REST_AT`, where the application has opened and rests, so the card is
// never empty, shows the application whenever it does not move, and nothing shifts when the
// recording arrives.
//
//  - The recording is fetched late: its source is set only once Projects is within one screen of the
//    viewport and the visitor has scrolled, pressed a key, or touched (Projects starts under a screen
//    below the first one, so "within one screen" alone would fetch it on every first load), or at
//    once when the card is already on screen, since it will play.
//  - It plays only while the card is drawn (the ring does not hold it back) and in the viewport (80 px
//    early), the tab is visible, and motion is on; otherwise it pauses. A card that is not at the
//    front, or is being dragged past, keeps playing.
//  - It starts on the poster's frame, `REST_AT`, so the card does not jump when it begins to play.
//  - With motion off it is never fetched and never plays: the poster is its frame, and a recording
//    that played before the switch goes back to it.

/**
 * The second of every recording at which the application rests, after its opening and before the loop
 * dissolves into the empty background it starts on. The poster is cut from this frame, a recording starts
 * playing here, and a card that stops with motion off stops here. `scripts/record-preview.ts` films
 * the application so that it rests at this second.
 */
export const REST_AT = 3.2;

/** The recording is on its still frame, to a frame's rounding. */
const atRest = (video: HTMLVideoElement) => Math.abs(video.currentTime - REST_AT) < 0.05;

/** Two recordings, picked by the screen's width: the tall one is the phone's. */
export const TALL_QUERY = "(max-width: 560px)";
/** Projects is near when it is within one screen, above or below, of the viewport. */
const NEAR_MARGIN = "100% 0px";
/** The card plays from this far (px) outside the viewport, so it is moving when it arrives. */
const PLAY_MARGIN = 80;

export type Recording = { video: string; poster: string };
export type Recordings = { wide: Recording; tall: Recording };

export type PlayState = {
  motion: boolean;
  /** The card is in the viewport, or within 80 px of it. */
  visible: boolean;
  /** The ring holds the card back: it is a slot that is not drawn. */
  held: boolean;
  /** The recording has a frame to show. */
  ready: boolean;
  /** The tab is visible. */
  tab: boolean;
};

/** Whether the recording plays now. */
export const shouldPlay = ({ motion, visible, held, ready, tab }: PlayState) => motion && visible && !held && ready && tab;

export type LoadState = {
  motion: boolean;
  /** The card is in the viewport, or within 80 px of it. */
  visible: boolean;
  /** Projects is within one screen of the viewport. */
  near: boolean;
  /** The visitor has scrolled, pressed a key, or touched. */
  touched: boolean;
};

/** Whether the recording is fetched now. */
export const shouldLoad = ({ motion, visible, near, touched }: LoadState) => motion && (visible || (near && touched));

export const chooseRecording = (tall: boolean, recordings: Recordings) => (tall ? recordings.tall : recordings.wide);

export type Preview = {
  /** Tells the preview whether the ring holds its card back. */
  hold(held: boolean): void;
  cleanup(): void;
};

/** What the visitor does before the recording is fetched: any of these says the page is being used. */
const TOUCHES = ["scroll", "wheel", "touchstart", "keydown", "pointerdown"] as const;

const recordingsOf = (video: HTMLVideoElement): Recordings => ({
  wide: { video: video.dataset.wide!, poster: video.dataset.widePoster! },
  tall: { video: video.dataset.tall!, poster: video.dataset.tallPoster! },
});

/**
 * Sets the preview up on its server-rendered `<video>`, which holds both recordings and posters in
 * `data-wide`, `data-wide-poster`, `data-tall`, and `data-tall-poster`. `near` is the element whose
 * distance from the viewport decides when the recording is fetched. With `motion` false the video is
 * left on its still frame. Returns the preview and its cleanup.
 */
export function setupProjectPreview(video: HTMLVideoElement, { motion, near }: { motion: boolean; near: Element }): Preview {
  const recordings = recordingsOf(video);
  const tall = matchMedia(TALL_QUERY);
  // React renders `muted` as an attribute only, and autoplay needs the property.
  video.muted = true;
  video.poster = chooseRecording(tall.matches, recordings).poster;

  if (!motion) {
    // A recording that played before the switch goes back to the application at rest.
    video.pause();
    if (video.getAttribute("src") && !atRest(video)) video.currentTime = REST_AT;
    return { hold() {}, cleanup() {} };
  }

  const state = { visible: false, near: false, touched: false, held: false };
  const ready = () => video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;

  const apply = () => {
    const play = shouldPlay({ motion, visible: state.visible, held: state.held, ready: ready(), tab: !document.hidden });
    if (play && video.paused) {
      // The browser may refuse to play (a data saver, a policy): the card keeps the frame at rest, where it began.
      video.play().catch(() => {});
    } else if (!play && !video.paused) video.pause();
  };

  /**
   * Sets the source of the recording that suits the screen, once the rules say to fetch it; a source
   * that is set already is changed when the screen's width calls for the other recording.
   */
  const load = () => {
    if (!video.getAttribute("src") && !shouldLoad({ motion, ...state })) return;
    const recording = chooseRecording(tall.matches, recordings);
    if (video.getAttribute("src") === recording.video) return;
    video.poster = recording.poster;
    video.preload = "auto";
    video.src = recording.video;
    video.load();
    // The recording opens on the empty background, and the poster shows the application at rest: it starts where the
    // poster is. A browser that has not kept the time it was given before the length was known gets it once it is.
    video.currentTime = REST_AT;
    const begun = () => {
      video.removeEventListener("loadedmetadata", begun);
      if (!atRest(video)) video.currentTime = REST_AT;
    };
    video.addEventListener("loadedmetadata", begun);
  };

  const watchPlay = new IntersectionObserver(
    ([entry]) => {
      state.visible = entry.isIntersecting;
      load();
      apply();
    },
    { rootMargin: `${PLAY_MARGIN}px 0px` },
  );
  const watchNear = new IntersectionObserver(
    ([entry]) => {
      state.near = entry.isIntersecting;
      load();
    },
    { rootMargin: NEAR_MARGIN },
  );
  watchPlay.observe(video);
  watchNear.observe(near);

  const touch = () => {
    state.touched = true;
    TOUCHES.forEach((name) => removeEventListener(name, touch));
    load();
  };
  TOUCHES.forEach((name) => addEventListener(name, touch, { passive: true }));
  // A screen that turns, or a window that is resized across 560 px, changes the recording.
  const resized = () => {
    video.poster = chooseRecording(tall.matches, recordings).poster;
    load();
  };
  tall.addEventListener("change", resized);
  video.addEventListener("loadeddata", apply);
  document.addEventListener("visibilitychange", apply);

  return {
    hold(held) {
      if (held === state.held) return;
      state.held = held;
      apply();
    },
    cleanup() {
      watchPlay.disconnect();
      watchNear.disconnect();
      TOUCHES.forEach((name) => removeEventListener(name, touch));
      tall.removeEventListener("change", resized);
      video.removeEventListener("loadeddata", apply);
      document.removeEventListener("visibilitychange", apply);
      video.pause();
    },
  };
}

// Preview of a filled Projects card: the looping screen recording of the app, in a plain <video> (muted, looping, inline, no canvas: nothing is drawn over it or read back from it).
// It plays whenever the card is on screen, whether it is the front card, a card at the side, or one seen between them, and also while the row is being dragged:
//   - it plays only while the card's box is in the viewport (80 px early), the tab is visible, the card is not held by the ring (`hold`, a card hidden on the far side) and Motion is on
//   - Motion off (the FX switch) or reduced motion: it never plays, and shows its first frame (the poster, then the video at time 0)
//   - two recordings, one for a wide card and one for a tall one (the phone), picked by the width of the screen; the first frame of each is its poster, so the card is never empty
//   - the site's Motion switch is the pause control (WCAG 2.2.2): off, the video never plays
// The recording shows only the app's first view: the hero at the top of the page, with no scroll, no ring turn and no pointer. The loop has no seam of its own: it starts when the role bubble has typed its first position and ends when the next round has typed it again (the same text and bubble at both ends), its last half second is cross-faded into its first, and the browser's own `loop` plays it.
import { motionOn, on, mqRM, inView } from './util.js';

const SRC = { wide: ['assets/preview-loop.webm', 'assets/preview-poster.jpg'], tall: ['assets/preview-loop-m.webm', 'assets/preview-poster-m.jpg'] };

export function initPreview(host) {
  const mqTall = matchMedia('(max-width: 560px)');
  const video = document.createElement('video');
  video.className = 'dz'; video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto'; video.tabIndex = -1; video.disablePictureInPicture = true;
  video.setAttribute('aria-hidden', 'true'); video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
  host.append(video);

  let vis = false, held = false, ready = false;
  const want = () => vis && !held && ready && motionOn() && !document.hidden;
  function apply() {
    if (!motionOn()) { if (!video.paused) video.pause(); if (video.currentTime > 0.01) video.currentTime = 0; return; }       // the first frame
    if (want()) { if (video.paused) { const p = video.play(); if (p && p.catch) p.catch(() => { /* the browser refused to autoplay: the card keeps its first frame */ }); } }
    else if (!video.paused) video.pause();
  }
  const setSrc = () => {
    const [u, poster] = mqTall.matches ? SRC.tall : SRC.wide;
    if (video.src.endsWith(u)) return;
    ready = false; video.poster = poster; video.src = u; video.load();
  };
  mqTall.addEventListener('change', setSrc);
  video.addEventListener('loadeddata', () => { ready = true; apply(); });
  on('piloo:motion', apply); mqRM.addEventListener('change', apply);
  document.addEventListener('visibilitychange', apply);
  inView(host, (v) => { vis = v; apply(); }, { rootMargin: '80px' });
  setSrc();
  // prototype checks only (?debug)
  const api = { hold(v) { if (v !== held) { held = v; apply(); } } };
  if (window.__p3d) window.__p3d.preview = { video, hold: api.hold, get state() { return { playing: !video.paused, ready, vis, held, want: want(), t: video.currentTime, src: video.currentSrc.split('/').pop() }; } };
  return api;
}

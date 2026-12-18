// ?fps: a small frame-rate meter at the bottom left (prototype checks only), so the page can be judged on any device. It shows the frame rate now (frames in the last second) and the
// lowest frame rate in the last 5 seconds (the longest gap between two frames in that time), and refreshes four times a second. It costs one requestAnimationFrame callback.
export function initFps() {
  const el = document.createElement('div');
  el.id = 'fps'; el.setAttribute('aria-hidden', 'true'); el.textContent = 'fps --';
  document.body.append(el);
  const stamps = []; let shown = 0;
  (function frame(t) {
    stamps.push(t);
    while (stamps.length > 1 && stamps[0] < t - 5000) stamps.shift();
    if (t - shown > 250) {
      shown = t;
      let now = 0, worst = 0;
      for (let i = 0; i < stamps.length; i++) { if (stamps[i] > t - 1000) now++; if (i) worst = Math.max(worst, stamps[i] - stamps[i - 1]); }
      el.innerHTML = `fps <b>${now}</b> &middot; min <b>${worst ? Math.round(1000 / worst) : '--'}</b> <span>(5 s)</span>`;
    }
    requestAnimationFrame(frame);
  })(performance.now());
}

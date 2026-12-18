/*
 * June Nine splash dwell — keeps the boot screen up for a moment longer.
 *
 * The shell builds the splash, loads every plugin, and then swaps the splash
 * for the app in one commit. On a local machine that whole sequence can finish
 * in a few frames, so the artwork the theme puts there is barely seen, and
 * nothing in the shell's configuration offers a minimum on-screen time.
 *
 * So this mirrors the splash instead of delaying anything: it watches the mount
 * point, keeps a copy of the shell's own markup the moment it appears, and when
 * the shell replaces it with the app, shows that copy over the top for the rest
 * of the dwell. Nothing about the boot path depends on this script — if it
 * never runs, or the shell never draws a splash, the app boots exactly as it
 * would have.
 *
 * Deliberate properties:
 *   - It waits for the app to actually mount before showing the copy, so a slow
 *     boot is never covered by a stale picture of itself.
 *   - In the failure state the shell keeps its splash on screen and the app
 *     never mounts, so nothing is shown and the error stays readable.
 *   - It always ends: the timer is set from one clock reading at parse time, and
 *     a click or keypress skips straight out. A splash must never be the reason
 *     the UI is unreachable.
 *
 * The dwell is counted from the moment the splash first appears, so a slower
 * boot needs no change here — the picture is simply up for the whole of a slow
 * boot, and for the configured time in total on a fast one. It comes from
 * config.json (`boot.dwellMs`); see the constant below for how it is read.
 */
(() => {
  /**
   * Minimum time the splash stays on screen, counted from when it appears.
   *
   * The Host publishes `--jn-boot-dwell` from config.json, because this runs
   * before any plugin can ask the browser for a preference; the literal is the
   * fallback for a page whose index did not carry that row.
   */
  const TOTAL_MILLISECONDS = (() => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--jn-boot-dwell');
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 3600;
  })();
  /** Must match the opacity transition in boot.css; only the removal fallback uses it. */
  const FADE_MILLISECONDS = 320;

  const mount = document.getElementById('root');
  if (mount === null) return;

  /** The shell's splash markup, captured while it is still the real one. */
  let markup = null;
  /** When that splash was first seen; the dwell is counted from here. */
  let seenAt = null;
  /** The copy currently on screen, if any. */
  let overlay = null;
  /** Whether the copy has been told to go away. */
  let leaving = false;

  /** Milliseconds left of the dwell; the whole of it until the splash is seen. */
  const remaining = () =>
    seenAt === null ? TOTAL_MILLISECONDS : Math.max(0, TOTAL_MILLISECONDS - (performance.now() - seenAt));

  /** Fade the copy out, then remove it — with a timer in case the fade never fires. */
  function dismiss() {
    if (overlay === null || leaving) return;
    leaving = true;
    overlay.dataset.jnLeaving = '';
    const drop = () => overlay?.remove();
    overlay.addEventListener('transitionend', (event) => {
      if (event.propertyName === 'opacity') drop();
    });
    setTimeout(drop, FADE_MILLISECONDS + 160);
  }

  /** Show the captured splash over the app for whatever dwell is left. */
  function show() {
    if (markup === null || overlay !== null) return;
    overlay = document.createElement('div');
    overlay.dataset.jnSplash = '';
    overlay.innerHTML = markup;
    document.body.appendChild(overlay);
    setTimeout(dismiss, remaining());
  }

  /** Read the mount point: capture the splash, and notice when the app replaces it. */
  function inspect() {
    if (overlay !== null) return;
    const splash = mount.querySelector('[data-dsh-boot]');
    if (splash !== null) {
      if (markup === null) {
        markup = splash.outerHTML;
        seenAt = performance.now();
      }
      return;
    }
    // No splash in the mount point any more: the app has taken it over.
    if (markup !== null) show();
  }

  new MutationObserver(inspect).observe(mount, { childList: true });
  for (const type of ['pointerdown', 'keydown']) {
    window.addEventListener(type, dismiss, { capture: true, passive: true });
  }
  inspect();
})();

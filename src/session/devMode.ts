/**
 * Sprint 15 — Developer mode opt-in detection and toggling.
 *
 * The "Settings → 開発者向け表示" Section G is hidden by default and only
 * surfaces when the user opts in via either:
 *   - `?dev=1` in the URL (transient: cleared by reload without query)
 *   - `localStorage.gq:dev = "1"` (persistent across launches)
 *
 * Centralising the read/write here means the screen and the App share a
 * single rule, and Sprint 16 can extend it without a refactor.
 */

const STORAGE_KEY = 'gq:dev';

/**
 * Read the live opt-in state. Returns true if either the URL query or
 * localStorage carries the opt-in marker. Safe to call during SSR / pre-mount
 * (returns false when `window` is unavailable).
 */
export function isDevModeEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  // Query param takes precedence so a fresh `?dev=1` URL works even if
  // localStorage hasn't been touched yet.
  try {
    const u = new URL(window.location.href);
    if (u.searchParams.get('dev') === '1') return true;
  } catch {
    /* fall through to storage check */
  }
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Persist the opt-in marker. Subsequent `isDevModeEnabled()` calls return
 * true even after a reload that drops the `?dev=1` query.
 *
 * Sprint 15 §6.4: a one-shot `?dev=1` should also persist so that pressing
 * the test buttons & relaunching to confirm flag-consumption keeps the
 * Section G visible. The Section G "OFF" button explicitly clears it.
 */
export function persistDevMode(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    /* swallow — storage may be unavailable in private mode */
  }
}

/**
 * Section G's "開発者モード OFF" action:
 *   - removes the localStorage marker
 *   - strips `?dev=1` from the visible URL via history.replaceState (no
 *     reload), so the next read returns false naturally.
 */
export function disableDevMode(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* swallow */
  }
  try {
    const u = new URL(window.location.href);
    if (u.searchParams.has('dev')) {
      u.searchParams.delete('dev');
      const next = `${u.pathname}${u.search ? u.search : ''}${u.hash}`;
      window.history.replaceState({}, '', next);
    }
  } catch {
    /* swallow */
  }
}

export const DEV_MODE_STORAGE_KEY = STORAGE_KEY;

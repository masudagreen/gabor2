/**
 * Sprint 16 — DummyAdProvider.
 *
 * Test/development implementation of `AdProvider`. No network access;
 * everything runs on `setTimeout` / `setInterval` so Playwright (and
 * Evaluator's manual smoke) can run end-to-end without a real ad SDK.
 *
 * Simulation modes (sprint-16 screens.md §4.3 / §7.6):
 *   - 'ok'      → 800ms load, then 30s playback, then completed
 *   - 'slow'    → 6000ms load (crosses the 5s loading-slow threshold)
 *   - 'fail'    → 1500ms → onEvent('error')
 *   - 'timeout' → never emits — UI's 10s timeout drives load-timeout
 *
 * Selection precedence: URL `?adsim=…` takes priority over the
 * localStorage flag, so a one-off test URL doesn't get sticky.
 *
 * Determinism: every transition is driven by an integer ms timer with a
 * fixed value. No randomness, no PRNG. Two back-to-back runs in the
 * same mode produce byte-identical event streams.
 */

import {
  type AdProvider,
  type AdProviderEvent,
  type AdSimMode,
  AD_SIM_STORAGE_KEY,
} from './AdProvider';

const TOTAL_DURATION_SEC = 30;
const SKIP_UNLOCK_SEC = 5;
const LOAD_OK_MS = 800;
/** Sprint 16 — 'slow' load duration. Must exceed the 6.5s mark
 *  (1.5s pre-roll + 5s loading threshold) so the AdScreen genuinely
 *  enters `loading-slow` before the 'loaded' event arrives.
 *  7000 ms gives ~0.5s of visible spinner time before transitioning
 *  to playing — enough for Evaluator / Playwright to assert. */
const LOAD_SLOW_MS = 7000;
const LOAD_FAIL_MS = 1500;
const PROGRESS_TICK_MS = 1000;

/**
 * Read the active simulation mode from URL/localStorage. URL `?adsim=…`
 * takes precedence over the persisted localStorage flag (sprint-16
 * §7.6). Unknown / missing values fall back to 'ok'.
 *
 * Safe to call during SSR / pre-mount: returns 'ok' when `window`
 * is unavailable.
 */
export function readAdSimMode(): AdSimMode {
  if (typeof window === 'undefined') return 'ok';
  // 1. URL query (transient override).
  try {
    const u = new URL(window.location.href);
    const q = u.searchParams.get('adsim');
    if (q === 'fail' || q === 'timeout' || q === 'slow' || q === 'ok') {
      return q;
    }
  } catch {
    /* swallow — fall through to storage */
  }
  // 2. localStorage (persisted, set via Settings Section G).
  try {
    const stored = window.localStorage.getItem(AD_SIM_STORAGE_KEY);
    if (stored === 'fail' || stored === 'timeout' || stored === 'slow') {
      return stored;
    }
  } catch {
    /* swallow */
  }
  return 'ok';
}

type Handler = (event: AdProviderEvent) => void;

/**
 * Dummy ad provider. Construction does NOT begin loading; `load()`
 * must be called explicitly. That keeps construction side-effect-free
 * for tests.
 *
 * The mode is captured at construction time so a Section-G click that
 * mutates localStorage mid-playback doesn't leak into the current
 * provider instance — it takes effect on the next AdScreen mount.
 */
export class DummyAdProvider implements AdProvider {
  readonly totalDurationSec = TOTAL_DURATION_SEC;
  readonly skipUnlockSec = SKIP_UNLOCK_SEC;

  private readonly mode: AdSimMode;
  private readonly handlers = new Set<Handler>();
  /** Timer for the load delay (ok / slow / fail). Cleared on cancel. */
  private loadTimer: ReturnType<typeof setTimeout> | null = null;
  /** Interval for playback progress ticks. Cleared on cancel/completed. */
  private playInterval: ReturnType<typeof setInterval> | null = null;
  /** True once cancel() has been invoked; suppresses any in-flight emits. */
  private cancelled = false;
  /** Elapsed seconds of in-flight playback. Reset by start(). */
  private elapsedSec = 0;

  constructor(mode: AdSimMode = readAdSimMode()) {
    this.mode = mode;
  }

  /** Active simulation mode (mostly for tests / debugging). */
  getMode(): AdSimMode {
    return this.mode;
  }

  load(_opts: { timeoutMs: number }): Promise<void> {
    // Note: the timeoutMs parameter is informational. The UI side owns
    // the actual timeout (it knows the loading-slow / load-timeout
    // staging). A real SDK would honour this; the dummy provider's job
    // is to produce a deterministic event stream per `mode`.
    void _opts;
    return new Promise<void>((resolve) => {
      if (this.cancelled) {
        resolve();
        return;
      }
      const finalize = () => {
        resolve();
      };
      switch (this.mode) {
        case 'ok':
          this.loadTimer = setTimeout(() => {
            if (this.cancelled) {
              finalize();
              return;
            }
            this.emit({ type: 'loaded' });
            finalize();
          }, LOAD_OK_MS);
          break;
        case 'slow':
          this.loadTimer = setTimeout(() => {
            if (this.cancelled) {
              finalize();
              return;
            }
            this.emit({ type: 'loaded' });
            finalize();
          }, LOAD_SLOW_MS);
          break;
        case 'fail':
          this.loadTimer = setTimeout(() => {
            if (this.cancelled) {
              finalize();
              return;
            }
            this.emit({ type: 'error', reason: 'no-fill' });
            finalize();
          }, LOAD_FAIL_MS);
          break;
        case 'timeout':
          // Intentionally never resolve via emit; UI side owns the
          // timeout. We still resolve the promise after a long delay
          // so any awaiter (none today) doesn't dangle forever in
          // tests. cancel() will clear it before that fires.
          this.loadTimer = setTimeout(() => {
            finalize();
          }, 30_000);
          break;
      }
    });
  }

  start(): void {
    if (this.cancelled) return;
    if (this.playInterval !== null) return; // already started — idempotent
    this.elapsedSec = 0;
    // Emit an initial 0-sec progress so the UI's progressbar shows 0:00
    // immediately rather than blanking until the first tick.
    this.emit({ type: 'progress', elapsedSec: 0, totalSec: TOTAL_DURATION_SEC });
    this.playInterval = setInterval(() => {
      if (this.cancelled) return;
      this.elapsedSec += 1;
      if (this.elapsedSec >= TOTAL_DURATION_SEC) {
        this.emit({
          type: 'progress',
          elapsedSec: TOTAL_DURATION_SEC,
          totalSec: TOTAL_DURATION_SEC,
        });
        if (this.playInterval !== null) {
          clearInterval(this.playInterval);
          this.playInterval = null;
        }
        this.emit({ type: 'completed' });
        return;
      }
      this.emit({
        type: 'progress',
        elapsedSec: this.elapsedSec,
        totalSec: TOTAL_DURATION_SEC,
      });
    }, PROGRESS_TICK_MS);
  }

  cancel(): void {
    this.cancelled = true;
    if (this.loadTimer !== null) {
      clearTimeout(this.loadTimer);
      this.loadTimer = null;
    }
    if (this.playInterval !== null) {
      clearInterval(this.playInterval);
      this.playInterval = null;
    }
    // Drop subscribers so any GC-pinned closures are released. The UI
    // already unsubscribes via the returned function; this is belt-and-
    // braces.
    this.handlers.clear();
  }

  onEvent(handler: Handler): () => void {
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }

  /** Internal: dispatch an event to every subscriber, no-op after cancel. */
  private emit(event: AdProviderEvent): void {
    if (this.cancelled) return;
    // Snapshot to avoid mutation-during-iteration if a handler unsubs.
    const snap = Array.from(this.handlers);
    for (const h of snap) {
      try {
        h(event);
      } catch {
        // Handlers throwing must not break sibling delivery.
      }
    }
  }
}

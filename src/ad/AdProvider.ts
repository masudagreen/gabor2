/**
 * Sprint 16 — Ad provider abstraction boundary.
 *
 * sprint-16/screens.md §4 establishes a thin interface between the UI
 * layer (AdScreen) and the actual ad-network SDK. The interface is the
 * single point UI components depend on; specific implementations
 * (DummyAdProvider in this sprint, RealAdProvider for production) plug
 * in via `getAdProvider()`.
 *
 *  Dependency direction:
 *
 *      UI (AdScreen)  →  AdProvider interface  ←  DummyAdProvider
 *                                              ←  (future) RealAdProvider
 *
 * The UI never imports a concrete implementation directly; it goes
 * through `getAdProvider()`. Swapping the production implementation in
 * is therefore a one-file change with no UI churn (sprint-16 §16.1).
 *
 * Lifecycle (screens.md §4.2):
 *   1. UI calls `provider.load({ timeoutMs })`. Errors and successes are
 *      both delivered via `onEvent`, never via promise rejection — that
 *      keeps the UI's state machine flat.
 *   2. On 'loaded', UI calls `provider.start()` to begin playback.
 *   3. The provider emits 'progress' (≈1Hz) until 'completed' (30s).
 *   4. UI may call `provider.cancel()` at any time (cleanup, skip is
 *      handled UI-side and does not cancel — see screens.md §5.5).
 *   5. `cancel()` is idempotent; multiple calls are safe.
 *
 * `cancel()` MUST NOT trigger any further events from the provider.
 * That guarantees the UI's `useEffect` cleanup is sufficient to stop
 * the state machine from receiving stale events post-unmount.
 */

/**
 * Events emitted by an AdProvider. Discriminated union; `type` selects
 * the shape. UI code dispatches on `event.type` in a single switch.
 *
 *  - 'loaded'    : the provider is ready to play. UI transitions
 *                  loading → playing.
 *  - 'progress'  : playback heartbeat. UI updates the progress track.
 *                  Emitted with `elapsedSec` ∈ [0, totalSec].
 *  - 'completed' : playback finished naturally (timer ran out). UI
 *                  transitions playing → completed → consumeAdFlag.
 *  - 'error'     : ad load failed. UI transitions to load-failed and
 *                  does NOT consume the flag (next launch retries).
 *
 * `error.reason` is informational; UI does not branch on it in
 * Sprint 16 (all reasons render identical UI). Keeping the field lets
 * RealAdProvider report richer telemetry without schema churn.
 */
export type AdProviderEvent =
  | { type: 'loaded' }
  | { type: 'progress'; elapsedSec: number; totalSec: number }
  | { type: 'completed' }
  | { type: 'error'; reason: 'no-fill' | 'network' | 'unknown' };

/**
 * The contract every ad-network adapter implements.
 *
 * Implementations of `AdProvider` MUST:
 *   - emit at most one 'loaded' before any 'progress'
 *   - emit at most one 'completed' OR 'error', and never both
 *   - stop emitting events after `cancel()` is called
 *   - tolerate multiple `onEvent` subscribers (a single subscriber is
 *     enough for Sprint 16's use case but the contract is open).
 */
export interface AdProvider {
  /**
   * Begin loading an ad creative. Returns a Promise that resolves
   * after the load attempt finishes (regardless of success/failure).
   * Error/success status is delivered via `onEvent`.
   */
  load(opts: { timeoutMs: number }): Promise<void>;

  /**
   * Begin playback of a previously-loaded ad. UI must call this only
   * after receiving an 'loaded' event. Behaviour when called before
   * load is implementation-defined; DummyAdProvider falls back to
   * starting from 0 immediately.
   */
  start(): void;

  /**
   * Release any internal timers / subscriptions. Idempotent. Does NOT
   * emit any further events. UI calls this from `useEffect` cleanup;
   * no flag consumption happens here.
   */
  cancel(): void;

  /**
   * Subscribe to provider events. Returns an unsubscribe function.
   * Multiple subscriptions are allowed; the provider invokes every
   * subscriber on every emit.
   */
  onEvent(handler: (event: AdProviderEvent) => void): () => void;

  /**
   * Total ad playback duration in seconds (Sprint 16 fixed at 30 per
   * spec §機能13/§機能14). `progress.totalSec` echoes this value.
   */
  readonly totalDurationSec: number;

  /**
   * Number of seconds the user must watch before the skip button
   * becomes enabled. Sprint 16 fixes this at 5; production SDKs
   * may negotiate it dynamically (sprint-16 §5.5).
   */
  readonly skipUnlockSec: number;
}

/**
 * Sprint 16 — DummyAdProvider simulation knobs.
 *
 * Selected by URL query (`?adsim=fail|timeout|slow|ok`) or by
 * `localStorage.gaborquest:adsim`. URL takes precedence when both are
 * set (sprint-16 §7.6).
 *
 *  - 'ok'      : 800ms load → 30s playback → completed. Default path.
 *  - 'slow'    : 6000ms load → playback. Triggers loading-slow spinner
 *                (5s threshold) for ~1s before transitioning.
 *  - 'fail'    : 1500ms → emit 'error'. Drives the load-failed UI path.
 *  - 'timeout' : never emit anything. UI's 10s timeout takes over and
 *                drives the load-timeout UI path.
 */
export type AdSimMode = 'ok' | 'slow' | 'fail' | 'timeout';

/** Sprint 16 — localStorage key for adsim selection. Keep in sync with
 *  SettingsScreen Section G test actions (sprint-16 §7.5). */
export const AD_SIM_STORAGE_KEY = 'gaborquest:adsim';

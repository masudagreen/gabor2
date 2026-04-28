/**
 * Thin wrapper over `navigator.vibrate`. Returns a no-op on platforms that
 * don't expose the API (iOS Safari, desktop browsers without the Vibration
 * API). Per docs/design/system.md §5.3 the absence of haptic feedback
 * degrades gracefully to visual-only — no error surfaces to the user.
 */

export type VibrationPattern = number | number[];

export function vibrate(pattern: VibrationPattern): boolean {
  if (typeof navigator === 'undefined') return false;
  const fn = (navigator as Navigator & { vibrate?: (p: VibrationPattern) => boolean }).vibrate;
  if (typeof fn !== 'function') return false;
  try {
    // The official typings expect `number | number[]` but the actual runtime
    // accepts both; `as never` lets us forward our union without lying about
    // its shape elsewhere.
    return fn.call(navigator, pattern as never);
  } catch {
    // Some platforms throw if called from a non-user-gesture context; the
    // visual feedback still fires regardless so we swallow the error.
    return false;
  }
}

/** Sprint 1 vibration patterns, mirroring system.md §5.3. */
export const VIBE_CORRECT: VibrationPattern = 15;
export const VIBE_INCORRECT: VibrationPattern = [10, 30, 10];
export const VIBE_ROUND_CLEAR: VibrationPattern = [20, 40, 20];
export const VIBE_TIMER_END: VibrationPattern = [30, 60, 30];

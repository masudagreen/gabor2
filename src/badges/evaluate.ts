/**
 * Sprint 10 — bridge between session completion and badge unlocking.
 *
 * `evaluateBadges` is pure: it takes the post-completion `state` and the
 * StoredSession that just ended, runs every badge predicate that hasn't
 * been unlocked yet, and returns a tuple of:
 *
 *   - the patched `unlocked` hash (NEW reference iff any badge was added,
 *     otherwise the same reference as `state.badges.unlocked` so callers
 *     can shallow-compare and skip the setState batch),
 *   - the list of newly-unlocked BadgeDef entries in master-data order
 *     (consumed by Completed screen for BadgeUnlockToast +
 *     LegendaryBadgeUnlockCelebration).
 *
 * The function never throws and never reads from storage / Date.now —
 * `unlockedAt` is taken from the session's `endedAt` field (so unlock
 * timestamps line up with session timestamps in tests and DevTools).
 *
 * Aborted sessions: the caller is responsible for skipping the call.
 * However, as a defensive belt-and-braces measure, when
 * `justCompletedSession.completed === false` we early-return with
 * no changes (per screens.md sprint-10 §4.1).
 */

import { BADGES, type BadgeDef } from './master';
import type { PersistedState, StoredBadges, StoredSession } from '../storage/schema';

export type EvaluateBadgesResult = {
  /** Patched `unlocked` hash. Same reference as input when nothing changed. */
  unlocked: StoredBadges['unlocked'];
  /** Badges that were just unlocked, in master-data order. Empty when nothing changed. */
  newlyUnlocked: readonly BadgeDef[];
};

export function evaluateBadges(
  state: PersistedState,
  justCompletedSession: StoredSession,
): EvaluateBadgesResult {
  // Defensive: aborted runs never unlock badges. The Sprint 8 streak rule
  // and the screens.md sprint-10 §4.1 contract both require this.
  if (!justCompletedSession.completed) {
    return { unlocked: state.badges.unlocked, newlyUnlocked: [] };
  }

  const unlockedNow = state.badges.unlocked;
  const unlockedAt = justCompletedSession.endedAt;
  const sessionId = justCompletedSession.id;

  let patchedUnlocked: StoredBadges['unlocked'] | null = null;
  const newlyUnlocked: BadgeDef[] = [];

  for (const def of BADGES) {
    if (unlockedNow[def.id]) continue; // already earned, never re-evaluate
    let isNowUnlocked = false;
    try {
      isNowUnlocked = def.predicate(state, justCompletedSession);
    } catch {
      // A predicate threw — treat as "not unlocked" rather than crashing
      // the post-session pipeline. This shouldn't happen with the master
      // data that ships in Sprint 10.
      isNowUnlocked = false;
    }
    if (!isNowUnlocked) continue;

    if (patchedUnlocked === null) {
      patchedUnlocked = { ...unlockedNow };
    }
    patchedUnlocked[def.id] = { unlockedAt, sessionId };
    newlyUnlocked.push(def);
  }

  if (patchedUnlocked === null) {
    return { unlocked: unlockedNow, newlyUnlocked: [] };
  }
  return { unlocked: patchedUnlocked, newlyUnlocked };
}

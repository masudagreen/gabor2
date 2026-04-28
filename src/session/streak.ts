/**
 * Sprint 8: streak (連続記録) update + display logic.
 *
 * Pure functions — no React, no storage, no Date.now() side reads. Callers
 * (App.tsx for write, HomeScreen for display) pass `now` explicitly.
 *
 * Two main APIs:
 *
 *  - computeNextStreak(prev, todayLocal, completed)
 *      Pure transition. Returns the next StoredStreak shape and a milestone
 *      number (or null) for the celebration overlay decision. Callers pass
 *      `prev` from PersistedState.streak and `todayLocal` from
 *      `toLocalDateKey(now)`.
 *
 *  - getDisplayedStreak(state, now)
 *      Read-side projection used on the Home screen. Returns 0 once the
 *      user has missed two days in a row (diff >= 2 from lastTrainedDate)
 *      WITHOUT mutating the persisted value. The persisted `current` is
 *      reset to 1 only when the user actually completes a new session
 *      (handled by computeNextStreak, not here). This is screens.md §3.4 —
 *      "永続値と表示値の乖離は意図的".
 *
 * Date math is done by parsing "YYYY-MM-DD" into UTC noon Date objects and
 * subtracting milliseconds. UTC-noon avoids any DST half-day rounding while
 * still preserving full local-day distance (the year/month/day were already
 * normalised at write time).
 */

import type { StoredStreak, PersistedState } from '../storage/schema';

/** Local-date key matching src/session/aggregations.ts:localDateKey. Repeated
 *  here so the streak module is self-contained for unit testing. */
export function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parse "YYYY-MM-DD" into a UTC-noon Date. Returns null on a malformed
 *  string. UTC-noon is used so a subsequent (utcA - utcB) / 86400000 yields
 *  an integer day count regardless of DST. */
function parseLocalDateKeyToUtcNoon(key: string): Date | null {
  // Match `YYYY-MM-DD` strictly. Anything else (legacy ISO timestamps, junk)
  // is treated as parse failure rather than silently leaning on Date's
  // permissive parser.
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  if (!Number.isFinite(y) || !Number.isFinite(mo) || !Number.isFinite(d)) return null;
  // Sanity bounds: reject 2000-01-99 → just because Date.UTC rolls over.
  if (mo < 0 || mo > 11 || d < 1 || d > 31) return null;
  const t = Date.UTC(y, mo, d, 12, 0, 0, 0);
  if (Number.isNaN(t)) return null;
  return new Date(t);
}

/** Whole-day difference between two YYYY-MM-DD strings (b - a, in days).
 *  Returns null when either input is malformed. Negative values mean `b`
 *  is earlier than `a`. */
export function diffDays(a: string, b: string): number | null {
  const da = parseLocalDateKeyToUtcNoon(a);
  const db = parseLocalDateKeyToUtcNoon(b);
  if (!da || !db) return null;
  const ms = db.getTime() - da.getTime();
  // Round to integer to defend against any microscopic FP slop. UTC-noon
  // means there's no DST drift in the first place, but rounding is cheap.
  return Math.round(ms / 86_400_000);
}

/** Streak milestones that trigger the celebration overlay. Order matters
 *  for `detectMilestone` — keep ascending. screens.md §5.1. */
export const STREAK_MILESTONES: readonly number[] = [7, 14, 30, 50, 100, 365];

/** Returns the milestone number when `current` JUST became one of the
 *  configured values (diff between `prevCurrent` and `current` includes a
 *  milestone), AND the same milestone hasn't been celebrated already.
 *  Returns null otherwise. */
function detectMilestone(
  prevCurrent: number,
  newCurrent: number,
  lastSeenAt: number | null,
): number | null {
  // Streaks only ever advance by +1 in computeNextStreak (or reset to 1),
  // but the range check makes the function defensive against future call
  // paths that might bump multiple days at once.
  for (const m of STREAK_MILESTONES) {
    if (prevCurrent < m && newCurrent >= m) {
      if (lastSeenAt === m) return null;
      return m;
    }
  }
  return null;
}

export type ComputeNextStreakInput = {
  prev: StoredStreak;
  /** Today as YYYY-MM-DD in the device's local timezone. */
  todayLocal: string;
  /** Whether the just-finished session was completed (time-up).
   *  Aborted runs don't bump the streak (spec §機能5: "1日に1セッション以上**完了**"). */
  completed: boolean;
};

export type ComputeNextStreakResult = {
  next: StoredStreak;
  /** The freshly-hit milestone, or null. Callers fire the celebration
   *  overlay when this is non-null and persist `lastMilestoneSeenAt = milestone`
   *  ONCE the overlay finishes. */
  milestone: number | null;
  /** Branch the caller can introspect (used by Completed screen to choose
   *  StreakRow vs StreakRestartCard vs neither). */
  branch:
    | 'first' // last === null, current 0 → 1
    | 'increment' // diff = 1, current += 1
    | 'sameDay' // diff = 0, no-op
    | 'restart' // diff >= 2, current → 1
    | 'aborted' // session.completed === false, no-op
    | 'invalid'; // malformed lastTrainedDate (treated as same as 'first')
};

/**
 * Pure transition for the streak slice. The caller is responsible for
 * persisting `result.next` (replacing `state.streak`) and, separately,
 * for setting `lastMilestoneSeenAt = result.milestone` AFTER the
 * StreakMilestoneCelebration finishes (or is dismissed).
 */
export function computeNextStreak(input: ComputeNextStreakInput): ComputeNextStreakResult {
  const { prev, todayLocal, completed } = input;

  if (!completed) {
    return { next: prev, milestone: null, branch: 'aborted' };
  }

  const last = prev.lastTrainedDate;

  // First-ever session.
  if (last === null) {
    const next: StoredStreak = {
      current: 1,
      longest: Math.max(prev.longest, 1),
      lastTrainedDate: todayLocal,
      lastMilestoneSeenAt: prev.lastMilestoneSeenAt,
    };
    const milestone = detectMilestone(prev.current, next.current, next.lastMilestoneSeenAt);
    return { next, milestone, branch: 'first' };
  }

  const d = diffDays(last, todayLocal);
  if (d === null) {
    // Defensive: a malformed lastTrainedDate is treated as if there was no
    // record (start fresh). This shouldn't happen because mergeWithDefaults
    // only stores YYYY-MM-DD, but the contract is "never throw".
    const next: StoredStreak = {
      current: 1,
      longest: Math.max(prev.longest, 1),
      lastTrainedDate: todayLocal,
      lastMilestoneSeenAt: null,
    };
    const milestone = detectMilestone(prev.current, next.current, next.lastMilestoneSeenAt);
    return { next, milestone, branch: 'invalid' };
  }

  if (d <= 0) {
    // Same day — or, defensively, the device clock moved backwards.
    // Keep everything as-is. screens.md §3.2: same-day 2nd run early-return.
    return { next: prev, milestone: null, branch: 'sameDay' };
  }

  if (d === 1) {
    const newCurrent = prev.current + 1;
    const next: StoredStreak = {
      current: newCurrent,
      longest: Math.max(prev.longest, newCurrent),
      lastTrainedDate: todayLocal,
      lastMilestoneSeenAt: prev.lastMilestoneSeenAt,
    };
    const milestone = detectMilestone(prev.current, newCurrent, next.lastMilestoneSeenAt);
    return { next, milestone, branch: 'increment' };
  }

  // diff >= 2 → broken. Reset to 1, reset lastMilestoneSeenAt so the user
  // can re-celebrate the same milestone after a clean re-run.
  const next: StoredStreak = {
    current: 1,
    longest: Math.max(prev.longest, 1),
    lastTrainedDate: todayLocal,
    lastMilestoneSeenAt: null,
  };
  const milestone = detectMilestone(0, 1, null); // 1 < any milestone → always null
  return { next, milestone, branch: 'restart' };
}

/**
 * Read-side: the streak count to *display* on the Home screen.
 *
 *  - If lastTrainedDate is null → 0 (the user has never trained).
 *  - If today (diff = 0) or yesterday (diff = 1) → return persisted current.
 *    The "yesterday" grace day is per screens.md §3.4: "翌日は維持表示".
 *  - Otherwise (diff >= 2 or invalid) → 0 (the streak is broken; the
 *    persisted value is preserved until the user trains again, at which
 *    point computeNextStreak will reset it).
 *
 * This is read-only — no mutation, no IO.
 */
export function getDisplayedStreak(state: PersistedState, now: Date): number {
  const last = state.streak.lastTrainedDate;
  if (last === null) return 0;
  const today = toLocalDateKey(now);
  const d = diffDays(last, today);
  if (d === null) return 0;
  if (d <= 1 && d >= 0) return state.streak.current;
  // d < 0 (clock skew) or d >= 2 (broken)
  return 0;
}

/** True iff the user trained today (used for selecting the milestone
 *  badge variant on the Home screen). */
export function isTrainedToday(state: PersistedState, now: Date): boolean {
  const last = state.streak.lastTrainedDate;
  if (last === null) return false;
  return last === toLocalDateKey(now);
}

/** Streak display variant for the Home screen. screens.md §4. */
export type StreakHomeVariant = 'zero' | 'active' | 'milestone';

export function selectStreakVariant(state: PersistedState, now: Date): StreakHomeVariant {
  const displayed = getDisplayedStreak(state, now);
  if (displayed === 0) return 'zero';
  // Milestone badge persists only on the day of achievement (diff=0 to
  // lastTrainedDate). screens.md §4.5: "当日内かつ節目であれば milestone".
  if (isTrainedToday(state, now) && STREAK_MILESTONES.includes(displayed)) {
    return 'milestone';
  }
  return 'active';
}

/** Subtitle text under StreakDisplay zero variant (Home screen).
 *  Returns the post-break wording when there's a non-null lastTrainedDate
 *  but the displayed streak has dropped to 0. screens.md §4.4. */
export function getZeroStreakSubText(state: PersistedState): string {
  if (state.streak.lastTrainedDate === null) return '今日からはじめよう';
  return '今日からまた、はじめよう';
}

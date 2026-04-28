/**
 * Build a StoredSession entry from a CompletedSession.
 *
 * Lives next to the storage layer (rather than in src/session/) because
 * the shape is dictated by the persistence schema, not by the runtime
 * domain types. The runtime CompletedSession may grow new fields without
 * forcing a schema bump as long as the persisted form stays stable.
 *
 * Sprint 9 additions:
 *   - StoredSession.stats now carries maxCombo / fullCleared / elapsedSec.
 *   - `updateBestScoresForLevel` replaces the old `updateBestScore`. It
 *     evaluates all 3 indicators (score / maxCombo / fastestClear) against
 *     the per-level bestScores hash and returns both the patched record
 *     AND a flag triple of which indicators were updated. The flags drive
 *     NewRecordBadge / NewRecordCelebration in CompletedScreen.
 */

import type { CompletedSession } from '../session/types';
import { computeScore } from '../session/score';
import {
  buildEmptyDifficultyRecords,
  type BestScoresAllModes,
  type BestScoresPerMode,
  type DifficultyRecords,
  type GameMode,
  type StoredAdResult,
  type StoredSession,
} from './schema';
import type { DifficultyLevel } from '../session/difficulty';

/** Sprint 9 default: the maximum number of rounds the player can enter in
 *  a single mode-A session. Reaching this AND running the timer out
 *  qualifies as a "full clear" and makes the session eligible for the
 *  fastestClear best record.
 *
 *  Sprint 12 introduces per-mode thresholds via {@link maxRoundsForMode}.
 *  Existing mode-A call sites that import this constant continue to work
 *  unchanged. */
export const MAX_ROUNDS_FOR_FULL_CLEAR = 5;

/** Sprint 12: per-mode "full clear" threshold (screens.md §3.3 / §6.3).
 *  Mode B's max round count is intentionally lower (3) because each round
 *  is a complete 8-pair board. Mode C is also 5 because rounds clear in
 *  rapid sequence. */
export function maxRoundsForMode(mode: GameMode): number {
  switch (mode) {
    case 'A':
      return MAX_ROUNDS_FOR_FULL_CLEAR;
    case 'B':
      return 3;
    case 'C':
      return 5;
  }
}

function shortRandomSuffix(): string {
  // 6 chars from base36 — collision-resistant enough for "user opens
  // 2 sessions in the same millisecond" which is impossible in practice.
  return Math.floor(Math.random() * 36 ** 6)
    .toString(36)
    .padStart(6, '0');
}

/**
 * Convert an in-flight session result into a persisted record.
 *
 * - `endedAt` is taken from `now` so the timestamp reflects when the
 *   session actually ended (not when it was started).
 * - `startedAt` is derived by subtracting elapsed seconds from `now`.
 * - Aborted runs are stored with `completed: false` per screens.md §3.4.
 * - Sprint 9: `stats.maxCombo` is taken from the runtime SessionStats.
 *   `fullCleared` is true iff completed AND roundsEntered ≥
 *   MAX_ROUNDS_FOR_FULL_CLEAR. `elapsedSec` is `result.elapsedSeconds`
 *   floored to an integer.
 */
export function buildStoredSession(result: CompletedSession, now: Date = new Date()): StoredSession {
  const endedAt = now;
  const startedAt = new Date(now.getTime() - result.elapsedSeconds * 1000);
  const total = result.stats.found + result.stats.incorrect;
  const accuracy = total === 0 ? 0 : result.stats.found / total;
  const id = `${startedAt.toISOString()}-${shortRandomSuffix()}`;
  const completed = result.outcome === 'time-up';
  // Sprint 12: per-mode full-clear threshold. Mode A keeps the Sprint 9
  // value (5); B = 3 (each round is a full 8-pair board); C = 5.
  const gameMode: GameMode = result.gameMode ?? 'A';
  const fullClearThreshold = maxRoundsForMode(gameMode);
  // Sprint 4: score is derived from the same inputs the result screen uses.
  // Sprint 12 (mode B / C): result.stats.score may already be populated by
  // the mode-specific runtime (e.g. mode B uses pair count + maxCombo). We
  // honour an explicit value when present and fall back to the Sprint 4
  // formula otherwise (mode A path).
  const score =
    typeof result.stats.score === 'number' && Number.isFinite(result.stats.score)
      ? Math.max(0, Math.floor(result.stats.score))
      : computeScore({
          found: result.stats.found,
          incorrect: result.stats.incorrect,
          rounds: result.stats.roundsEntered,
          level: result.level,
          remainingSec: Math.max(0, result.totalSeconds - result.elapsedSeconds),
          durationSec: result.totalSeconds,
          completed,
        });
  // Sprint 9: maxCombo from the runtime tracker; fullCleared and elapsedSec
  // computed here to keep the rule in one place.
  const maxCombo = Math.max(0, Math.floor(result.stats.maxCombo ?? 0));
  const elapsedSec = Math.max(0, Math.floor(result.elapsedSeconds));
  const fullCleared = completed && result.stats.roundsEntered >= fullClearThreshold;
  return {
    id,
    startedAt: startedAt.toISOString(),
    endedAt: endedAt.toISOString(),
    durationSec: result.elapsedSeconds,
    completed,
    level: result.level,
    mode: result.mode,
    gameMode,
    stats: {
      found: result.stats.found,
      incorrectTaps: result.stats.incorrect,
      rounds: result.stats.roundsEntered,
      accuracy,
      score,
      maxCombo,
      fullCleared,
      elapsedSec,
    },
  };
}

/** Increment the ad timer with a session's elapsed seconds, applying the
 *  "15 minute carry-over" rule from screens.md §3.5 and spec §機能13.
 *
 *  Returns a new `StoredAdTimer` rather than mutating the input. */
export function bumpAdTimer(
  current: { accumulatedSec: number; showAdOnNextLaunch: boolean; lastResetAt: string | null },
  addSec: number,
  now: Date = new Date(),
): { accumulatedSec: number; showAdOnNextLaunch: boolean; lastResetAt: string | null } {
  const safeAdd = Math.max(0, Math.floor(addSec));
  let acc = current.accumulatedSec + safeAdd;
  let show = current.showAdOnNextLaunch;
  let lastResetAt = current.lastResetAt;
  if (acc >= 900 && !show) {
    acc -= 900;
    show = true;
    lastResetAt = now.toISOString();
  }
  return { accumulatedSec: acc, showAdOnNextLaunch: show, lastResetAt };
}

/**
 * Sprint 15: consume the "show ad on next launch" flag after the ad
 * placeholder is dismissed.
 *
 * Only flips `showAdOnNextLaunch` to false; `accumulatedSec` and
 * `lastResetAt` are intentionally preserved. The carry-over remainder
 * (e.g. 18min usage → 3min residue stored on `accumulatedSec` after
 * `bumpAdTimer` flagged the 15min mark) MUST persist across the
 * consumption — otherwise spec §機能13「累積タイマーの剰余は次の15分カウントに
 * 引き継がれる」が破綻する。
 *
 * Idempotent: when `showAdOnNextLaunch` is already false the input is
 * returned unchanged (same reference), so callers can safely invoke this
 * twice without worry.
 */
export function consumeAdFlag(
  current: { accumulatedSec: number; showAdOnNextLaunch: boolean; lastResetAt: string | null },
): { accumulatedSec: number; showAdOnNextLaunch: boolean; lastResetAt: string | null } {
  if (!current.showAdOnNextLaunch) return current;
  return {
    accumulatedSec: current.accumulatedSec,
    showAdOnNextLaunch: false,
    lastResetAt: current.lastResetAt,
  };
}

/**
 * Sprint 16: record the resolution of an AdPlaceholderScreen exit into
 * the persisted `adLastResult` slot.
 *
 * Single-slot — replaces (not appends) the previous result. SettingsScreen
 * Section G's AdResultStatusRow surfaces this for developer/QA visibility.
 *
 * Critically, `recordAdResult` is **independent of `consumeAdFlag`**:
 *   - `'completed'` → caller invokes both consumeAdFlag AND recordAdResult.
 *   - `'failed'`    → caller invokes ONLY recordAdResult (flag persists).
 *   - `'timeout'`   → caller invokes ONLY recordAdResult (flag persists).
 *
 * That separation enforces sprint-16 screens.md §3 / §13.2 invariant
 * "consumeAdFlag is called only on the playing → completed path".
 */
export function recordAdResult(
  result: 'completed' | 'failed' | 'timeout',
  now: Date = new Date(),
): StoredAdResult {
  return { result, occurredAt: now.toISOString() };
}

/** Compare two ISO timestamps by their *local* date portion (YYYY-MM-DD). */
export function isSameLocalDay(isoA: string | null, now: Date = new Date()): boolean {
  if (!isoA) return false;
  const a = new Date(isoA);
  if (Number.isNaN(a.getTime())) return false;
  return (
    a.getFullYear() === now.getFullYear() &&
    a.getMonth() === now.getMonth() &&
    a.getDate() === now.getDate()
  );
}

/**
 * Sprint 9: which indicators were just updated. Drives NewRecordBadge
 * (one per true) and NewRecordCelebration (representative one per §6.5).
 *
 * The `*-first` distinction (was the previous value null?) is captured
 * separately so the UI can pick the correct copy ("初ベスト" vs
 * "ベスト更新").
 */
export type NewRecordFlags = {
  score: 'updated' | 'first' | null;
  maxCombo: 'updated' | 'first' | null;
  fastestClear: 'updated' | 'first' | null;
};

export type NewRecordPreviousValues = {
  /** Previous value before the update; null if not updated, or first record. */
  scorePrev: number | null;
  comboPrev: number | null;
  fastestPrev: number | null;
};

export type BestScoresUpdateResult = {
  /** Patched bestScores hash (full structure with all 3 modes × 5 levels),
   *  or null if no indicator was updated. Callers may keep the previous
   *  reference when the patch is null. */
  patch: BestScoresAllModes | null;
  flags: NewRecordFlags;
  previous: NewRecordPreviousValues;
};

/**
 * Sprint 9: decide which of (score / maxCombo / fastestClear) just beat
 * the recorded best for the session's difficulty.
 *
 * Rules (per sprint-9/screens.md §4):
 *   - aborted runs are NEVER eligible for any indicator (公平性).
 *   - score: strict-greater-than the existing value (ties don't update,
 *            avoiding celebration fatigue).
 *   - maxCombo: same — strict-greater-than. Combo of 0 still updates a
 *            null record (counts as the "first" record).
 *   - fastestClear: ONLY when the session is completed AND fullCleared.
 *            Comparison is strict-less-than against the existing
 *            `seconds`. The session's elapsedSec must be > 0.
 *   - The "first" sub-flag is set when the previous value was null.
 *
 * Returns the patched bestScores hash + the flag triple. When no
 * indicator changed, `patch` is null so callers can keep their previous
 * reference (and skip the celebration).
 */
export function updateBestScoresForLevel(
  current: BestScoresAllModes,
  candidate: {
    /** Sprint 12: which game mode the session was played in. Defaults to
     *  "A" so legacy callers (that don't yet pass the field) keep working. */
    gameMode?: GameMode;
    level: DifficultyLevel;
    score: number;
    maxCombo: number;
    fullCleared: boolean;
    elapsedSec: number;
    completed: boolean;
    sessionId: string | null;
  },
  now: Date = new Date(),
): BestScoresUpdateResult {
  const flags: NewRecordFlags = { score: null, maxCombo: null, fastestClear: null };
  const previous: NewRecordPreviousValues = { scorePrev: null, comboPrev: null, fastestPrev: null };

  if (!candidate.completed) {
    return { patch: null, flags, previous };
  }

  const gameMode: GameMode = candidate.gameMode ?? 'A';
  const lvl = candidate.level;
  const perMode: BestScoresPerMode = current[gameMode];
  const cur: DifficultyRecords = perMode[lvl] ?? buildEmptyDifficultyRecords();
  const next: DifficultyRecords = {
    score: cur.score,
    maxCombo: cur.maxCombo,
    fastestClear: cur.fastestClear,
  };
  const at = now.toISOString();
  let anyChanged = false;

  // === score ===
  // Strict ">" only — ties don't fire celebrations.
  if (candidate.score > 0 && (cur.score.value === null || candidate.score > cur.score.value)) {
    previous.scorePrev = cur.score.value;
    flags.score = cur.score.value === null ? 'first' : 'updated';
    next.score = { value: candidate.score, achievedAt: at, sessionId: candidate.sessionId };
    anyChanged = true;
  }

  // === maxCombo ===
  // We allow combo === 0 to qualify only as a "first" record (better than
  // forever-null). Subsequent updates require strict ">". This matches the
  // designer note: "first record always counts as a new record" while
  // also avoiding endless 0-combo notifications on no-tap sessions.
  const combo = Math.max(0, Math.floor(candidate.maxCombo));
  if (cur.maxCombo.value === null && combo > 0) {
    previous.comboPrev = null;
    flags.maxCombo = 'first';
    next.maxCombo = { value: combo, achievedAt: at, sessionId: candidate.sessionId };
    anyChanged = true;
  } else if (cur.maxCombo.value !== null && combo > cur.maxCombo.value) {
    previous.comboPrev = cur.maxCombo.value;
    flags.maxCombo = 'updated';
    next.maxCombo = { value: combo, achievedAt: at, sessionId: candidate.sessionId };
    anyChanged = true;
  }

  // === fastestClear ===
  // Only eligible when the session was a full clear AND elapsedSec > 0.
  if (candidate.fullCleared && candidate.elapsedSec > 0) {
    const elapsed = Math.max(1, Math.floor(candidate.elapsedSec));
    if (cur.fastestClear.seconds === null) {
      previous.fastestPrev = null;
      flags.fastestClear = 'first';
      next.fastestClear = { seconds: elapsed, achievedAt: at, sessionId: candidate.sessionId };
      anyChanged = true;
    } else if (elapsed < cur.fastestClear.seconds) {
      previous.fastestPrev = cur.fastestClear.seconds;
      flags.fastestClear = 'updated';
      next.fastestClear = { seconds: elapsed, achievedAt: at, sessionId: candidate.sessionId };
      anyChanged = true;
    }
  }

  if (!anyChanged) {
    return { patch: null, flags, previous };
  }

  // Patch only the (mode, level) cell that changed; keep object identity
  // for the other modes/levels so consumers using shallow equality aren't
  // surprised.
  const nextPerMode: BestScoresPerMode = { ...perMode, [lvl]: next };
  const patch: BestScoresAllModes = { ...current, [gameMode]: nextPerMode };
  return { patch, flags, previous };
}

/**
 * Sprint 9: derived value for HomeMicroStat `best-score` tile. Returns
 * the highest `score.value` across all 5 difficulties (so the home tile
 * surfaces the user's best ever score regardless of which level it
 * happened on), or null when no level has a score yet.
 *
 * Sprint 12: this function operates on a single mode's per-level shape
 * (BestScoresPerMode). Call sites should pass `bestScores[currentMode]`
 * to scope the home tile to the current mode (Sprint 12 §9.2).
 */
export function getDisplayedBestScore(perMode: BestScoresPerMode): number | null {
  let best: number | null = null;
  for (const lvl of [1, 2, 3, 4, 5] as const) {
    const v = perMode[lvl]?.score.value;
    if (typeof v === 'number' && (best === null || v > best)) {
      best = v;
    }
  }
  return best;
}

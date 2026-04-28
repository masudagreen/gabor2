/**
 * Sprint 4: session score calculation.
 *
 * Source of truth: docs/design/sprints/sprint-4/screens.md §7.
 *
 *   score = max(
 *     0,
 *     found * BASE_PER_FIND
 *       - incorrect * PENALTY_PER_INCORRECT
 *       + roundBonus(rounds)
 *       + difficultyBonus(level)
 *       + timeBonus(remainingSec, durationSec, completed)
 *   )
 *
 *  - completed (time-up) sessions get the time bonus.
 *  - aborted sessions skip the time bonus (per §7.2) but still earn
 *    base/round/level points so users see *some* number on the screen.
 *  - all coefficients are kept here as named constants so Sprint 9
 *    (high-score features) can extend them without grepping the codebase.
 */
import type { DifficultyLevel } from './difficulty';

/** Per-target-found base points. */
export const BASE_PER_FIND = 10;
/** Per-incorrect-tap penalty. Tuned to be 1/5 of BASE so misclicks
 *  feel discouraged but never crater the score. */
export const PENALTY_PER_INCORRECT = 2;
/** Each cleared *additional* round (beyond the first) earns this much. */
export const ROUND_BONUS_PER_EXTRA = 20;
/** Each level above 1 earns this much (Lv1=0, Lv5=60). */
export const DIFFICULTY_BONUS_PER_LEVEL = 15;
/** Maximum time bonus on a perfect ratio (remaining/duration = 1.0). */
export const TIME_BONUS_MAX = 30;

export type ScoreInput = {
  found: number;
  incorrect: number;
  /**
   * Number of rounds the player *entered*. The first round is "free",
   * rounds 2..N each contribute ROUND_BONUS_PER_EXTRA. Mirrors the §7.1
   * formula `(rounds - 1) * 20`.
   */
  rounds: number;
  level: DifficultyLevel;
  /** Seconds remaining when the session ended. 0 for aborted runs that
   *  haven't started a fresh round, the timer's `remaining` for time-up. */
  remainingSec: number;
  /** Total session length (e.g. 180 for the 3-minute default). */
  durationSec: number;
  /** True when the timer ran out naturally; false for aborts. Drives the
   *  time-bonus toggle per §7.2. */
  completed: boolean;
};

export type ScoreBreakdown = {
  base: number;
  penalty: number;
  roundBonus: number;
  difficultyBonus: number;
  timeBonus: number;
  total: number;
};

/** Compute every component independently so the UI / tests can inspect
 *  the individual contributions if needed. */
export function computeScoreBreakdown(input: ScoreInput): ScoreBreakdown {
  const found = Math.max(0, Math.floor(input.found));
  const incorrect = Math.max(0, Math.floor(input.incorrect));
  const rounds = Math.max(0, Math.floor(input.rounds));
  const level = input.level;
  const remainingSec = Math.max(0, input.remainingSec);
  const durationSec = Math.max(0, input.durationSec);

  const base = found * BASE_PER_FIND;
  const penalty = incorrect * PENALTY_PER_INCORRECT;
  // (rounds - 1) for entered rounds beyond the first; clamp at 0 in case
  // a session ends before round 1 fully starts (defensive).
  const roundBonus = Math.max(0, (rounds - 1) * ROUND_BONUS_PER_EXTRA);
  const difficultyBonus = (level - 1) * DIFFICULTY_BONUS_PER_LEVEL;
  let timeBonus = 0;
  if (input.completed && durationSec > 0) {
    const ratio = Math.min(1, remainingSec / durationSec);
    timeBonus = Math.floor(ratio * TIME_BONUS_MAX);
  }
  const raw = base - penalty + roundBonus + difficultyBonus + timeBonus;
  const total = Math.max(0, raw);
  return { base, penalty, roundBonus, difficultyBonus, timeBonus, total };
}

/** Convenience: just the integer score. */
export function computeScore(input: ScoreInput): number {
  return computeScoreBreakdown(input).total;
}

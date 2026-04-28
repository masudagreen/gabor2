/**
 * Difficulty domain logic for Sprint 2.
 *
 * Source of truth for:
 *   - The 5 difficulty levels and their physical Gabor parameters
 *     (from docs/design/system.md §9.1 — Polat et al. 2012-aligned).
 *   - The user-facing state shape (auto / fixed; current level).
 *   - The pure judgement rule that computes the *next* session's level
 *     given the current state and the just-completed session's accuracy
 *     (from docs/design/sprints/sprint-2/screens.md §6 table).
 *
 * Sprint 2 keeps this state in memory only; Sprint 3 will swap the
 * in-memory store for localStorage. Keeping the shape and the pure
 * functions in one module makes that swap a 1-file change.
 */

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

/** "auto" = follow the +1/-1 rule based on accuracy.
 *  "fixed" = stay at `level` regardless of performance. */
export type DifficultyMode = 'auto' | 'fixed';

export type DifficultyState = {
  mode: DifficultyMode;
  /** Current level: in auto mode this is the level the *next* session uses. */
  level: DifficultyLevel;
  /** Whether the user has completed at least one session yet. Used to
   *  suppress DifficultyChangeToast when there is no history. */
  hasCompletedSession: boolean;
};

/** Default state for a brand new user (no history). Per screens.md §9
 *  "初回セッションで履歴がない (正答率 = N/A)" → start in auto / Lv 2. */
export const INITIAL_DIFFICULTY_STATE: DifficultyState = {
  mode: 'auto',
  level: 2,
  hasCompletedSession: false,
};

/** Physical Gabor parameters per level. The numeric values here match
 *  system.md §9.1 verbatim (cycles ≈ cpd at the spec'd patch size & viewing
 *  distance; cf. design notes on cpd approximation). */
export type LevelParams = {
  /** Cycles per canvas width — the painter converts to radians/px. */
  cycles: number;
  /** Peak contrast in [0, 1]. */
  contrast: number;
  /** Gaussian envelope σ as a fraction of min(w, h). */
  sigma: number;
  /** Short Japanese label exposed in the UI (DifficultySelector). */
  label: string;
};

export const LEVEL_PARAMS: Readonly<Record<DifficultyLevel, LevelParams>> = {
  1: { cycles: 3, contrast: 0.85, sigma: 0.24, label: 'やさしい' },
  2: { cycles: 4, contrast: 0.7, sigma: 0.22, label: 'ふつう' },
  3: { cycles: 6, contrast: 0.55, sigma: 0.2, label: 'しっかり' },
  4: { cycles: 8, contrast: 0.4, sigma: 0.18, label: 'むずかしい' },
  // Spec range is 10–12 cpd; 11 sits in the middle.
  5: { cycles: 11, contrast: 0.28, sigma: 0.16, label: 'エキスパート' },
};

export function paramsForLevel(level: DifficultyLevel): LevelParams {
  return LEVEL_PARAMS[level];
}

/** Acceptance criterion threshold: 80% accuracy promotes the next session. */
export const ACCURACY_THRESHOLD = 0.8;

/**
 * Compute the per-session accuracy as defined in screens.md §6:
 *
 *   accuracy = correct target taps / total taps
 *
 * Returns `null` if the user hasn't tapped anything (which is treated as
 * "no signal" by the judgement rule below).
 */
export function computeAccuracy(found: number, incorrect: number): number | null {
  const total = found + incorrect;
  if (total === 0) return null;
  return found / total;
}

export type Direction = 'up' | 'down' | 'keep';

export type JudgementInput = {
  state: DifficultyState;
  /** Outcome of the just-completed session. */
  outcome: 'time-up' | 'aborted';
  found: number;
  incorrect: number;
};

export type JudgementResult = {
  /** What the next session's difficulty will be. */
  nextState: DifficultyState;
  /** Direction of change relative to `state.level`. */
  direction: Direction;
  /** Difficulty level before evaluation (= state.level at time of judgement). */
  fromLevel: DifficultyLevel;
  /** Difficulty level after evaluation. */
  toLevel: DifficultyLevel;
  /** The accuracy used in judgement, or null when not applicable. */
  accuracy: number | null;
  /** Whether the result should surface a Toast on the Completed screen.
   *  Suppressed for: aborted runs, fixed-mode users, no-tap sessions,
   *  Sprint 2 boundary cases per screens.md §6 / §9. */
  shouldShowToast: boolean;
};

/**
 * Pure judgement: given the current state + just-finished session metrics,
 * return the state for the *next* session and a direction.
 *
 * Rules (screens.md §6 table):
 *   - aborted runs       → keep, no toast
 *   - mode=fixed         → keep, no toast (user is overriding)
 *   - mode=auto, accuracy ≥ 80%, lv < 5 → +1, toast=up
 *   - mode=auto, accuracy ≥ 80%, lv = 5 → keep, toast=keep ("最高難度キープ中")
 *   - mode=auto, accuracy < 80%, lv > 1 → -1, toast=down
 *   - mode=auto, accuracy < 80%, lv = 1 → keep, toast=keep ("Lv 1 のままじっくり")
 *   - first session ever, no taps recorded → keep, no toast (suppressed)
 */
export function judgeNextDifficulty({ state, outcome, found, incorrect }: JudgementInput): JudgementResult {
  const fromLevel = state.level;
  const accuracy = computeAccuracy(found, incorrect);

  // Aborted runs do not affect difficulty (spec: "未完了は判定に含めない").
  if (outcome === 'aborted') {
    return {
      nextState: { ...state, hasCompletedSession: state.hasCompletedSession },
      direction: 'keep',
      fromLevel,
      toLevel: fromLevel,
      accuracy,
      shouldShowToast: false,
    };
  }

  // Fixed mode: stay put, do not surface a toast.
  if (state.mode === 'fixed') {
    return {
      nextState: { ...state, hasCompletedSession: true },
      direction: 'keep',
      fromLevel,
      toLevel: fromLevel,
      accuracy,
      shouldShowToast: false,
    };
  }

  // No taps at all → no signal to act on.
  if (accuracy === null) {
    return {
      nextState: { ...state, hasCompletedSession: true },
      direction: 'keep',
      fromLevel,
      toLevel: fromLevel,
      accuracy: null,
      shouldShowToast: false,
    };
  }

  if (accuracy >= ACCURACY_THRESHOLD) {
    if (fromLevel < 5) {
      const toLevel = (fromLevel + 1) as DifficultyLevel;
      return {
        nextState: { ...state, level: toLevel, hasCompletedSession: true },
        direction: 'up',
        fromLevel,
        toLevel,
        accuracy,
        shouldShowToast: true,
      };
    }
    return {
      nextState: { ...state, hasCompletedSession: true },
      direction: 'keep',
      fromLevel,
      toLevel: fromLevel,
      accuracy,
      shouldShowToast: true,
    };
  }

  // Below threshold.
  if (fromLevel > 1) {
    const toLevel = (fromLevel - 1) as DifficultyLevel;
    return {
      nextState: { ...state, level: toLevel, hasCompletedSession: true },
      direction: 'down',
      fromLevel,
      toLevel,
      accuracy,
      shouldShowToast: true,
    };
  }
  return {
    nextState: { ...state, hasCompletedSession: true },
    direction: 'keep',
    fromLevel,
    toLevel: fromLevel,
    accuracy,
    shouldShowToast: true,
  };
}

/** Convenience selector for DifficultyBadge / Selector chips. */
export const ALL_LEVELS: readonly DifficultyLevel[] = [1, 2, 3, 4, 5] as const;

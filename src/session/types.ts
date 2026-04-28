/**
 * Domain types shared between session logic and UI.
 *
 * Sprint 1: single difficulty.
 * Sprint 2: difficulty levels + auto/fixed selection live in session/difficulty.ts;
 *   the per-session payload here gains a `level` field so the result screen and
 *   judgement logic can correlate.
 * Sprint 3 will add persistence keys.
 */

import type { DifficultyLevel, DifficultyMode } from './difficulty';
import type { GameMode } from '../storage/schema';

export type DefaultAngle = 0 | 45 | 90 | 135;

/** A single Gabor patch that lives in the grid for one round. */
export type Patch = {
  /** Stable id within the round (used as React key). */
  id: number;
  angleDeg: DefaultAngle;
  isTarget: boolean;
  /** Whether the user has already tapped this patch successfully. */
  found: boolean;
};

/** Aggregate snapshot for a single round. */
export type Round = {
  /** 1-based round number within the session. */
  index: number;
  /** Orientation the player is searching for this round. */
  targetAngle: DefaultAngle;
  patches: Patch[];
  /** Number of target patches yet to find. Derived but cached for fast UI reads. */
  remaining: number;
};

/** Per-session aggregate counters. */
export type SessionStats = {
  /** Total target patches the user has tapped correctly across all rounds.
   *  Sprint 12: in mode B this represents pair-success count; in mode C it
   *  represents cleared rounds (= odd-one-out hits). */
  found: number;
  /** Total taps on non-target patches.
   *  Sprint 12 (mode B): unmatched pair flips count here. (mode C): taps on
   *  the wrong patch. */
  incorrect: number;
  /** 1-based number of rounds that have been entered (cleared rounds + current). */
  roundsEntered: number;
  /** Number of rounds that were fully cleared. */
  roundsCleared: number;
  /**
   * Sprint 9: largest streak of consecutive correct taps observed during
   * the session. Reset to 0 on every incorrect tap (round transitions
   * preserve it per sprint-9/screens.md §2.1). Optional so existing call
   * sites without combo tracking don't blow up at compile-time.
   */
  maxCombo?: number;
  /**
   * Sprint 12: pre-computed final score for modes that don't use the
   * Sprint 4 formula (mode B / C). When present, buildStoredSession uses
   * this value verbatim instead of recomputing via score.ts. Optional so
   * mode-A continues to use the legacy formula path.
   */
  score?: number;
};

/** Outcome of the session, used for routing and result rendering. */
export type SessionOutcome = 'time-up' | 'aborted';

export type CompletedSession = {
  outcome: SessionOutcome;
  /** Wall-clock duration the user actually spent in training, in seconds. */
  elapsedSeconds: number;
  totalSeconds: number;
  stats: SessionStats;
  /** Difficulty level used during this session (Sprint 2). */
  level: DifficultyLevel;
  /** Mode at the time the session started (Sprint 2). */
  mode: DifficultyMode;
  /** Sprint 12: which game mode was played (A / B / C). Optional so legacy
   *  call sites that haven't been migrated default to "A" downstream. */
  gameMode?: GameMode;
  /**
   * Sprint 11: ids of mini contents that were displayed during this
   * session (Training-side round transitions only). The Completed picker
   * uses this to ensure no id repeats within the same session
   * (screens.md §4.3). Optional so older callers that don't show micro
   * content still type-check.
   */
  shownContentIds?: string[];
};

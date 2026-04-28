/**
 * Public entry point for the storage layer. Callers (App.tsx, hooks) MUST
 * import from this module rather than touching `localStorage` directly —
 * Sprint 3 and onward depend on this single API for swap-out (e.g.
 * IndexedDB / cloud sync) without breaking consumers.
 */

export { isAvailable, load, save, clear, STORAGE_ROOT_KEY, buildDefaultState } from './storage';
export type { LoadError, LoadResult, PersistedState } from './storage';
export type {
  BestScoresAllModes,
  BestScoresPerMode,
  DifficultyRecords,
  FastestClearEntry,
  GameMode,
  NotificationPermissionCache,
  RecordEntry,
  StoredAdResult,
  StoredAdTimer,
  StoredBadges,
  StoredBestScores,
  StoredDifficulties,
  StoredDifficulty,
  StoredMiniContent,
  StoredModes,
  StoredNotifications,
  StoredOnboarding,
  StoredReminder,
  StoredSession,
  StoredSettings,
  StoredStreak,
} from './schema';
export {
  ALL_DIFFICULTY_LEVELS,
  ALL_GAME_MODES,
  buildDefaultAdResult,
  buildDefaultDifficulties,
  buildDefaultDifficulty,
  buildDefaultModes,
  buildDefaultNotifications,
  buildEmptyBestScores,
  buildEmptyBestScoresAllModes,
  buildEmptyDifficultyRecords,
  CURRENT_SCHEMA_VERSION,
  DEFAULT_EVENING_TIME,
  DEFAULT_MORNING_TIME,
  STREAK_REMINDER_TIME,
} from './schema';
export { mergeBestScores, mergeBestScoresAllModes, mergeWithDefaults } from './merge';
export { migrate } from './migrate';
export {
  buildStoredSession,
  bumpAdTimer,
  consumeAdFlag,
  getDisplayedBestScore,
  isSameLocalDay,
  MAX_ROUNDS_FOR_FULL_CLEAR,
  maxRoundsForMode,
  recordAdResult,
  updateBestScoresForLevel,
} from './session-record';
export type {
  BestScoresUpdateResult,
  NewRecordFlags,
  NewRecordPreviousValues,
} from './session-record';

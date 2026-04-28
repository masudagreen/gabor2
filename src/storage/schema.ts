/**
 * Persistent state schema for GaborQuest.
 *
 * Single source of truth for what gets saved to localStorage. Mirrors
 * docs/design/sprints/sprint-3/screens.md §3 verbatim, with breaking
 * changes documented per-sprint as they land.
 *
 * Sprint 9 (schemaVersion 1 → 2):
 *   - REMOVED `bestScore` (singular, all-difficulty single value).
 *   - ADDED   `bestScores` (per-level hash with 3 indicators per level:
 *     score / maxCombo / fastestClear). See sprint-9/screens.md §9.
 *   - ADDED   `stats.maxCombo` / `stats.fullCleared` / `stats.elapsedSec`
 *     on each StoredSession (additive, no schema bump on its own).
 *
 * Sprint 12 (schemaVersion 2 → 3):
 *   - REMOVED `difficulty` (single-mode). REPLACED by `difficulties`
 *     (per-mode A/B/C hash). v2 → v3 migration copies the old value to
 *     mode A; B / C start at the global default.
 *   - REPLACED `bestScores: Record<level, …>` → `bestScores: Record<mode,
 *     Record<level, …>>`. v2 → v3 migration copies the old hash to mode A;
 *     B / C start empty.
 *   - ADDED   `modes` slice (currentMode / durationsSec / firstSeenAt).
 *   - ADDED   `sessions[].mode` ("A" | "B" | "C"). v2 sessions are all
 *     treated as mode A on migrate.
 *
 * Adding a new field for a future sprint should only require:
 *   1. Extending the type below.
 *   2. Adding a default in DEFAULT_STATE.
 *   3. (Optional) Tightening the type-guard in mergeWithDefaults
 *      if the field is structured.
 */

import type { DifficultyLevel, DifficultyMode } from '../session/difficulty';

export const STORAGE_ROOT_KEY = 'gaborquest:v1';
/** Sprint 12: bumped 2 → 3 for the difficulty → difficulties / bestScores
 *  per-mode restructuring + sessions[].mode + modes slice. */
export const CURRENT_SCHEMA_VERSION = 3;

/** Sprint 12: game mode discriminator. Stored as a literal string so the
 *  schema doesn't depend on the string-typed DifficultyMode union (which
 *  would collide with mode A/B/C semantics). */
export type GameMode = 'A' | 'B' | 'C';

export const ALL_GAME_MODES: readonly GameMode[] = ['A', 'B', 'C'];

/** Per-session record. Sprint 3 establishes the structure; later sprints
 *  (4/7/8/9/10) read / extend stats.
 *
 *  Sprint 4 added `stats.score`.
 *  Sprint 9 added `stats.maxCombo` (max consecutive correct taps in the
 *  session), `stats.fullCleared` (rounds >= MAX_ROUNDS_FOR_FULL_CLEAR
 *  and the user ran the timer out), and `stats.elapsedSec` (the integer
 *  seconds the user actually spent — used by fastestClear comparisons).
 *  All three are nullable so older payloads (pre-Sprint-9) load without
 *  error and are simply skipped from aggregations. */
export type StoredSession = {
  /** "<startedAt ISO>-<6 random chars>" — reasonably unique without UUIDs. */
  id: string;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  /** false = the user aborted ("未完了"), true = ran out of time naturally. */
  completed: boolean;
  level: DifficultyLevel;
  mode: DifficultyMode;
  /**
   * Sprint 12: which game mode the session was played in (A=ターゲット探し,
   * B=神経衰弱, C=仲間はずれ). Pre-Sprint-12 sessions are migrated with
   * `gameMode = "A"` so the field is always present in v3. Distinguished
   * from `mode` (auto / fixed) which describes the difficulty controller.
   */
  gameMode: GameMode;
  stats: {
    found: number;
    incorrectTaps: number;
    rounds: number;
    accuracy: number; // 0..1, 0 when no taps recorded
    /** Sprint 4: derived score (see src/session/score.ts). null = pre-Sprint-4
     *  records loaded from older payloads. */
    score: number | null;
    /** Sprint 9: largest streak of consecutive correct taps observed
     *  during the session. null = pre-Sprint-9 records (we cannot
     *  reconstruct combo retroactively because the per-tap stream was
     *  not persisted). */
    maxCombo: number | null;
    /** Sprint 9: true iff the session was completed (timer ran out)
     *  AND the user entered at least MAX_ROUNDS_FOR_FULL_CLEAR rounds
     *  during it. null = pre-Sprint-9 records. */
    fullCleared: boolean | null;
    /** Sprint 9: integer seconds the user actually spent in training.
     *  For completed runs this matches durationSec; for aborts it's the
     *  partial elapsed. null = pre-Sprint-9 records. */
    elapsedSec: number | null;
  };
};

/**
 * Sprint 9: per-difficulty best-record entry.
 *
 * Each indicator carries:
 *   - the value (number or null when never achieved)
 *   - the ISO8601 timestamp of when it was set (or null)
 *   - the session id it came from (or null)
 *
 * `fastestClear` deliberately uses `seconds` rather than `value` so the
 * read site can never confuse "small is better" with "large is better".
 */
export type RecordEntry = {
  value: number | null;
  achievedAt: string | null;
  sessionId: string | null;
};

export type FastestClearEntry = {
  /** Integer seconds. null = never full-cleared this difficulty. */
  seconds: number | null;
  achievedAt: string | null;
  sessionId: string | null;
};

export type DifficultyRecords = {
  score: RecordEntry;
  maxCombo: RecordEntry;
  fastestClear: FastestClearEntry;
};

/** Per-difficulty (1..5) best-records hash. Keys are stringified levels
 *  in JSON; in the runtime type we use the numeric DifficultyLevel for
 *  type-safety. The shape ALWAYS contains all 5 keys after merge.
 *
 *  Sprint 12: this is now the **per-mode** records sub-shape. The root
 *  `bestScores` is `Record<GameMode, BestScoresPerMode>`. Sprint 9 callers
 *  that consumed `StoredBestScores` directly are wrapped via the new
 *  `BestScoresAllModes` root type; the inner shape is unchanged. */
export type BestScoresPerMode = Record<DifficultyLevel, DifficultyRecords>;

/** Sprint 12: full bestScores root — Mode (A/B/C) → Level (1..5) →
 *  3 indicators. Always contains all 3 modes × 5 levels after merge.
 *
 *  Pre-Sprint-12 callers used `StoredBestScores` to mean "level → records".
 *  We keep that name as an alias of the per-mode sub-shape so the diff in
 *  call sites is small (most read sites can switch to
 *  `bestScores[currentMode]` and keep the rest). */
export type StoredBestScores = BestScoresPerMode;
export type BestScoresAllModes = Record<GameMode, BestScoresPerMode>;

export type StoredSettings = {
  sessionDurationSec: number;
  haptics: boolean;
  sound: boolean;
  colorScheme: 'system' | 'dark' | 'light';
  /** ISO8601 timestamp of the last time the DistanceCard was shown to the
   *  user. Sprint 3 uses the date portion to decide whether to skip the
   *  intro overlay on subsequent sessions of the same day. */
  lastDistanceShownAt: string | null;
  /** Sprint 14: notification reminders settings (additive). Permissionless
   *  defaults — all 3 reminders default OFF; the first ON action triggers
   *  the double-opt-in flow. schemaVersion stays at 3.
   *  See sprint-14/screens.md §6.1. */
  notifications: StoredNotifications;
};

/** Sprint 14: Notification permission state cached from the runtime
 *  `Notification.permission` reading. Stored as a hint for UI flash
 *  suppression; the runtime check is always re-run before scheduling /
 *  firing per screens.md §5.5 / §13.3. */
export type NotificationPermissionCache =
  | 'default'
  | 'granted'
  | 'denied'
  | 'unsupported';

export type StoredReminder = {
  enabled: boolean;
  /** "HH:mm" 24-hour format, e.g. "08:00". Always present even when the
   *  reminder has no time (streakReminder is fixed at 22:00). */
  time: string;
};

export type StoredNotifications = {
  /** Morning reminder (default 08:00). */
  morning: StoredReminder;
  /** Evening reminder (default 21:00). */
  evening: StoredReminder;
  /** Streak-break warning (fixed at 22:00, sub-text "22:00 に通知（時刻固定）"). */
  streakReminder: StoredReminder;
  /** Most-recent ISO8601 timestamp at which any reminder was actually
   *  fired. Used to suppress double-fires when the user navigates away
   *  and comes back inside the same scheduled window. null = never fired. */
  lastFiredAt: string | null;
  /** Cached permission state. Re-read on visibilitychange / focus per
   *  screens.md §13.3 (Minor #3 fix). */
  permissionState: NotificationPermissionCache;
};

export const DEFAULT_MORNING_TIME = '08:00';
export const DEFAULT_EVENING_TIME = '21:00';
/** Streak reminder is hard-coded at 22:00 per screens.md §3.2.3. */
export const STREAK_REMINDER_TIME = '22:00';

export function buildDefaultNotifications(): StoredNotifications {
  return {
    morning: { enabled: false, time: DEFAULT_MORNING_TIME },
    evening: { enabled: false, time: DEFAULT_EVENING_TIME },
    streakReminder: { enabled: false, time: STREAK_REMINDER_TIME },
    lastFiredAt: null,
    permissionState: 'default',
  };
}

export type StoredDifficulty = {
  mode: DifficultyMode;
  level: DifficultyLevel;
  /** Last completed session's accuracy, or null if no completed session yet. */
  lastSessionAccuracy: number | null;
  /** ISO8601 timestamp of the last level transition, or null. */
  lastChangeAt: string | null;
};

/**
 * Sprint 12: per-mode difficulty hash. Each mode (A/B/C) carries its own
 * StoredDifficulty so promoting Lv 2 → Lv 3 in mode A doesn't affect
 * mode B or C. Sprint 12 §10 / §5.
 */
export type StoredDifficulties = Record<GameMode, StoredDifficulty>;

/**
 * Sprint 12: top-level modes slice. Tracks the user's current mode
 * selection, per-mode session durations, and a one-shot "first time
 * opening ModesScreen" timestamp for the optional intro Banner.
 */
export type StoredModes = {
  /** "A" | "B" | "C". Default "A". */
  currentMode: GameMode;
  /** Session duration in seconds, per mode.
   *  Sprint 12 §10: A = 180 (Sprint 1 default), B = 180 fixed, C = 180 fixed.
   *  Sprint 13 may vary B / C. */
  durationsSec: Record<GameMode, number>;
  /** ISO8601 timestamp of the first time ModesScreen was opened, or null
   *  until that happens. Drives the first-time-promo Banner suppression. */
  firstSeenAt: string | null;
};

export type StoredAdTimer = {
  /** Cumulative seconds since the last ad. Resets by 900 (15 min) increments. */
  accumulatedSec: number;
  /** True once `accumulatedSec` crosses 900; the launch flow consumes this. */
  showAdOnNextLaunch: boolean;
  /** ISO8601 of last reset, or null if never crossed. */
  lastResetAt: string | null;
};

/**
 * Sprint 16: most-recent ad placeholder resolution.
 *
 * Recorded by App.tsx after each AdPlaceholderScreen exit (sprint-16
 * screens.md §7.4). Surfaced in SettingsScreen Section G's
 * AdResultStatusRow. Single-slot — replaced on each new resolution
 * (history is intentionally not kept; only the latest matters for
 * developer/QA visibility).
 *
 *  - `result === 'completed'` → playing → completed パスを通過。
 *    consumeAdFlag is invoked.
 *  - `result === 'failed'`    → load-failed パス。consumeAdFlag は呼ばれない。
 *  - `result === 'timeout'`   → load-timeout パス。consumeAdFlag は呼ばれない。
 *  - `result === null`        → まだ AdPlaceholder を一度も解決していない
 *                                （fresh install / reset 直後）。
 *
 * `occurredAt` is ISO8601 wall-clock time of the resolution, or null
 * when `result === null`. Additive — schemaVersion stays at 3.
 */
export type StoredAdResult = {
  result: 'completed' | 'failed' | 'timeout' | null;
  occurredAt: string | null;
};

/** Sprint 16: build the default StoredAdResult (never-resolved). */
export function buildDefaultAdResult(): StoredAdResult {
  return { result: null, occurredAt: null };
}

/**
 * Sprint 5 (interim, read-only): streak slice surfaced on the Home screen.
 *
 * Sprint 5 only READS this value (always 0 with the default), and renders the
 * StreakDisplay zero/active variants accordingly. Sprint 8 added the
 * +1 / reset / milestone logic that mutates these fields. Adding the field
 * now (rather than in Sprint 8) lets the Home UI ship with a stable shape;
 * `mergeWithDefaults` fills it in for older payloads. No schemaVersion bump
 * needed (additive only).
 */
export type StoredStreak = {
  /** Current streak in days. 0 = either never trained, or yesterday's streak
   *  was broken. Sprint 5 leaves this at 0. */
  current: number;
  /** All-time longest streak. Sprint 5 leaves at 0. */
  longest: number;
  /** "YYYY-MM-DD" (local-day) of the last day a session was completed.
   *  null = never. Sprint 5 leaves at null. Sprint 8 writes this on every
   *  completed (non-aborted) session. */
  lastTrainedDate: string | null;
  /** Sprint 8: the most-recently celebrated milestone (one of
   *  STREAK_MILESTONES, see src/session/streak.ts). Used to suppress
   *  duplicate StreakMilestoneCelebration playback for the same milestone.
   *  Reset to null when the streak is broken so the user can re-celebrate
   *  after a clean re-run. */
  lastMilestoneSeenAt: number | null;
};

/**
 * Sprint 6: onboarding completion + last-shown timestamps.
 *
 * `completedAt === null` is the single source of truth for "show the
 * onboarding on launch". Once any of {Step 4 はじめる / Step 1 スキップ /
 * Esc} fires, completedAt is set to ISO8601 and never overwritten again
 * (re-displays from Sprint 13 settings only update lastShownAt).
 */
export type StoredOnboarding = {
  /** ISO8601 of the first completion (or skip / Esc). null = never seen. */
  completedAt: string | null;
  /** ISO8601 of the most recent display. null until first mount. */
  lastShownAt: string | null;
};

/**
 * Sprint 10: badges (実績) — additive, schemaVersion stays at 2.
 *
 *  - `unlocked`: hash keyed by badge id (e.g. "first-step", "streak-7"). Each
 *    entry records when the user first reached the predicate AND which
 *    session it came from (so a future Sprint 13 detail modal can surface
 *    "you got this on Apr 25's session"). Older payloads (Sprint 1〜9) lack
 *    this field entirely; mergeWithDefaults supplies `{}`.
 *  - `lastSeenAt`: ISO8601 of when the user last opened BadgesScreen. Sprint
 *    10 writes it on mount; the value is reserved for a future "未読バッジ"
 *    indicator (lastSeenAt < max(unlockedAt) → show a dot on Home). Sprint
 *    10 does not surface that indicator.
 *
 * Both fields are forward-compatible: adding a new badge in a later sprint
 * just requires a new id; legacy entries don't need to be touched.
 */
export type StoredBadges = {
  unlocked: {
    [id: string]: {
      unlockedAt: string;
      sessionId: string | null;
    };
  };
  lastSeenAt: string | null;
};

/**
 * Sprint 11: mini-content (雑学・名言・ストーリー) display history.
 * Additive — schemaVersion stays at 2.
 *
 *  - `recent`        : FIFO of the last 8 ids that were shown on the
 *                      Completed screen (Training-side picks are NOT
 *                      pushed; they live only in the in-memory
 *                      sessionShown set).
 *  - `storyChapter`  : highest story chapter that has been shown on
 *                      Completed. 0 = never shown. Increments by 1
 *                      whenever a story chapter is displayed there.
 *  - `lastShownAt`   : ISO8601 of the last Completed-side display.
 *                      null until first display.
 *
 * Sprint 11 alone reads/writes these fields. mergeWithDefaults supplies
 * `{ recent: [], storyChapter: 0, lastShownAt: null }` for legacy payloads.
 */
export type StoredMiniContent = {
  recent: string[];
  storyChapter: number;
  lastShownAt: string | null;
};

/** The complete persisted shape. Future sprints append fields to the root or
 *  to `_reserved` per docs/design/sprints/sprint-3/screens.md §3.6 / §7. */
export type PersistedState = {
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
  settings: StoredSettings;
  /** Sprint 12: per-mode difficulty hash (was a single `difficulty` slice
   *  through Sprint 11). v2 → v3 migration moves the old `difficulty` to
   *  `difficulties.A`. */
  difficulties: StoredDifficulties;
  sessions: StoredSession[];
  adTimer: StoredAdTimer;
  /** Sprint 16: most-recent ad-placeholder resolution. Replaced (not
   *  appended) on each AdPlaceholderScreen exit. Additive — schemaVersion
   *  stays at 3; older payloads default to `{ result: null, occurredAt:
   *  null }` via `mergeWithDefaults`. */
  adLastResult: StoredAdResult;
  /** Sprint 12: per-mode × per-difficulty 3-indicator best-records.
   *  Through Sprint 11 this was indexed by level alone; v2 → v3 migration
   *  moves the old hash under mode A. The shape ALWAYS contains all 3
   *  modes × 5 levels after merge so call sites can index without
   *  presence checks. */
  bestScores: BestScoresAllModes;
  /** Sprint 12: top-level modes slice (currentMode / durationsSec /
   *  firstSeenAt). */
  modes: StoredModes;
  /** Sprint 5: streak slice surfaced on the Home screen. */
  streak: StoredStreak;
  /** Sprint 6: onboarding seen / completed flags. */
  onboarding: StoredOnboarding;
  /** Sprint 10: badges (実績). Additive — schemaVersion stays at 2. */
  badges: StoredBadges;
  /** Sprint 11: mini-content display history. Additive — schemaVersion stays at 2. */
  miniContent: StoredMiniContent;
  _reserved: Record<string, unknown>;
};

export const ALL_DIFFICULTY_LEVELS: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];

/** Build a fresh DifficultyRecords with all three indicators null. Used as
 *  the default for every level both at first run and after migration. */
export function buildEmptyDifficultyRecords(): DifficultyRecords {
  return {
    score: { value: null, achievedAt: null, sessionId: null },
    maxCombo: { value: null, achievedAt: null, sessionId: null },
    fastestClear: { seconds: null, achievedAt: null, sessionId: null },
  };
}

/** Build a fresh StoredBestScores (=BestScoresPerMode) with all 5 levels
 *  initialised to empty. Sprint 9 callers using the level-only shape
 *  continue to work via the type alias. */
export function buildEmptyBestScores(): BestScoresPerMode {
  return {
    1: buildEmptyDifficultyRecords(),
    2: buildEmptyDifficultyRecords(),
    3: buildEmptyDifficultyRecords(),
    4: buildEmptyDifficultyRecords(),
    5: buildEmptyDifficultyRecords(),
  };
}

/** Sprint 12: build a fresh BestScoresAllModes with all 3 modes × 5 levels
 *  initialised to empty. */
export function buildEmptyBestScoresAllModes(): BestScoresAllModes {
  return {
    A: buildEmptyBestScores(),
    B: buildEmptyBestScores(),
    C: buildEmptyBestScores(),
  };
}

/** Sprint 12: build the default StoredDifficulty (mode auto, level 2). */
export function buildDefaultDifficulty(): StoredDifficulty {
  return {
    mode: 'auto',
    level: 2,
    lastSessionAccuracy: null,
    lastChangeAt: null,
  };
}

/** Sprint 12: build the default StoredDifficulties (per-mode). Each mode
 *  starts at the global default — mode A inherits from v2 in the migrate
 *  path; B / C are always fresh. */
export function buildDefaultDifficulties(): StoredDifficulties {
  return {
    A: buildDefaultDifficulty(),
    B: buildDefaultDifficulty(),
    C: buildDefaultDifficulty(),
  };
}

/** Sprint 12: build the default StoredModes slice. */
export function buildDefaultModes(): StoredModes {
  return {
    currentMode: 'A',
    durationsSec: { A: 180, B: 180, C: 180 },
    firstSeenAt: null,
  };
}

/** Hard-coded defaults used on first run, after a `clear()`, or to fill in
 *  fields missing from older payloads. */
export function buildDefaultState(now: Date = new Date()): PersistedState {
  const iso = now.toISOString();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    createdAt: iso,
    updatedAt: iso,
    settings: {
      sessionDurationSec: 180,
      haptics: true,
      sound: false,
      colorScheme: 'system',
      lastDistanceShownAt: null,
      notifications: buildDefaultNotifications(),
    },
    difficulties: buildDefaultDifficulties(),
    sessions: [],
    adTimer: {
      accumulatedSec: 0,
      showAdOnNextLaunch: false,
      lastResetAt: null,
    },
    adLastResult: buildDefaultAdResult(),
    bestScores: buildEmptyBestScoresAllModes(),
    modes: buildDefaultModes(),
    streak: {
      current: 0,
      longest: 0,
      lastTrainedDate: null,
      lastMilestoneSeenAt: null,
    },
    onboarding: {
      completedAt: null,
      lastShownAt: null,
    },
    badges: {
      unlocked: {},
      lastSeenAt: null,
    },
    miniContent: {
      recent: [],
      storyChapter: 0,
      lastShownAt: null,
    },
    _reserved: {},
  };
}

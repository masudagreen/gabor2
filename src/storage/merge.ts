/**
 * Merge a (possibly partial / sloppy) parsed payload with the canonical
 * defaults. The shape is hand-rolled rather than using a validator library
 * so we don't add a dependency for one file's worth of validation.
 *
 * Goals (per screens.md §7.3 "想定外の状態への耐性"):
 *   - Never throw. Bad fields → quietly fall back to defaults.
 *   - Clamp numbers into known-safe ranges (e.g. difficulty.level ∈ 1..5).
 *   - Drop malformed entries from `sessions[]` rather than failing the load.
 *   - Preserve fields we don't yet recognise via `_reserved` so a forward
 *     deployment doesn't lose data when the user runs an older build.
 */

import {
  ALL_DIFFICULTY_LEVELS,
  ALL_GAME_MODES,
  buildDefaultAdResult,
  buildDefaultDifficulty,
  buildDefaultModes,
  buildDefaultNotifications,
  buildDefaultState,
  buildEmptyBestScores,
  buildEmptyBestScoresAllModes,
  buildEmptyDifficultyRecords,
  DEFAULT_EVENING_TIME,
  DEFAULT_MORNING_TIME,
  STREAK_REMINDER_TIME,
  type BestScoresAllModes,
  type BestScoresPerMode,
  type DifficultyRecords,
  type FastestClearEntry,
  type GameMode,
  type NotificationPermissionCache,
  type PersistedState,
  type RecordEntry,
  type StoredAdResult,
  type StoredAdTimer,
  type StoredBadges,
  type StoredDifficulties,
  type StoredDifficulty,
  type StoredMiniContent,
  type StoredModes,
  type StoredNotifications,
  type StoredOnboarding,
  type StoredReminder,
  type StoredSession,
  type StoredSettings,
  type StoredStreak,
} from './schema';
import type { DifficultyLevel, DifficultyMode } from '../session/difficulty';

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function asString(v: unknown, fallback: string | null): string | null {
  return typeof v === 'string' ? v : fallback;
}

function asNonNegInt(v: unknown, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  if (v < 0) return fallback;
  return Math.floor(v);
}

function asBoolean(v: unknown, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function clampLevel(v: unknown, fallback: DifficultyLevel): DifficultyLevel {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  const n = Math.round(v);
  if (n < 1) return 1;
  if (n > 5) return 5;
  return n as DifficultyLevel;
}

function asMode(v: unknown, fallback: DifficultyMode): DifficultyMode {
  return v === 'auto' || v === 'fixed' ? v : fallback;
}

/** Sprint 12: parse a GameMode literal ("A" | "B" | "C"). */
function asGameMode(v: unknown, fallback: GameMode): GameMode {
  return v === 'A' || v === 'B' || v === 'C' ? v : fallback;
}

function asColorScheme(
  v: unknown,
  fallback: StoredSettings['colorScheme'],
): StoredSettings['colorScheme'] {
  return v === 'system' || v === 'dark' || v === 'light' ? v : fallback;
}

/** Sprint 14: validate "HH:mm" 24-hour string. Falls back to `fallback` on
 *  any malformed input. Accepts both "8:00" and "08:00" (some hand-edited
 *  payloads strip leading zeros); always normalises to two-digit hours. */
function asTimeHHMM(v: unknown, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  const m = v.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return fallback;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  if (!Number.isFinite(h) || !Number.isFinite(mm)) return fallback;
  if (h < 0 || h > 23 || mm < 0 || mm > 59) return fallback;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function asPermissionCache(
  v: unknown,
  fallback: NotificationPermissionCache,
): NotificationPermissionCache {
  return v === 'default' || v === 'granted' || v === 'denied' || v === 'unsupported'
    ? v
    : fallback;
}

function mergeReminder(
  parsed: unknown,
  defaults: StoredReminder,
): StoredReminder {
  if (!isObject(parsed)) return defaults;
  return {
    enabled: asBoolean(parsed.enabled, defaults.enabled),
    time: asTimeHHMM(parsed.time, defaults.time),
  };
}

function mergeNotifications(
  parsed: unknown,
  defaults: StoredNotifications,
): StoredNotifications {
  if (!isObject(parsed)) return defaults;
  return {
    morning: mergeReminder(parsed.morning, defaults.morning),
    evening: mergeReminder(parsed.evening, defaults.evening),
    // streakReminder.time is **forced** to the fixed 22:00, even if a
    // hand-edited payload supplied a different value. screens.md §3.2.3.
    streakReminder: {
      enabled: isObject(parsed.streakReminder)
        ? asBoolean(parsed.streakReminder.enabled, defaults.streakReminder.enabled)
        : defaults.streakReminder.enabled,
      time: STREAK_REMINDER_TIME,
    },
    lastFiredAt: asString(parsed.lastFiredAt, defaults.lastFiredAt),
    permissionState: asPermissionCache(
      parsed.permissionState,
      defaults.permissionState,
    ),
  };
}

function mergeSettings(parsed: unknown, defaults: StoredSettings): StoredSettings {
  if (!isObject(parsed)) return defaults;
  return {
    sessionDurationSec: asNonNegInt(parsed.sessionDurationSec, defaults.sessionDurationSec),
    haptics: asBoolean(parsed.haptics, defaults.haptics),
    sound: asBoolean(parsed.sound, defaults.sound),
    colorScheme: asColorScheme(parsed.colorScheme, defaults.colorScheme),
    lastDistanceShownAt: asString(parsed.lastDistanceShownAt, defaults.lastDistanceShownAt),
    notifications: mergeNotifications(parsed.notifications, defaults.notifications),
  };
}

// Re-export builder names that callers may reference but are not used
// directly here. Keeps TS happy when the imports above are partially
// consumed.
void buildDefaultNotifications;
void DEFAULT_EVENING_TIME;
void DEFAULT_MORNING_TIME;

function mergeDifficulty(parsed: unknown, defaults: StoredDifficulty): StoredDifficulty {
  if (!isObject(parsed)) return defaults;
  let lastAcc = defaults.lastSessionAccuracy;
  if (typeof parsed.lastSessionAccuracy === 'number' && Number.isFinite(parsed.lastSessionAccuracy)) {
    const v = parsed.lastSessionAccuracy;
    lastAcc = v < 0 ? 0 : v > 1 ? 1 : v;
  } else if (parsed.lastSessionAccuracy === null) {
    lastAcc = null;
  }
  return {
    mode: asMode(parsed.mode, defaults.mode),
    level: clampLevel(parsed.level, defaults.level),
    lastSessionAccuracy: lastAcc,
    lastChangeAt: asString(parsed.lastChangeAt, defaults.lastChangeAt),
  };
}

/** Sprint 12: per-mode difficulties hash. Always emits all 3 modes (A/B/C)
 *  with valid StoredDifficulty values. */
function mergeDifficulties(parsed: unknown): StoredDifficulties {
  const def = buildDefaultDifficulty();
  const out: StoredDifficulties = {
    A: { ...def },
    B: { ...def },
    C: { ...def },
  };
  if (!isObject(parsed)) return out;
  for (const m of ALL_GAME_MODES) {
    out[m] = mergeDifficulty(parsed[m], def);
  }
  return out;
}

/** Sprint 12: top-level modes slice (currentMode / durationsSec /
 *  firstSeenAt). */
function mergeModes(parsed: unknown): StoredModes {
  const def = buildDefaultModes();
  if (!isObject(parsed)) return def;
  const durRaw = isObject(parsed.durationsSec) ? parsed.durationsSec : null;
  const dur = { ...def.durationsSec };
  if (durRaw !== null) {
    for (const m of ALL_GAME_MODES) {
      const v = durRaw[m];
      if (typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 86400) {
        dur[m] = Math.floor(v);
      }
    }
  }
  return {
    currentMode: asGameMode(parsed.currentMode, def.currentMode),
    durationsSec: dur,
    firstSeenAt: asString(parsed.firstSeenAt, def.firstSeenAt),
  };
}

/**
 * Sprint 16: merge the adLastResult slot. Drops malformed inputs to the
 * default (never-resolved). Single-slot — no array handling needed.
 *
 * Validation:
 *   - `result` must be one of 'completed' | 'failed' | 'timeout' | null;
 *     anything else (including the string 'cancelled' which is reserved
 *     but unused in Sprint 16) falls back to null.
 *   - `occurredAt` must be a string when `result !== null`; otherwise null.
 *     Malformed ISO is NOT validated here (cheap path) — display side
 *     uses `new Date(...)` and falls back to a sentinel string anyway.
 */
function mergeAdLastResult(parsed: unknown): StoredAdResult {
  const def = buildDefaultAdResult();
  if (!isObject(parsed)) return def;
  const r = parsed.result;
  let result: StoredAdResult['result'] = null;
  if (r === 'completed' || r === 'failed' || r === 'timeout') {
    result = r;
  }
  const occurredAt = result === null ? null : asString(parsed.occurredAt, null);
  return { result, occurredAt };
}

function mergeAdTimer(parsed: unknown, defaults: StoredAdTimer): StoredAdTimer {
  if (!isObject(parsed)) return defaults;
  // Accumulated seconds: drop wildly out-of-range values per screens.md §7.3
  // ("負数 / 巨大値 → 0 にリセット"). We treat anything > 24h as bogus.
  let acc = defaults.accumulatedSec;
  if (typeof parsed.accumulatedSec === 'number' && Number.isFinite(parsed.accumulatedSec)) {
    const n = Math.floor(parsed.accumulatedSec);
    acc = n < 0 || n > 86400 ? 0 : n;
  }
  return {
    accumulatedSec: acc,
    showAdOnNextLaunch: asBoolean(parsed.showAdOnNextLaunch, defaults.showAdOnNextLaunch),
    lastResetAt: asString(parsed.lastResetAt, defaults.lastResetAt),
  };
}

function mergeSession(parsed: unknown): StoredSession | null {
  if (!isObject(parsed)) return null;
  if (typeof parsed.id !== 'string') return null;
  if (typeof parsed.startedAt !== 'string' || typeof parsed.endedAt !== 'string') return null;
  const stats = isObject(parsed.stats) ? parsed.stats : null;
  if (!stats) return null;
  const found = asNonNegInt(stats.found, 0);
  const incorrect = asNonNegInt(stats.incorrectTaps, 0);
  const rounds = asNonNegInt(stats.rounds, 0);
  let accuracy = 0;
  if (typeof stats.accuracy === 'number' && Number.isFinite(stats.accuracy)) {
    accuracy = stats.accuracy < 0 ? 0 : stats.accuracy > 1 ? 1 : stats.accuracy;
  }
  // Sprint 4: `score` may be missing (pre-Sprint-4 records) or null.
  // We tolerate both and let Sprint 7 filter null when graphing.
  let score: number | null = null;
  if (typeof stats.score === 'number' && Number.isFinite(stats.score) && stats.score >= 0) {
    score = Math.floor(stats.score);
  }
  // Sprint 9: maxCombo / fullCleared / elapsedSec — all nullable for
  // pre-Sprint-9 records.
  let maxCombo: number | null = null;
  if (typeof stats.maxCombo === 'number' && Number.isFinite(stats.maxCombo) && stats.maxCombo >= 0) {
    maxCombo = Math.floor(stats.maxCombo);
  }
  let fullCleared: boolean | null = null;
  if (typeof stats.fullCleared === 'boolean') {
    fullCleared = stats.fullCleared;
  }
  let elapsedSec: number | null = null;
  if (typeof stats.elapsedSec === 'number' && Number.isFinite(stats.elapsedSec) && stats.elapsedSec >= 0) {
    elapsedSec = Math.floor(stats.elapsedSec);
  }
  return {
    id: parsed.id,
    startedAt: parsed.startedAt,
    endedAt: parsed.endedAt,
    durationSec: asNonNegInt(parsed.durationSec, 0),
    completed: asBoolean(parsed.completed, false),
    level: clampLevel(parsed.level, 2),
    mode: asMode(parsed.mode, 'auto'),
    // Sprint 12: pre-Sprint-12 sessions never carried a gameMode field; we
    // backfill them as "A" (the only mode that existed). The migrate step
    // also fills this in, but we keep the merge-side default so a manually
    // edited payload that drops gameMode still loads.
    gameMode: asGameMode(parsed.gameMode, 'A'),
    stats: { found, incorrectTaps: incorrect, rounds, accuracy, score, maxCombo, fullCleared, elapsedSec },
  };
}

function mergeSessions(parsed: unknown): StoredSession[] {
  if (!Array.isArray(parsed)) return [];
  const out: StoredSession[] = [];
  for (const entry of parsed) {
    const merged = mergeSession(entry);
    if (merged) out.push(merged);
  }
  return out;
}

function mergeStreak(parsed: unknown, defaults: StoredStreak): StoredStreak {
  if (!isObject(parsed)) return defaults;
  const current = asNonNegInt(parsed.current, defaults.current);
  const longest = asNonNegInt(parsed.longest, defaults.longest);
  const lastTrainedDate = asString(parsed.lastTrainedDate, defaults.lastTrainedDate);
  let lastMilestoneSeenAt: number | null = defaults.lastMilestoneSeenAt;
  if (
    typeof parsed.lastMilestoneSeenAt === 'number' &&
    Number.isFinite(parsed.lastMilestoneSeenAt) &&
    parsed.lastMilestoneSeenAt >= 0
  ) {
    lastMilestoneSeenAt = Math.floor(parsed.lastMilestoneSeenAt);
  } else if (parsed.lastMilestoneSeenAt === null) {
    lastMilestoneSeenAt = null;
  }
  return { current, longest, lastTrainedDate, lastMilestoneSeenAt };
}

function mergeOnboarding(parsed: unknown, defaults: StoredOnboarding): StoredOnboarding {
  if (!isObject(parsed)) return defaults;
  return {
    completedAt: asString(parsed.completedAt, defaults.completedAt),
    lastShownAt: asString(parsed.lastShownAt, defaults.lastShownAt),
  };
}

/**
 * Sprint 11: merge the miniContent slice. Drops malformed ids; clamps
 * `recent` to the most recent 8 entries (defensive — the runtime maintainer
 * already enforces this, but a hand-edited payload could violate it).
 */
function mergeMiniContent(
  parsed: unknown,
  defaults: StoredMiniContent,
): StoredMiniContent {
  if (!isObject(parsed)) return defaults;
  const recentRaw = parsed.recent;
  const recent: string[] = [];
  if (Array.isArray(recentRaw)) {
    for (const v of recentRaw) {
      if (typeof v === 'string' && v.length > 0) recent.push(v);
    }
  }
  // Hard cap at 8 — see RECENT_LIMIT in src/miniContent/select.ts.
  const RECENT_LIMIT = 8;
  const recentClamped =
    recent.length > RECENT_LIMIT ? recent.slice(recent.length - RECENT_LIMIT) : recent;
  let storyChapter = defaults.storyChapter;
  if (
    typeof parsed.storyChapter === 'number' &&
    Number.isFinite(parsed.storyChapter) &&
    parsed.storyChapter >= 0
  ) {
    storyChapter = Math.floor(parsed.storyChapter);
  }
  return {
    recent: recentClamped,
    storyChapter,
    lastShownAt: asString(parsed.lastShownAt, defaults.lastShownAt),
  };
}

/**
 * Sprint 10: merge the badges slice. Hash entries with malformed shape are
 * dropped quietly (per the "never throw" principle); legacy payloads that
 * don't carry a `badges` field at all fall back to the empty default.
 */
function mergeBadges(parsed: unknown, defaults: StoredBadges): StoredBadges {
  if (!isObject(parsed)) return defaults;
  const unlockedRaw = parsed.unlocked;
  const unlocked: StoredBadges['unlocked'] = {};
  if (isObject(unlockedRaw)) {
    for (const [id, entry] of Object.entries(unlockedRaw)) {
      if (typeof id !== 'string' || id.length === 0) continue;
      if (!isObject(entry)) continue;
      const unlockedAt = asString(entry.unlockedAt, null);
      if (unlockedAt === null) continue; // unlockedAt is required
      const sessionId = asString(entry.sessionId, null);
      unlocked[id] = { unlockedAt, sessionId };
    }
  }
  return {
    unlocked,
    lastSeenAt: asString(parsed.lastSeenAt, defaults.lastSeenAt),
  };
}

/** Sprint 9: parse a single RecordEntry (score / maxCombo). Defaults to
 *  the empty entry on any malformed input. */
function mergeRecordEntry(parsed: unknown): RecordEntry {
  if (!isObject(parsed)) return { value: null, achievedAt: null, sessionId: null };
  let value: number | null = null;
  if (typeof parsed.value === 'number' && Number.isFinite(parsed.value) && parsed.value >= 0) {
    value = Math.floor(parsed.value);
  }
  return {
    value,
    achievedAt: asString(parsed.achievedAt, null),
    sessionId: asString(parsed.sessionId, null),
  };
}

/** Sprint 9: parse a FastestClearEntry. Uses `seconds` (not `value`) per
 *  schema.ts so the read site can never confuse the comparison direction. */
function mergeFastestClearEntry(parsed: unknown): FastestClearEntry {
  if (!isObject(parsed)) return { seconds: null, achievedAt: null, sessionId: null };
  let seconds: number | null = null;
  if (typeof parsed.seconds === 'number' && Number.isFinite(parsed.seconds) && parsed.seconds >= 0) {
    seconds = Math.floor(parsed.seconds);
  }
  return {
    seconds,
    achievedAt: asString(parsed.achievedAt, null),
    sessionId: asString(parsed.sessionId, null),
  };
}

function mergeDifficultyRecords(parsed: unknown): DifficultyRecords {
  if (!isObject(parsed)) return buildEmptyDifficultyRecords();
  return {
    score: mergeRecordEntry(parsed.score),
    maxCombo: mergeRecordEntry(parsed.maxCombo),
    fastestClear: mergeFastestClearEntry(parsed.fastestClear),
  };
}

/** Sprint 9 (level-only) → Sprint 12 (per-mode) shim.
 *
 *  Merges the per-difficulty (1..5) bestScores sub-hash for a single mode.
 *  Always emits all 5 levels so call sites can index by level without a
 *  presence check. Used both as the leaf for `mergeBestScoresAllModes`
 *  AND as the legacy export name. */
export function mergeBestScores(parsed: unknown): BestScoresPerMode {
  const base = buildEmptyBestScores();
  if (!isObject(parsed)) return base;
  for (const lvl of ALL_DIFFICULTY_LEVELS) {
    // JSON keys are strings; tolerate both the stringified and the (rare)
    // numeric variant in case a future migration uses Number keys.
    const key = String(lvl);
    const entry = parsed[key] ?? parsed[lvl as unknown as string];
    base[lvl] = mergeDifficultyRecords(entry);
  }
  return base;
}

/** Sprint 12: top-level bestScores (mode → level → records). Always emits
 *  all 3 modes × 5 levels with valid leaf shapes. */
export function mergeBestScoresAllModes(parsed: unknown): BestScoresAllModes {
  const out = buildEmptyBestScoresAllModes();
  if (!isObject(parsed)) return out;
  for (const m of ALL_GAME_MODES) {
    const sub = parsed[m];
    out[m] = mergeBestScores(sub);
  }
  return out;
}

/**
 * Take a parsed JSON payload (origin: localStorage) and produce a fully
 * populated, well-typed PersistedState. Forward-compatible: missing
 * fields are filled in from defaults; unknown root-level fields are kept
 * inside `_reserved` so a future build still sees them.
 */
export function mergeWithDefaults(parsed: unknown, now: Date = new Date()): PersistedState {
  const defaults = buildDefaultState(now);
  if (!isObject(parsed)) return defaults;

  const knownRoot = new Set([
    'schemaVersion',
    'createdAt',
    'updatedAt',
    'settings',
    // Sprint 12: replaced `difficulty` (singular) with `difficulties`.
    'difficulties',
    'sessions',
    'adTimer',
    'adLastResult',
    'bestScores',
    // Sprint 12: new top-level slice.
    'modes',
    'streak',
    'onboarding',
    'badges',
    'miniContent',
    '_reserved',
  ]);
  // Preserve unknown root-level fields verbatim under _reserved so a future
  // schema doesn't accidentally drop forward-compatible payloads. Sprint 9
  // intentionally drops the now-removed `bestScore` (singular) — migrate()
  // already moved its value into bestScores; we don't want it lingering in
  // _reserved either. Sprint 12 also drops the legacy `difficulty` (singular)
  // since migrate v2→v3 moves that into `difficulties.A`.
  const reservedFromRoot: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed)) {
    if (k === 'bestScore') continue;
    if (k === 'difficulty') continue;
    if (!knownRoot.has(k)) reservedFromRoot[k] = v;
  }
  const reservedDeclared = isObject(parsed._reserved) ? parsed._reserved : {};
  const merged: PersistedState = {
    schemaVersion:
      typeof parsed.schemaVersion === 'number' && Number.isFinite(parsed.schemaVersion)
        ? parsed.schemaVersion
        : defaults.schemaVersion,
    createdAt: asString(parsed.createdAt, defaults.createdAt) ?? defaults.createdAt,
    updatedAt: asString(parsed.updatedAt, defaults.updatedAt) ?? defaults.updatedAt,
    settings: mergeSettings(parsed.settings, defaults.settings),
    difficulties: mergeDifficulties(parsed.difficulties),
    sessions: mergeSessions(parsed.sessions),
    adTimer: mergeAdTimer(parsed.adTimer, defaults.adTimer),
    adLastResult: mergeAdLastResult(parsed.adLastResult),
    bestScores: mergeBestScoresAllModes(parsed.bestScores),
    modes: mergeModes(parsed.modes),
    streak: mergeStreak(parsed.streak, defaults.streak),
    onboarding: mergeOnboarding(parsed.onboarding, defaults.onboarding),
    badges: mergeBadges(parsed.badges, defaults.badges),
    miniContent: mergeMiniContent(parsed.miniContent, defaults.miniContent),
    _reserved: { ...reservedFromRoot, ...reservedDeclared },
  };
  return merged;
}

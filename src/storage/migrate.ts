/**
 * Schema migrations.
 *
 * Sprint 3 shipped at schemaVersion 1. Sprint 9 introduces v2 to rename
 * `bestScore` (singular, single value) → `bestScores` (per-difficulty
 * hash with 3 indicators per level).
 *
 * When a future sprint introduces another breaking change:
 *   - Bump CURRENT_SCHEMA_VERSION in schema.ts.
 *   - Add a `case` to the cascade below transforming v(N-1) → v(N).
 *   - Make sure mergeWithDefaults still produces a valid state afterwards.
 *
 * Non-breaking additions (new optional fields) DO NOT need a migration:
 *   mergeWithDefaults will silently fill them in from defaults.
 */

import {
  buildDefaultDifficulty,
  buildDefaultModes,
  buildEmptyBestScores,
  buildEmptyDifficultyRecords,
  CURRENT_SCHEMA_VERSION,
  type BestScoresPerMode,
} from './schema';
import type { DifficultyLevel } from '../session/difficulty';

/**
 * v1 → v2: rename bestScore (singular) → bestScores (per-level, 3 indicators).
 *
 * Rules (transferOnly strategy, see sprint-9/screens.md §9.4):
 *   - Old `bestScore.value` is moved to `bestScores[old.level].score` only
 *     when both `value` is non-null AND `level` is 1..5.
 *   - Other indicators (maxCombo, fastestClear) start at null; we cannot
 *     reconstruct them from history because v1 sessions did not record
 *     per-tap combo nor a fullCleared flag.
 *   - The old `bestScore` key is deleted from the payload so v2 readers
 *     never see it.
 */
function migrateV1toV2(parsed: Record<string, unknown>): Record<string, unknown> {
  const next: Record<string, unknown> = { ...parsed };

  const bestScores: BestScoresPerMode = buildEmptyBestScores();
  const old = isObject(parsed.bestScore) ? parsed.bestScore : null;
  if (old) {
    const oldValue = typeof old.value === 'number' && Number.isFinite(old.value) ? Math.floor(old.value) : null;
    const oldLevelRaw = typeof old.level === 'number' && Number.isFinite(old.level) ? Math.round(old.level) : null;
    const oldLevel = oldLevelRaw !== null && oldLevelRaw >= 1 && oldLevelRaw <= 5 ? (oldLevelRaw as DifficultyLevel) : null;
    const oldAchieved = typeof old.achievedAt === 'string' ? old.achievedAt : null;
    if (oldValue !== null && oldLevel !== null && oldValue >= 0) {
      bestScores[oldLevel] = {
        ...buildEmptyDifficultyRecords(),
        score: { value: oldValue, achievedAt: oldAchieved, sessionId: null },
      };
    }
  }
  next.bestScores = bestScores;
  delete next.bestScore;

  next.schemaVersion = 2;
  return next;
}

/**
 * v2 → v3 (Sprint 12): introduce per-mode difficulty + per-mode bestScores
 * + sessions[].gameMode + the modes slice.
 *
 * Rules (Sprint 12 screens.md §10.4):
 *  1. The legacy `difficulty` (single object) is moved to `difficulties.A`.
 *     B / C start at the default (auto / Lv 2). The legacy key is deleted.
 *  2. The legacy `bestScores[level]` (per-level only) is moved to
 *     `bestScores.A`. B / C are filled with empty records. The shape is
 *     normalised to `{ A: {1..5}, B: {1..5}, C: {1..5} }`.
 *  3. Every entry in `sessions[]` gains `gameMode = "A"` (only mode that
 *     existed before Sprint 12). Other fields untouched.
 *  4. `modes` slice is created with defaults if missing.
 *  5. schemaVersion is set to 3.
 */
function migrateV2toV3(parsed: Record<string, unknown>): Record<string, unknown> {
  const next: Record<string, unknown> = { ...parsed };

  // 1) difficulty → difficulties (per-mode)
  const oldDifficultyRaw = parsed.difficulty;
  const oldDifficulty = isObject(oldDifficultyRaw) ? oldDifficultyRaw : null;
  // Note: we don't fully validate here — mergeWithDefaults will clamp /
  // sanitise after migrate runs.
  next.difficulties = {
    A: oldDifficulty !== null ? { ...oldDifficulty } : buildDefaultDifficulty(),
    B: buildDefaultDifficulty(),
    C: buildDefaultDifficulty(),
  };
  delete next.difficulty;

  // 2) bestScores: level-only → mode/level
  const oldBestScores = isObject(parsed.bestScores) ? parsed.bestScores : null;
  next.bestScores = {
    A: oldBestScores !== null ? oldBestScores : buildEmptyBestScores(),
    B: buildEmptyBestScores(),
    C: buildEmptyBestScores(),
  };

  // 3) sessions[].gameMode → "A"
  if (Array.isArray(parsed.sessions)) {
    next.sessions = parsed.sessions.map((s) => {
      if (!isObject(s)) return s;
      // Preserve existing gameMode if a forward-compatible payload already
      // carried one (defensive: shouldn't happen for genuine v2 data, but
      // we'd rather not clobber a valid value).
      const gm = s.gameMode === 'A' || s.gameMode === 'B' || s.gameMode === 'C' ? s.gameMode : 'A';
      return { ...s, gameMode: gm };
    });
  }

  // 4) modes slice
  next.modes = isObject(parsed.modes) ? parsed.modes : buildDefaultModes();

  // 5) schemaVersion
  next.schemaVersion = 3;
  return next;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Best-effort transform of a payload from `fromVersion` to the current
 * schema. Returns the (possibly mutated) input — callers should still
 * pipe the result through `mergeWithDefaults` to backfill any new fields.
 *
 * Returns `null` for unrecoverable payloads (downgrade or unknown
 * version) so the caller (storage.ts) can surface a 'corrupt' load
 * error and fall back to defaults.
 */
export function migrate(parsed: unknown, fromVersion: number): unknown {
  if (fromVersion === CURRENT_SCHEMA_VERSION) return parsed;
  if (fromVersion < 1 || fromVersion > CURRENT_SCHEMA_VERSION) {
    // Downgrade or unrecognised → caller treats as corrupt.
    return null;
  }
  if (!isObject(parsed)) return null;

  let cur: Record<string, unknown> = parsed as Record<string, unknown>;
  if (fromVersion < 2) {
    cur = migrateV1toV2(cur);
  }
  if (fromVersion < 3) {
    cur = migrateV2toV3(cur);
  }
  // Future migrations slot in here:
  //   if (fromVersion < 4) cur = migrateV3ToV4(cur);
  return cur;
}

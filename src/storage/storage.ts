/**
 * GaborQuest persistent storage layer (Sprint 3).
 *
 * Public surface:
 *   - load()         — read + validate the saved state, return defaults on
 *                      first run / unavailability / corruption.
 *   - save(state)    — write the state. Idempotent, never throws.
 *   - clear()        — drop the root key entirely (used by Sprint 13's
 *                      "all-data reset").
 *   - isAvailable()  — true if localStorage can be read AND written
 *                      (private browsing returns false).
 *
 * Design rules from screens.md §2 / §7.2:
 *   - One root key (STORAGE_ROOT_KEY) holds a single JSON blob.
 *   - This module is the only thing that touches `localStorage` directly.
 *   - save() captures the entire state every time. Partial updates are not
 *     supported (so an IndexedDB swap later won't change the API).
 *   - "Saving…" / "Loading…" indicators are intentionally absent.
 *
 * Failure modes:
 *   - `localStorage` undefined / quota exceeded / permission denied →
 *     load() returns defaults with `loadError: 'unavailable'`.
 *   - `JSON.parse` failure or migrate() bail-out → defaults with
 *     `loadError: 'corrupt'`.
 *   - These signals drive the StorageErrorBanner on the Entry screen.
 */

import { migrate } from './migrate';
import { mergeWithDefaults } from './merge';
import {
  buildDefaultState,
  CURRENT_SCHEMA_VERSION,
  STORAGE_ROOT_KEY,
  type PersistedState,
} from './schema';

export type LoadError = 'unavailable' | 'corrupt' | null;

export type LoadResult = {
  state: PersistedState;
  /** Indicates the loaded state is ALL-DEFAULTS for one of these reasons.
   *  - "unavailable": localStorage cannot be used (private browsing / iframe sandbox).
   *  - "corrupt":     the stored payload existed but couldn't be decoded.
   *  - null:          either no payload yet, or load succeeded normally. */
  loadError: LoadError;
};

/** Probe whether the global `localStorage` can actually be used. We don't
 *  rely on `typeof localStorage !== 'undefined'` alone because Safari in
 *  private mode exposes the API but throws on every write. */
export function isAvailable(): boolean {
  try {
    if (typeof globalThis === 'undefined') return false;
    const ls: unknown = (globalThis as { localStorage?: unknown }).localStorage;
    if (!ls || typeof ls !== 'object') return false;
    const probeKey = `${STORAGE_ROOT_KEY}:__probe__`;
    const storage = ls as Storage;
    storage.setItem(probeKey, '1');
    storage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

/** Read the persisted blob and produce a fully populated PersistedState.
 *  Falls back to defaults on every error path. */
export function load(now: Date = new Date()): LoadResult {
  if (!isAvailable()) {
    return { state: buildDefaultState(now), loadError: 'unavailable' };
  }

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_ROOT_KEY);
  } catch {
    // Read failed even though isAvailable() probe passed — treat as unavailable.
    return { state: buildDefaultState(now), loadError: 'unavailable' };
  }

  // First run: nothing stored yet. Not an error.
  if (raw === null || raw === '') {
    return { state: buildDefaultState(now), loadError: null };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { state: buildDefaultState(now), loadError: 'corrupt' };
  }

  // Migrate if needed. migrate() returns null when it can't make sense of
  // the version (downgrade or unrecognised). screens.md §5.2 says we then
  // surface a "corrupt" load error so the user knows their data won't
  // come back.
  let migrated: unknown = parsed;
  if (
    typeof parsed === 'object' &&
    parsed !== null &&
    !Array.isArray(parsed) &&
    typeof (parsed as { schemaVersion?: unknown }).schemaVersion === 'number' &&
    (parsed as { schemaVersion: number }).schemaVersion !== CURRENT_SCHEMA_VERSION
  ) {
    migrated = migrate(parsed, (parsed as { schemaVersion: number }).schemaVersion);
    if (migrated === null) {
      return { state: buildDefaultState(now), loadError: 'corrupt' };
    }
  }

  const state = mergeWithDefaults(migrated, now);
  // Always reflect the running schema version on the loaded state so the
  // next save() writes a normalised payload.
  state.schemaVersion = CURRENT_SCHEMA_VERSION;
  return { state, loadError: null };
}

/** Persist the given state. Returns true on success, false on any error
 *  (full disk, security exception, no localStorage, etc.). */
export function save(state: PersistedState, now: Date = new Date()): boolean {
  if (!isAvailable()) return false;
  try {
    const payload: PersistedState = {
      ...state,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      // We write the wall-clock timestamp on every save so future migrations
      // can reason about "when was this last touched".
      updatedAt: now.toISOString(),
    };
    window.localStorage.setItem(STORAGE_ROOT_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/** Drop the entire root key. Sprint 3 doesn't expose this in the UI;
 *  Sprint 13's "data reset" button will. */
export function clear(): boolean {
  if (!isAvailable()) return false;
  try {
    window.localStorage.removeItem(STORAGE_ROOT_KEY);
    return true;
  } catch {
    return false;
  }
}

export { STORAGE_ROOT_KEY, buildDefaultState } from './schema';
export type { PersistedState } from './schema';

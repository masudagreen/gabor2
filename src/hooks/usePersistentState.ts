/**
 * Boot the persisted state once on mount and expose a reducer-style
 * updater that re-saves on every mutation.
 *
 * Sprint 3 wires this into App.tsx for the difficulty / settings /
 * sessions / adTimer slices. The hook intentionally stays small:
 *   - load() runs synchronously on mount.
 *   - load failures are returned alongside the state so the caller can
 *     surface the StorageErrorBanner.
 *   - save() is fired from a useEffect that watches the state object —
 *     this is fine for localStorage (sync, ~1ms) per screens.md §4.
 *
 * Why not useReducer? Most updates touch a single field and the App
 * already has a settled state shape; a setter API kept it the smaller
 * change. If we ever start needing transactional multi-field updates
 * (e.g. completing a session writes session + difficulty + adTimer),
 * we batch them in App.tsx by composing the new state object before
 * calling setState.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { isAvailable, load, save } from '../storage';
import type { LoadError, PersistedState } from '../storage';

export type UsePersistentStateReturn = {
  state: PersistedState;
  /** Replace the whole state. The new value is persisted on the next tick.
   *  Accepts either the next state or a (prev) => next updater. */
  setState: (next: PersistedState | ((prev: PersistedState) => PersistedState)) => void;
  /** Non-null when the initial load failed. Drives the StorageErrorBanner. */
  loadError: LoadError;
  /** Whether the host environment supports localStorage at all. False for
   *  e.g. private browsing / sandboxed iframes. When false, save() is a
   *  no-op but the hook still tracks state in memory. */
  storageAvailable: boolean;
};

export function usePersistentState(): UsePersistentStateReturn {
  // We compute the initial state lazily so SSR-style render passes never
  // try to touch localStorage before hydration.
  const [{ state, loadError, storageAvailable }, setBundle] = useState(() => {
    const available = isAvailable();
    const result = load();
    return {
      state: result.state,
      loadError: result.loadError,
      storageAvailable: available,
    };
  });

  // Only persist on actual changes after mount — the very first effect
  // would otherwise rewrite the same value we just loaded.
  const skipNextSaveRef = useRef(true);
  useEffect(() => {
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    save(state);
  }, [state]);

  const setState = useCallback(
    (next: PersistedState | ((prev: PersistedState) => PersistedState)) => {
      setBundle((prev) => ({
        ...prev,
        state: typeof next === 'function' ? (next as (p: PersistedState) => PersistedState)(prev.state) : next,
      }));
    },
    [],
  );

  return { state, setState, loadError, storageAvailable };
}

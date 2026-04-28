/**
 * Sprint 14 — Notification permission hook.
 *
 * Tracks the runtime `Notification.permission` value as a React state so
 * the UI re-renders on:
 *   - Initial mount (read once).
 *   - `visibilitychange` / `focus` events — the user may have toggled
 *     permission in the OS / browser settings while the tab was hidden.
 *     Without this re-read, our cached state can drift out of sync with
 *     reality (Evaluator Minor #3).
 *   - After we call `Notification.requestPermission()` ourselves.
 *
 * 4 derived states, mapped to the screens.md §0 / §3.8 / §10 contract:
 *   - 'default'     — Notification API exists but the user has not yet
 *                     decided. ON action triggers double opt-in modal.
 *   - 'granted'     — Permission granted. Reminders can be scheduled.
 *   - 'denied'      — Permission rejected. Banner displayed, Toggle locked.
 *   - 'unsupported' — `window.Notification` is undefined (e.g. older iOS
 *                     Safari). UI shows a different Banner.
 *
 * The hook NEVER throws and is safe to import in a Node test environment
 * (returns 'unsupported' when `window` is missing).
 */

import { useCallback, useEffect, useState } from 'react';

export type NotificationPermissionState =
  | 'default'
  | 'granted'
  | 'denied'
  | 'unsupported';

/** Read the current permission cache from the runtime. Pure (no side
 *  effects); safe to call in render under SSR / unit tests. */
export function readNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined') return 'unsupported';
  if (!('Notification' in window)) return 'unsupported';
  // Some embedded WebViews expose Notification but throw when read; guard.
  try {
    const p = window.Notification.permission;
    if (p === 'granted' || p === 'denied' || p === 'default') return p;
    return 'default';
  } catch {
    return 'unsupported';
  }
}

export type UseNotificationPermissionReturn = {
  /** Current 4-state permission. */
  permission: NotificationPermissionState;
  /** True iff `permission === 'unsupported'` (i.e. `Notification` is
   *  not on `window` at all). UI uses this to show the
   *  NotificationUnsupportedBanner. */
  unsupported: boolean;
  /** Request OS permission. Resolves with the 4-state value AFTER the
   *  user has dismissed the OS dialog. Equivalent to `Notification`
   *  spec semantics:
   *   - default: user closed dialog without choosing
   *   - granted: user accepted
   *   - denied: user rejected (or already-denied)
   *   - unsupported: API not available; resolves immediately
   *
   *  Always re-reads `Notification.permission` after the promise to
   *  refresh our internal state (some browsers resolve with the OLD
   *  value; we want the live one). */
  requestPermission: () => Promise<NotificationPermissionState>;
  /** Force a re-read of `Notification.permission` and update state.
   *  Exposed so caller code (e.g. after a programmatic call site)
   *  can refresh without waiting for an event. */
  refresh: () => void;
};

export function useNotificationPermission(): UseNotificationPermissionReturn {
  const [permission, setPermission] = useState<NotificationPermissionState>(() =>
    readNotificationPermission(),
  );

  const refresh = useCallback(() => {
    const next = readNotificationPermission();
    setPermission((prev) => (prev === next ? prev : next));
  }, []);

  // Re-read on visibility / focus changes so external OS-setting toggles
  // are reflected without requiring a full reload.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handler = () => refresh();
    document.addEventListener('visibilitychange', handler);
    window.addEventListener('focus', handler);
    return () => {
      document.removeEventListener('visibilitychange', handler);
      window.removeEventListener('focus', handler);
    };
  }, [refresh]);

  const requestPermission = useCallback(async (): Promise<NotificationPermissionState> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    try {
      const result = await window.Notification.requestPermission();
      // Re-read live value (some Safari versions resolve stale).
      const live = readNotificationPermission();
      const final: NotificationPermissionState =
        live !== 'unsupported'
          ? live
          : result === 'granted' || result === 'denied' || result === 'default'
            ? result
            : 'default';
      setPermission(final);
      return final;
    } catch {
      // requestPermission can throw in some embedded contexts.
      const live = readNotificationPermission();
      setPermission(live);
      return live;
    }
  }, []);

  return { permission, unsupported: permission === 'unsupported', requestPermission, refresh };
}

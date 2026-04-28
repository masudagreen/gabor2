/**
 * Sprint 14 — Reminder scheduler hook.
 *
 * Schedules in-app notifications at the user-configured times using
 * `setTimeout`. Implements the screens.md §5 / §13 contract:
 *
 *  - Schedule iff permission === "granted" AND reminder.enabled.
 *  - On Toggle OFF / time change / unmount → clearTimeout.
 *  - PRE-FIRE CHECK before constructing the Notification:
 *      1. `Notification.permission === "granted"` (live read)
 *      2. reminder.enabled is still true
 *      3. (streakReminder only) `state.streak.lastTrainedDate !== TODAY`
 *  - On `onclick` → focus the tab and navigate to "/?from=reminder".
 *  - Re-arm after each fire so the same reminder fires again the next day.
 *  - Visible to App-tsx through `useReminderScheduler({ ... })`. The hook
 *    has NO storage side effects — it's a pure scheduler.
 *
 *  This is intentionally a small in-memory scheduler. Service Worker /
 *  Push API is out of scope for Sprint 14 (screens.md §11.5 / §15.1).
 */

import { useEffect, useRef } from 'react';
import {
  computeNextFireMs,
  type ReminderKind,
} from '../session/reminderTime';
import { readNotificationPermission } from './useNotificationPermission';
import type { StoredNotifications } from '../storage/schema';
import { toLocalDateKey } from '../session/streak';

export type ReminderSchedulerInput = {
  notifications: StoredNotifications;
  /** Latest streak.lastTrainedDate for the streakReminder pre-fire check. */
  streakLastTrainedDate: string | null;
  /** Whether reminder UI is permitted at all (permission cache hint).
   *  Used as a fast-path skip; the hook ALWAYS re-reads the live runtime
   *  permission inside the pre-fire check. */
  permission: 'default' | 'granted' | 'denied' | 'unsupported';
};

const REMINDER_KINDS: readonly ReminderKind[] = ['morning', 'evening', 'streak'];

const REMINDER_COPY: Record<ReminderKind, { title: string; body: string; tag: string }> = {
  morning: {
    title: 'GaborQuest',
    body: '朝のトレーニングの時間です。3 分で OK。',
    tag: 'gaborquest-morning',
  },
  evening: {
    title: 'GaborQuest',
    body: '夜のトレーニングの時間です。今日もお疲れさま。',
    tag: 'gaborquest-evening',
  },
  streak: {
    title: 'GaborQuest',
    body: 'ストリークが途切れそうです。今からでも間に合います。',
    tag: 'gaborquest-streak',
  },
};

function getReminderState(
  kind: ReminderKind,
  notifications: StoredNotifications,
): { enabled: boolean; time: string } {
  switch (kind) {
    case 'morning':
      return notifications.morning;
    case 'evening':
      return notifications.evening;
    case 'streak':
      return notifications.streakReminder;
  }
}

/**
 * Pre-fire check — the LAST line of defense before constructing the
 * Notification. screens.md §5.5 / §13.2.
 *
 * Returns true only when:
 *   - The live `Notification.permission` is "granted" (re-read; the
 *     OS may have revoked it since we scheduled).
 *   - The reminder is still enabled in state.
 *   - For streak: the user has not already trained today.
 */
export function passesPreFireCheck(input: {
  kind: ReminderKind;
  notifications: StoredNotifications;
  streakLastTrainedDate: string | null;
  now: Date;
}): boolean {
  const { kind, notifications, streakLastTrainedDate, now } = input;
  const live = readNotificationPermission();
  if (live !== 'granted') return false;
  const r = getReminderState(kind, notifications);
  if (!r.enabled) return false;
  if (kind === 'streak') {
    const today = toLocalDateKey(now);
    if (streakLastTrainedDate === today) return false;
  }
  return true;
}

/** Construct the Notification with click → /?from=reminder semantics.
 *  Pure side-effect; no scheduling. Returns true if the OS accepted the
 *  call (or false if it threw / permission was lost between the
 *  pre-fire check and the call). */
export function fireReminder(kind: ReminderKind): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  try {
    if (window.Notification.permission !== 'granted') return false;
    const copy = REMINDER_COPY[kind];
    const n = new window.Notification(copy.title, {
      body: copy.body,
      tag: copy.tag,
    });
    n.onclick = () => {
      try {
        window.focus();
        const url = new URL(window.location.href);
        url.searchParams.set('from', 'reminder');
        // History push so the click lands on /?from=reminder. We use
        // pushState to avoid a full reload (App.tsx watches the
        // location). For external focuses (tab in background) the
        // navigation will be applied when the tab takes focus.
        window.history.replaceState({}, '', url.toString());
        // Tell the app to re-evaluate the URL (App.tsx subscribes via
        // a "popstate" listener and a window-event we dispatch).
        window.dispatchEvent(new Event('gq-from-reminder'));
        n.close();
      } catch {
        // Best-effort. The notification still showed.
      }
    };
    return true;
  } catch {
    return false;
  }
}

export function useReminderScheduler(input: ReminderSchedulerInput): void {
  const { notifications, permission } = input;
  void input.streakLastTrainedDate; // captured via inputRef for the pre-fire check
  // Keep the latest input in a ref so the timer callback always sees
  // current state without us having to clear/re-arm on every trivial
  // re-render. We *do* re-arm on enabled / time / permission changes
  // (those affect the schedule itself).
  const inputRef = useRef(input);
  inputRef.current = input;

  useEffect(() => {
    // Fast bail-out paths.
    if (typeof window === 'undefined') return;
    if (!('Notification' in window)) return;
    if (permission !== 'granted') return;

    const timers: number[] = [];

    const arm = (kind: ReminderKind) => {
      const r = getReminderState(kind, notifications);
      if (!r.enabled) return;
      const nowMs = Date.now();
      const fireAt = computeNextFireMs(r.time, new Date(nowMs));
      const delay = Math.max(0, fireAt - nowMs);
      // Cap at 24h so arithmetic glitches never schedule a multi-day
      // setTimeout (some browsers clamp at int32 ~24.85d, but we want
      // a tighter ceiling).
      const cappedDelay = Math.min(delay, 24 * 60 * 60 * 1000);
      const id = window.setTimeout(() => {
        // PRE-FIRE check using the latest input (ref).
        const current = inputRef.current;
        const ok = passesPreFireCheck({
          kind,
          notifications: current.notifications,
          streakLastTrainedDate: current.streakLastTrainedDate,
          now: new Date(),
        });
        if (ok) fireReminder(kind);
        // Re-arm for tomorrow regardless of whether we fired (so daily
        // schedule continues). The pre-fire check will skip again
        // tomorrow if the user has trained or toggled OFF in the
        // meantime.
        arm(kind);
      }, cappedDelay);
      timers.push(id);
    };

    for (const k of REMINDER_KINDS) arm(k);

    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
    // We deliberately omit `streakLastTrainedDate` from the deps: it
    // changes every time the user finishes a session, but we don't want
    // to re-arm timers on every session (the pre-fire check reads
    // inputRef.current to see the latest value). Re-armings are only
    // needed when the schedule itself changes (enabled / time /
    // permission).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    notifications.morning.enabled,
    notifications.morning.time,
    notifications.evening.enabled,
    notifications.evening.time,
    notifications.streakReminder.enabled,
    permission,
  ]);
}

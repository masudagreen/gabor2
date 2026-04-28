/**
 * Sprint 14 — Reminder / notifications unit tests.
 *
 * Run with: `npx tsx tests/sprint14-reminders.test.ts`
 *
 * カバー範囲：
 * - schemaVersion 据え置き (3) + notifications additive
 * - mergeWithDefaults：欠落 notifications を defaults で埋める
 * - mergeWithDefaults：malformed time / streakReminder.time fixed at 22:00
 * - reminderTime: parseHHMM / formatHHMMShort / computeNextFireMs
 * - passesPreFireCheck: permission / enabled / streak conditions
 * - "OFF で送信ゼロ"：disabled reminder must not pass pre-fire check
 */

import {
  buildDefaultNotifications,
  buildDefaultState,
  CURRENT_SCHEMA_VERSION,
  DEFAULT_EVENING_TIME,
  DEFAULT_MORNING_TIME,
  STREAK_REMINDER_TIME,
} from '../src/storage/schema';
import { mergeWithDefaults } from '../src/storage/merge';
import {
  computeNextFireMs,
  formatHHMMShort,
  normaliseHHMM,
  parseHHMM,
} from '../src/session/reminderTime';
import { passesPreFireCheck } from '../src/hooks/useReminderScheduler';

let passed = 0;
const failures: Array<{ name: string; err: unknown }> = [];

function it(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push({ name, err: e });
    console.error(`  FAIL  ${name}\n    ${(e as Error).message}`);
  }
}

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

console.log('Sprint 14 — Reminder unit tests');

/* ============== Schema / defaults ============== */

it('CURRENT_SCHEMA_VERSION is unchanged at 3 (Sprint 14 据え置き)', () => {
  assert(CURRENT_SCHEMA_VERSION === 3, `expected 3, got ${CURRENT_SCHEMA_VERSION}`);
});

it('buildDefaultState includes notifications with proper defaults', () => {
  const def = buildDefaultState();
  const n = def.settings.notifications;
  assert(n.morning.enabled === false, 'morning enabled false');
  assert(n.morning.time === DEFAULT_MORNING_TIME, 'morning time 08:00');
  assert(n.evening.enabled === false, 'evening enabled false');
  assert(n.evening.time === DEFAULT_EVENING_TIME, 'evening time 21:00');
  assert(n.streakReminder.enabled === false, 'streak enabled false');
  assert(n.streakReminder.time === STREAK_REMINDER_TIME, 'streak time 22:00');
  assert(n.lastFiredAt === null, 'lastFiredAt null');
  assert(n.permissionState === 'default', 'permissionState default');
});

it('buildDefaultNotifications matches buildDefaultState slice', () => {
  const a = buildDefaultNotifications();
  const b = buildDefaultState().settings.notifications;
  assert(JSON.stringify(a) === JSON.stringify(b), 'two builders agree');
});

/* ============== mergeWithDefaults ============== */

it('mergeWithDefaults fills missing notifications field', () => {
  // pre-Sprint-14 payload — settings carries nothing about notifications.
  const partial = {
    schemaVersion: 3,
    settings: {
      sound: true,
      // notifications missing entirely
    },
  };
  const merged = mergeWithDefaults(partial, new Date());
  const n = merged.settings.notifications;
  assert(n.morning.enabled === false, 'fills morning default');
  assert(n.morning.time === '08:00', 'fills morning time default');
  assert(n.evening.time === '21:00', 'fills evening time default');
  assert(n.streakReminder.time === '22:00', 'streak fixed 22:00');
  assert(n.permissionState === 'default', 'fills permissionState');
  // user value preserved
  assert(merged.settings.sound === true, 'preserves user sound');
});

it('mergeWithDefaults preserves user-set times and enabled flags', () => {
  const partial = {
    schemaVersion: 3,
    settings: {
      notifications: {
        morning: { enabled: true, time: '07:30' },
        evening: { enabled: false, time: '22:15' },
        streakReminder: { enabled: true },
        lastFiredAt: '2026-04-25T08:00:00.000Z',
        permissionState: 'granted',
      },
    },
  };
  const merged = mergeWithDefaults(partial, new Date());
  const n = merged.settings.notifications;
  assert(n.morning.enabled === true, 'morning enabled preserved');
  assert(n.morning.time === '07:30', 'morning time preserved');
  assert(n.evening.time === '22:15', 'evening time preserved');
  assert(n.streakReminder.enabled === true, 'streak enabled preserved');
  // streakReminder.time is **forced** to 22:00 even if a payload supplies otherwise.
  assert(n.streakReminder.time === '22:00', 'streak time forced 22:00');
  assert(n.lastFiredAt === '2026-04-25T08:00:00.000Z', 'lastFiredAt preserved');
  assert(n.permissionState === 'granted', 'permissionState preserved');
});

it('mergeWithDefaults rejects malformed times and falls back to defaults', () => {
  const partial = {
    schemaVersion: 3,
    settings: {
      notifications: {
        morning: { enabled: true, time: '25:99' }, // invalid
        evening: { enabled: true, time: 'abc' }, // invalid
        streakReminder: { enabled: false, time: 'xx' },
        permissionState: 'pumpkin', // invalid
      },
    },
  };
  const merged = mergeWithDefaults(partial, new Date());
  const n = merged.settings.notifications;
  assert(n.morning.time === '08:00', 'morning time falls back');
  assert(n.evening.time === '21:00', 'evening time falls back');
  assert(n.streakReminder.time === '22:00', 'streak time forced');
  assert(n.permissionState === 'default', 'permissionState falls back');
});

it('mergeWithDefaults normalises "8:00" → "08:00"', () => {
  const partial = {
    schemaVersion: 3,
    settings: {
      notifications: {
        morning: { enabled: true, time: '8:00' },
      },
    },
  };
  const merged = mergeWithDefaults(partial, new Date());
  assert(merged.settings.notifications.morning.time === '08:00', 'zero-padded');
});

/* ============== reminderTime helpers ============== */

it('parseHHMM accepts H:mm and HH:mm; rejects junk', () => {
  assert(JSON.stringify(parseHHMM('8:00')) === '{"h":8,"m":0}', 'H:mm');
  assert(JSON.stringify(parseHHMM('08:00')) === '{"h":8,"m":0}', 'HH:mm');
  assert(JSON.stringify(parseHHMM('21:30')) === '{"h":21,"m":30}', 'evening');
  assert(parseHHMM('25:00') === null, 'rejects out-of-range hour');
  assert(parseHHMM('12:60') === null, 'rejects out-of-range minute');
  assert(parseHHMM('') === null, 'rejects empty');
  assert(parseHHMM('xx:yy') === null, 'rejects junk');
});

it('formatHHMMShort drops leading zero on hour but keeps minute', () => {
  assert(formatHHMMShort('08:00') === '8:00', '08:00 → 8:00');
  assert(formatHHMMShort('21:30') === '21:30', '21:30 unchanged');
  assert(formatHHMMShort('22:00') === '22:00', '22:00 unchanged');
  assert(formatHHMMShort('00:00') === '0:00', '00:00 → 0:00');
});

it('normaliseHHMM zero-pads', () => {
  assert(normaliseHHMM('8:00') === '08:00', 'pads hour');
  assert(normaliseHHMM('08:05') === '08:05', 'kept');
  assert(normaliseHHMM('99:99') === null, 'malformed → null');
});

it('computeNextFireMs schedules tomorrow when today already passed', () => {
  // 2026-04-26 14:00 local. Reminder at 08:00 → tomorrow 08:00.
  const now = new Date('2026-04-26T14:00:00');
  const t = computeNextFireMs('08:00', now);
  const expected = new Date('2026-04-27T08:00:00').getTime();
  assert(t === expected, `expected ${expected}, got ${t}`);
});

it('computeNextFireMs schedules today when time still ahead', () => {
  const now = new Date('2026-04-26T14:00:00');
  const t = computeNextFireMs('21:00', now);
  const expected = new Date('2026-04-26T21:00:00').getTime();
  assert(t === expected, `expected ${expected}, got ${t}`);
});

it('computeNextFireMs returns NaN for malformed time', () => {
  const now = new Date('2026-04-26T14:00:00');
  const t = computeNextFireMs('xx:yy', now);
  assert(Number.isNaN(t), 'NaN');
});

/* ============== Pre-fire check (the "OFF で送信ゼロ" guard) ==============
 *
 *  The hook tests a live `Notification.permission` read in a browser; in
 *  Node it falls back to "unsupported". To exercise the logic we patch
 *  `globalThis.window` minimally.
 */

function withMockNotificationPermission(perm: 'granted' | 'denied' | 'default', fn: () => void) {
  const before = (globalThis as { window?: unknown }).window;
  (globalThis as { window: unknown }).window = {
    Notification: { permission: perm },
  };
  try {
    fn();
  } finally {
    (globalThis as { window?: unknown }).window = before;
  }
}

it('passesPreFireCheck blocks when permission is not granted', () => {
  const n = buildDefaultNotifications();
  n.morning.enabled = true;
  withMockNotificationPermission('denied', () => {
    const ok = passesPreFireCheck({
      kind: 'morning',
      notifications: n,
      streakLastTrainedDate: null,
      now: new Date(),
    });
    assert(ok === false, 'denied → blocked');
  });
  withMockNotificationPermission('default', () => {
    const ok = passesPreFireCheck({
      kind: 'morning',
      notifications: n,
      streakLastTrainedDate: null,
      now: new Date(),
    });
    assert(ok === false, 'default → blocked');
  });
});

it('passesPreFireCheck blocks when reminder is disabled', () => {
  const n = buildDefaultNotifications();
  // morning.enabled === false (default)
  withMockNotificationPermission('granted', () => {
    const ok = passesPreFireCheck({
      kind: 'morning',
      notifications: n,
      streakLastTrainedDate: null,
      now: new Date(),
    });
    assert(ok === false, 'disabled → blocked');
  });
});

it('passesPreFireCheck allows when permission granted + enabled', () => {
  const n = buildDefaultNotifications();
  n.morning.enabled = true;
  withMockNotificationPermission('granted', () => {
    const ok = passesPreFireCheck({
      kind: 'morning',
      notifications: n,
      streakLastTrainedDate: null,
      now: new Date(),
    });
    assert(ok === true, 'granted + enabled → allow');
  });
});

it('passesPreFireCheck blocks streak reminder when user trained today', () => {
  const n = buildDefaultNotifications();
  n.streakReminder.enabled = true;
  withMockNotificationPermission('granted', () => {
    const today = new Date('2026-04-26T22:00:00');
    const todayKey = '2026-04-26';
    const ok = passesPreFireCheck({
      kind: 'streak',
      notifications: n,
      streakLastTrainedDate: todayKey,
      now: today,
    });
    assert(ok === false, 'trained today → streak skipped');
  });
});

it('passesPreFireCheck allows streak reminder when user has not trained today', () => {
  const n = buildDefaultNotifications();
  n.streakReminder.enabled = true;
  withMockNotificationPermission('granted', () => {
    const today = new Date('2026-04-26T22:00:00');
    const ok = passesPreFireCheck({
      kind: 'streak',
      notifications: n,
      streakLastTrainedDate: '2026-04-25', // yesterday
      now: today,
    });
    assert(ok === true, 'not trained today → fire');
  });
});

it('OFF で送信ゼロ：toggling enabled OFF mid-flight blocks the fire', () => {
  // Simulates: timer fires while user has just toggled OFF in another tab.
  const n = buildDefaultNotifications();
  n.morning.enabled = false; // the live state
  withMockNotificationPermission('granted', () => {
    const ok = passesPreFireCheck({
      kind: 'morning',
      notifications: n,
      streakLastTrainedDate: null,
      now: new Date(),
    });
    assert(ok === false, 'OFF in state → no fire (仕様 §10 受け入れ基準)');
  });
});

console.log('---');
if (failures.length === 0) {
  console.log(`All ${passed} tests passed.`);
  process.exit(0);
} else {
  console.error(`${failures.length} of ${passed + failures.length} tests failed.`);
  process.exit(1);
}

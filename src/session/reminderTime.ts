/**
 * Sprint 14 — Reminder time utilities (pure, easily unit-tested).
 *
 *  - `parseHHMM` / `formatHHMMShort` for "HH:mm" ↔ "H:mm" conversions.
 *  - `computeNextFireMs(time, now)` returns the millisecond timestamp of
 *    the next occurrence of `time` (today if it has not yet passed,
 *    otherwise the same time tomorrow). Used by useReminderScheduler.
 */

export type ReminderKind = 'morning' | 'evening' | 'streak';

/** Parse a "HH:mm" or "H:mm" string. Returns null on malformed input. */
export function parseHHMM(s: string): { h: number; m: number } | null {
  const match = s.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return { h, m };
}

/** Format a "HH:mm" string for display: drops the leading zero on hour
 *  but keeps it on minute. Example: "08:00" → "8:00", "21:30" → "21:30". */
export function formatHHMMShort(s: string): string {
  const p = parseHHMM(s);
  if (!p) return s;
  return `${p.h}:${String(p.m).padStart(2, '0')}`;
}

/** Normalise a "H:mm" or "HH:mm" string to "HH:mm" (zero-padded hour).
 *  Returns null on malformed input. */
export function normaliseHHMM(s: string): string | null {
  const p = parseHHMM(s);
  if (!p) return null;
  return `${String(p.h).padStart(2, '0')}:${String(p.m).padStart(2, '0')}`;
}

/**
 * Returns the millisecond timestamp of the next occurrence of `timeStr`
 * (a "HH:mm" string). If today's instance is already in the past relative
 * to `now`, schedule for the same time tomorrow.
 *
 * Returns NaN on malformed input — callers should guard.
 */
export function computeNextFireMs(timeStr: string, now: Date): number {
  const p = parseHHMM(timeStr);
  if (!p) return Number.NaN;
  const candidate = new Date(now);
  candidate.setHours(p.h, p.m, 0, 0);
  if (candidate.getTime() <= now.getTime()) {
    // Already passed today; schedule for tomorrow.
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate.getTime();
}

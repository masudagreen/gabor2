/**
 * Sprint 7: Pure aggregation functions for the progress dashboard.
 *
 * All functions here:
 *   - Operate on `StoredSession[]` from the persistence layer.
 *   - Are total: empty arrays return zero values, never throw.
 *   - Use the local timezone YYYY-MM-DD for "same day" comparisons (matches
 *     the Sprint 5 isSameLocalDay convention used by DistanceCard).
 *
 * Sprint 7 design (sprint-7/screens.md §8) requires that only `completed === true`
 * sessions count toward the cumulative metrics — aborted runs are recorded but
 * excluded from the dashboard.
 */

import type { StoredSession } from '../storage/schema';
import type { DifficultyLevel } from './difficulty';

/** Format a Date as a local-timezone "YYYY-MM-DD" key. */
export function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parse an ISO timestamp from `sessions[]` into a local Date.
 *  Returns null when the input is missing or unparseable (defensive against
 *  legacy / corrupted records that survived `mergeWithDefaults`). */
export function parseSessionDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

/** Cumulative metrics displayed in the StatBigTile row. */
export type ProgressTotals = {
  totalSessions: number; // completed count
  totalMinutes: number; // floor(sum(elapsedSeconds) / 60)
  /** Average accuracy in 0..100 (rounded), or null when no completed sessions. */
  avgAccuracyPct: number | null;
};

export function computeTotals(sessions: readonly StoredSession[]): ProgressTotals {
  let count = 0;
  let secondsSum = 0;
  let accSum = 0;
  for (const s of sessions) {
    if (!s || !s.completed) continue;
    count += 1;
    secondsSum += Math.max(0, s.durationSec ?? 0);
    if (typeof s.stats?.accuracy === 'number') {
      accSum += s.stats.accuracy;
    }
  }
  return {
    totalSessions: count,
    totalMinutes: Math.floor(secondsSum / 60),
    avgAccuracyPct: count === 0 ? null : Math.round((accSum / count) * 100),
  };
}

/** A single heatmap cell: a date plus the count of completed sessions on it. */
export type HeatmapCell = {
  /** YYYY-MM-DD local key (for React keys / aria-label generation). */
  dateKey: string;
  /** Local Date at midnight for label generation (year/month/day). */
  date: Date;
  /** Day-of-week index, 0 = Sunday … 6 = Saturday (Date#getDay convention). */
  dow: number;
  /** Count of completed sessions on this day. */
  count: number;
  /** Discrete level: 0 (none) / 1 / 2 / 3 / 4 (≥4 sessions). */
  step: 0 | 1 | 2 | 3 | 4;
  /** True when this cell is in the future relative to `today`. */
  isFuture: boolean;
  /** True when this cell == today. */
  isToday: boolean;
};

/** A heatmap column = 1 calendar week, oldest → newest left-to-right.
 *  Each column has 7 cells, Monday (row 0) → Sunday (row 6). */
export type HeatmapColumn = HeatmapCell[];

/**
 * Build a 7-column × 7-row heatmap matrix anchored to `today`.
 *
 *  - The rightmost column ends with the current day's row.
 *  - Cells AFTER `today` within the current week are flagged isFuture.
 *  - Rows are Monday-first (per components.md §HeatmapStrip).
 */
export function buildHeatmap(
  sessions: readonly StoredSession[],
  today: Date = new Date(),
): HeatmapColumn[] {
  // Bucket completed sessions by local-date key.
  const counts = new Map<string, number>();
  for (const s of sessions) {
    if (!s || !s.completed) continue;
    const d = parseSessionDate(s.startedAt);
    if (!d) continue;
    const key = localDateKey(d);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  // Compute the Monday of `today`'s week (Mon=0 row offset).
  const todayDow = today.getDay(); // 0 = Sun, 1 = Mon, ...
  const monOffset = (todayDow + 6) % 7; // distance from this week's Monday
  const thisMonday = new Date(today);
  thisMonday.setHours(0, 0, 0, 0);
  thisMonday.setDate(today.getDate() - monOffset);

  // Earliest column = 6 weeks back from this Monday.
  const earliestMonday = new Date(thisMonday);
  earliestMonday.setDate(thisMonday.getDate() - 6 * 7);

  const todayKey = localDateKey(today);
  const todayMid = new Date(today);
  todayMid.setHours(0, 0, 0, 0);

  const columns: HeatmapColumn[] = [];
  for (let wi = 0; wi < 7; wi++) {
    const col: HeatmapColumn = [];
    for (let di = 0; di < 7; di++) {
      const d = new Date(earliestMonday);
      d.setDate(earliestMonday.getDate() + wi * 7 + di);
      const key = localDateKey(d);
      const count = counts.get(key) ?? 0;
      const step = (count >= 4 ? 4 : count) as 0 | 1 | 2 | 3 | 4;
      const isFuture = d.getTime() > todayMid.getTime();
      const isToday = key === todayKey;
      col.push({
        dateKey: key,
        date: d,
        // Date#getDay: 0=Sun … 6=Sat; we re-encode for consumers that want
        // Monday-first by exposing both via the row index from the array.
        dow: d.getDay(),
        count,
        step,
        isFuture,
        isToday,
      });
    }
    columns.push(col);
  }
  return columns;
}

/** Calendar-month summary: which days within a month had ≥1 completed session. */
export type CalendarDayState =
  | 'untrained'
  | 'completed'
  | 'today-completed'
  | 'today-pending'
  | 'future';

export type CalendarDay = {
  /** 1-based day-of-month. */
  day: number;
  date: Date;
  dateKey: string;
  /** 0 = Sun … 6 = Sat (matches Date#getDay()). */
  dow: number;
  state: CalendarDayState;
};

export type CalendarMonth = {
  year: number;
  month: number; // 0-11
  /** First day's day-of-week, 0 = Sun, used for grid padding. */
  firstDayDow: number;
  daysInMonth: number;
  days: CalendarDay[];
};

export function buildCalendarMonth(
  year: number,
  month: number,
  sessions: readonly StoredSession[],
  today: Date = new Date(),
): CalendarMonth {
  // Collect completed days for this month.
  const completedKeys = new Set<string>();
  for (const s of sessions) {
    if (!s || !s.completed) continue;
    const d = parseSessionDate(s.startedAt);
    if (!d) continue;
    if (d.getFullYear() === year && d.getMonth() === month) {
      completedKeys.add(localDateKey(d));
    }
  }

  const first = new Date(year, month, 1);
  const firstDayDow = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const todayMid = new Date(today);
  todayMid.setHours(0, 0, 0, 0);
  const todayKey = localDateKey(today);

  const days: CalendarDay[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    const key = localDateKey(d);
    const isCompleted = completedKeys.has(key);
    const isToday = key === todayKey;
    const isFuture = d.getTime() > todayMid.getTime();
    let state: CalendarDayState;
    if (isFuture) state = 'future';
    else if (isToday && isCompleted) state = 'today-completed';
    else if (isToday) state = 'today-pending';
    else if (isCompleted) state = 'completed';
    else state = 'untrained';
    days.push({
      day,
      date: d,
      dateKey: key,
      dow: d.getDay(),
      state,
    });
  }

  return { year, month, firstDayDow, daysInMonth, days };
}

/** Whether the calendar can step backwards to a month with at least one
 *  session. Used to disable the "◀ 前月へ" button at the boundary. */
export function hasSessionsBefore(
  sessions: readonly StoredSession[],
  year: number,
  month: number,
): boolean {
  const boundary = new Date(year, month, 1).getTime();
  for (const s of sessions) {
    if (!s || !s.completed) continue;
    const d = parseSessionDate(s.startedAt);
    if (!d) continue;
    if (d.getTime() < boundary) return true;
  }
  return false;
}

/** A single point on the trend chart. */
export type TrendPoint = {
  /** Date the underlying session ended at. */
  date: Date;
  /** Pre-formatted "M/D" for axis labels. */
  monthDay: string;
  /** Difficulty level 1..5. */
  level: DifficultyLevel;
  /** Accuracy in 0..100. */
  accuracyPct: number;
};

/** Build the up-to-30-most-recent completed sessions in chronological order. */
export function buildTrendPoints(sessions: readonly StoredSession[]): TrendPoint[] {
  // Filter completed and parseable, then sort by startedAt ascending.
  const completed = sessions
    .filter((s): s is StoredSession => Boolean(s && s.completed))
    .map((s) => {
      const d = parseSessionDate(s.startedAt) ?? parseSessionDate(s.endedAt);
      return d ? { d, s } : null;
    })
    .filter((x): x is { d: Date; s: StoredSession } => x !== null);

  completed.sort((a, b) => a.d.getTime() - b.d.getTime());
  // Keep last 30.
  const tail = completed.slice(-30);
  return tail.map(({ d, s }) => ({
    date: d,
    monthDay: `${d.getMonth() + 1}/${d.getDate()}`,
    level: s.level,
    accuracyPct: Math.round((s.stats?.accuracy ?? 0) * 100),
  }));
}

import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';
import {
  buildCalendarMonth,
  hasSessionsBefore,
  type CalendarDay,
  type CalendarMonth,
} from '../session/aggregations';
import type { StoredSession } from '../storage/schema';
import './CalendarView.css';

export type CalendarViewProps = {
  /** Persistence-layer session list. The component derives the calendar
   *  state inside `useMemo` so callers can pass the same array reference
   *  every render without recomputing. */
  sessions: readonly StoredSession[];
  /** "Today" — defaults to `new Date()`. Tests can pin this to a fixed date. */
  today?: Date;
};

const WEEKDAY_HEAD = ['日', '月', '火', '水', '木', '金', '土'];
const SPOKEN_WEEKDAY = ['日', '月', '火', '水', '木', '金', '土'];

/** A small inline SVG check that satisfies the components.md §CalendarView
 *  spec verbatim (polyline 5 12 → 10 17 → 19 7, stroke 1.8, --success). */
function CalCheck() {
  return (
    <svg
      className="gq-cal__check"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="5 12 10 17 19 7" />
    </svg>
  );
}

/** A small inline SVG hollow circle for the today-pending state. */
function CalPendingDot() {
  return (
    <svg
      className="gq-cal__pending"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

/**
 * Sprint 7 CalendarView (components.md §CalendarView).
 *
 *  - Always shows a 7-column month grid; previous-month days are NOT
 *    rendered ("outside" cells are visually hidden, per simplicity choice).
 *  - The "前月へ" IconButton disables itself once we'd step before the
 *    earliest completed session's month (or the current month when no
 *    sessions exist).
 *  - Cells are non-interactive in Sprint 7 (`role="gridcell"` only). The
 *    Sprint 8 / 9 backlog calls out per-day session detail modals.
 */
export function CalendarView({ sessions, today = new Date() }: CalendarViewProps) {
  // The currently displayed month (year, monthIndex 0-11).
  const [displayed, setDisplayed] = useState<{ year: number; month: number }>(
    () => ({ year: today.getFullYear(), month: today.getMonth() }),
  );

  // Build cell metadata for the displayed month from the sessions list.
  const monthData: CalendarMonth = useMemo(
    () => buildCalendarMonth(displayed.year, displayed.month, sessions, today),
    [displayed.year, displayed.month, sessions, today],
  );

  // Disabled state for the prev / next buttons.
  const canGoPrev = useMemo(
    () => hasSessionsBefore(sessions, displayed.year, displayed.month),
    [sessions, displayed.year, displayed.month],
  );
  const isCurrentMonth =
    displayed.year === today.getFullYear() && displayed.month === today.getMonth();
  const canGoNext = !isCurrentMonth;

  const goPrev = useCallback(() => {
    if (!canGoPrev) return;
    setDisplayed((cur) => {
      const m = cur.month - 1;
      if (m < 0) return { year: cur.year - 1, month: 11 };
      return { year: cur.year, month: m };
    });
  }, [canGoPrev]);

  const goNext = useCallback(() => {
    if (!canGoNext) return;
    setDisplayed((cur) => {
      const m = cur.month + 1;
      if (m > 11) return { year: cur.year + 1, month: 0 };
      return { year: cur.year, month: m };
    });
  }, [canGoNext]);

  const goToday = useCallback(() => {
    setDisplayed({ year: today.getFullYear(), month: today.getMonth() });
    // Briefly emphasise the today cell.
    if (todayRef.current) {
      todayRef.current.classList.add('gq-cal__cell--pulse');
      window.setTimeout(() => {
        todayRef.current?.classList.remove('gq-cal__cell--pulse');
      }, 600);
    }
  }, [today]);

  const todayRef = useRef<HTMLDivElement | null>(null);

  // disabled-coming convention: prev IconButton uses aria-disabled (not the
  // HTML disabled attribute) so SR users still hear "前月へ、無効".
  const handleNavGuard = (
    enabled: boolean,
    fn: () => void,
  ) => {
    return {
      onClick: (e: MouseEvent<HTMLButtonElement>) => {
        if (!enabled) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        fn();
      },
      onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
        if (!enabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
    };
  };

  const monthLabel = `${displayed.year} 年 ${displayed.month + 1} 月`;
  const titleId = useId();

  return (
    <section className="gq-cal" aria-labelledby={titleId}>
      <h2 id={titleId} className="gq-cal__title">
        カレンダー
      </h2>
      <div className="gq-cal__month-row">
        <button
          type="button"
          className="gq-cal__nav"
          aria-label="前月へ"
          aria-disabled={!canGoPrev || undefined}
          {...handleNavGuard(canGoPrev, goPrev)}
        >
          <ChevronLeftIcon />
        </button>
        <span className="gq-cal__month-label" aria-live="polite">
          {monthLabel}
        </span>
        <button
          type="button"
          className="gq-cal__nav"
          aria-label="次月へ"
          aria-disabled={!canGoNext || undefined}
          {...handleNavGuard(canGoNext, goNext)}
        >
          <ChevronRightIcon />
        </button>
        <button
          type="button"
          className="gq-cal__today-btn"
          aria-label="今日に戻る"
          onClick={goToday}
        >
          今日へ
        </button>
      </div>
      <div className="gq-cal__weekday-row" aria-hidden="true">
        {WEEKDAY_HEAD.map((w) => (
          <span key={w} className="gq-cal__weekday">
            {w}
          </span>
        ))}
      </div>
      <div
        className="gq-cal__grid"
        role="grid"
        aria-label={`${monthLabel}のカレンダー`}
      >
        {/* Leading padding cells before day 1. */}
        {Array.from({ length: monthData.firstDayDow }).map((_, i) => (
          <div
            key={`pad-${i}`}
            className="gq-cal__cell gq-cal__cell--outside"
            role="gridcell"
            aria-hidden="true"
          />
        ))}
        {monthData.days.map((d) => (
          <CalCell
            key={d.dateKey}
            day={d}
            month={monthData.month}
            todayRef={d.state === 'today-completed' || d.state === 'today-pending' ? todayRef : null}
          />
        ))}
      </div>
    </section>
  );
}

type CalCellProps = {
  day: CalendarDay;
  month: number;
  todayRef: React.MutableRefObject<HTMLDivElement | null> | null;
};

function CalCell({ day, month, todayRef }: CalCellProps) {
  const dowName = SPOKEN_WEEKDAY[day.dow];
  const baseLabel = `${month + 1} 月 ${day.day} 日（${dowName}）`;

  let label = baseLabel;
  switch (day.state) {
    case 'completed':
      label += '：完了';
      break;
    case 'today-completed':
      label += '：今日、完了';
      break;
    case 'today-pending':
      label += '：今日、未完了';
      break;
    case 'future':
      label += '：未来';
      break;
    case 'untrained':
    default:
      label += '：未訓練';
      break;
  }

  const isCompleted = day.state === 'completed' || day.state === 'today-completed';
  const isToday = day.state === 'today-completed' || day.state === 'today-pending';
  const isPending = day.state === 'today-pending';
  const isFuture = day.state === 'future';

  const cls = [
    'gq-cal__cell',
    isCompleted ? 'gq-cal__cell--completed' : '',
    isToday ? 'gq-cal__cell--today' : '',
    isPending ? 'gq-cal__cell--today-pending' : '',
    isFuture ? 'gq-cal__cell--future' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={todayRef ?? undefined}
      className={cls}
      role="gridcell"
      aria-label={label}
      aria-current={isToday ? 'date' : undefined}
    >
      <span className="gq-cal__day-num">{day.day}</span>
      {isCompleted ? <CalCheck /> : null}
      {isPending && !isCompleted ? <CalPendingDot /> : null}
    </div>
  );
}

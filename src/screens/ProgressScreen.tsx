import { useMemo, type ReactNode } from 'react';
import { BackHeader } from '../ui/BackHeader';
import { CalendarView } from '../ui/CalendarView';
import { EmptyState } from '../ui/EmptyState';
import { HeatmapStrip } from '../ui/HeatmapStrip';
import { StatBigTile } from '../ui/StatBigTile';
import { TrendChart } from '../ui/TrendChart';
import {
  BarChartIcon,
  CheckCircleIcon,
  ClockIcon,
  TargetIcon,
} from '../ui/icons';
import {
  buildHeatmap,
  buildTrendPoints,
  computeTotals,
} from '../session/aggregations';
import type { StoredSession } from '../storage/schema';
import './ProgressScreen.css';

export type ProgressScreenProps = {
  /** Persistence-layer session list. The component aggregates totals,
   *  heatmap, calendar, and trend data here so the parent doesn't need to
   *  know about progress-specific shapes. */
  sessions: readonly StoredSession[];
  /** Returns to Home (BackHeader and EmptyState CTA both call this with no
   *  arguments; the EmptyState CTA additionally signals "start training"
   *  via the second callback). */
  onBackToHome: () => void;
  /** Triggered by the EmptyState CTA. Routes through Home → DistanceCard
   *  → Training (per screens.md §4.2). The screen merely surfaces the
   *  request — App.tsx owns the navigation. */
  onStartTraining: () => void;
  /** Optional banner above the body (StorageError reuse). */
  banner?: ReactNode;
};

/**
 * Sprint 7 ProgressScreen.
 *
 * Layout (top → bottom):
 *   1. BackHeader (initial focus on the <h1>).
 *   2. (optional) StorageErrorBanner.
 *   3. ProgressHeader: 3 × StatBigTile.
 *   4. Body — depending on whether any completed session exists:
 *      - empty: single EmptyState card (no heatmap / calendar / trend).
 *      - non-empty: HeatmapStrip / CalendarView / TrendChart cards.
 *   5. Footer with the medical disclaimer (always shown).
 *
 * Empty-state contract (受け入れ基準 #3): even with 0 sessions the screen
 * renders without throwing. ProgressHeader still mounts with all-zero
 * tiles so the user sees their dashboard structure on day 1.
 */
export function ProgressScreen({
  sessions,
  onBackToHome,
  onStartTraining,
  banner,
}: ProgressScreenProps) {
  const today = useMemo(() => new Date(), []);

  // Cumulative metrics; defaults gracefully to 0 / null on empty input.
  const totals = useMemo(() => computeTotals(sessions), [sessions]);

  // Heatmap and trend points are independent of the calendar's displayed
  // month. The calendar manages its own cursor inside the component.
  const heatmapColumns = useMemo(
    () => buildHeatmap(sessions, today),
    [sessions, today],
  );
  const trendPoints = useMemo(() => buildTrendPoints(sessions), [sessions]);

  const isEmpty = totals.totalSessions === 0;

  return (
    <main className="gq-pscreen" role="main" aria-labelledby="gq-pscreen-title">
      <BackHeader title="進捗" onBack={onBackToHome} />

      <div className="gq-pscreen__stack">
        <span id="gq-pscreen-title" className="sr-only">
          進捗ダッシュボード
        </span>

        {banner ? <div className="gq-pscreen__banner">{banner}</div> : null}

        <section className="gq-pscreen__header" aria-label="累計指標">
          <StatBigTile
            icon={<CheckCircleIcon />}
            label="累計セッション"
            value={String(totals.totalSessions)}
            unit="回"
            empty={isEmpty}
            ariaLabel={`累計セッション数 ${totals.totalSessions} 回`}
          />
          <StatBigTile
            icon={<ClockIcon />}
            label="累計トレーニング"
            value={String(totals.totalMinutes)}
            unit="分"
            empty={isEmpty}
            ariaLabel={`累計トレーニング時間 ${totals.totalMinutes} 分`}
          />
          <StatBigTile
            icon={<TargetIcon />}
            label="平均正答率"
            value={
              totals.avgAccuracyPct === null ? null : String(totals.avgAccuracyPct)
            }
            unit={totals.avgAccuracyPct === null ? undefined : '%'}
            empty={isEmpty}
            ariaLabel={
              totals.avgAccuracyPct === null
                ? '平均正答率 未記録'
                : `平均正答率 ${totals.avgAccuracyPct} パーセント`
            }
          />
        </section>

        {isEmpty ? (
          <EmptyState
            icon={<BarChartIcon />}
            title="まだトレーニング記録がありません"
            description={
              '最初のトレーニングを完了すると、ここに進捗が積み上がっていきます。\n3 分から始められます。'
            }
            cta={{
              label: 'トレーニングを始める',
              onClick: onStartTraining,
              ariaLabel: 'トレーニングを始める',
            }}
          />
        ) : (
          <>
            <HeatmapStrip
              columns={heatmapColumns}
              totalInRange={totals.totalSessions}
            />
            <CalendarView sessions={sessions} today={today} />
            <TrendChart points={trendPoints} />
          </>
        )}

        <p className="gq-pscreen__footer">
          ガボール・アイ研究プロトコル準拠 ・ 本アプリは医療機器ではありません
        </p>
      </div>
    </main>
  );
}

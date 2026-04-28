import { useId, useMemo } from 'react';
import type { HeatmapColumn } from '../session/aggregations';
import './HeatmapStrip.css';

export type HeatmapStripProps = {
  /** 7 columns × 7 rows of heatmap cells, oldest week first. */
  columns: HeatmapColumn[];
  /** Total completed sessions in the displayed range (for aria-label). */
  totalInRange?: number;
};

/** Monday-first weekday labels matching the row layout in `buildHeatmap`.
 *  Per components.md §HeatmapStrip we display every other weekday to reduce
 *  visual noise. */
const WEEKDAY_LABELS = ['月', '火', '水', '木', '金', '土', '日'];
/** Index → "should we render the weekday text?" (奇数曜日のみ). */
const VISIBLE_WEEKDAY = [true, false, true, false, true, false, true];

/** Spoken weekday matching `Date#getDay()` (0=Sun … 6=Sat). */
const SPOKEN_WEEKDAY = ['日', '月', '火', '水', '木', '金', '土'];

/**
 * Sprint 7 HeatmapStrip (components.md §HeatmapStrip).
 *
 * - 7 columns × 7 rows = 49 cells.
 * - Cells fade-in left-to-right at 16ms intervals (max 49 * 16 = 784ms).
 *   The `prefers-reduced-motion` block in HeatmapStrip.css disables that.
 * - Every cell carries an aria-label so SR users can read individual days.
 * - The weekday label column uses the same 7-row grid as the body so each
 *   label stays vertically centered with its row (per components.md
 *   "曜日ラベル列は本体グリッドと同じ高さ・同じ行数で構成").
 */
export function HeatmapStrip({ columns, totalInRange = 0 }: HeatmapStripProps) {
  const titleId = useId();

  // Accessible name covering the full range; counts come from aggregations.
  const ariaLabel = useMemo(() => {
    if (totalInRange === 0) {
      return '直近 7 週間のトレーニング記録ヒートマップ。記録なし。';
    }
    return `直近 7 週間のトレーニング記録ヒートマップ。合計 ${totalInRange} セッション。`;
  }, [totalInRange]);

  // Stable cell index for the fade-in cascade (left-major: column then row).
  return (
    <section className="gq-heat" aria-labelledby={titleId}>
      <h2 id={titleId} className="gq-heat__title">
        最近 7 週間
      </h2>
      <div className="gq-heat__wrap">
        <div className="gq-heat__weekdays" aria-hidden="true">
          {WEEKDAY_LABELS.map((w, i) => (
            <span
              key={w}
              className={
                VISIBLE_WEEKDAY[i]
                  ? 'gq-heat__weekday'
                  : 'gq-heat__weekday gq-heat__weekday--hidden'
              }
            >
              {w}
            </span>
          ))}
        </div>
        <div className="gq-heat__grid" role="img" aria-label={ariaLabel}>
          {columns.map((col, wi) =>
            col.map((cell, di) => {
              const cellIndex = wi * 7 + di;
              const labelDate = `${cell.date.getMonth() + 1} 月 ${cell.date.getDate()} 日`;
              const dowName = SPOKEN_WEEKDAY[cell.dow];
              let label: string;
              if (cell.isFuture) {
                label = `${labelDate}（${dowName}）：未来`;
              } else if (cell.count === 0) {
                label = `${labelDate}（${dowName}）：未訓練`;
              } else {
                label = `${labelDate}（${dowName}）：${cell.count} セッション`;
              }
              if (cell.isToday) label += '（今日）';
              const cls = [
                'gq-heat__cell',
                cell.isFuture ? 'gq-heat__cell--future' : `gq-heat__cell--h${cell.step}`,
                cell.isToday ? 'gq-heat__cell--today' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <div
                  key={cell.dateKey}
                  className={cls}
                  style={{ ['--cell-index' as string]: String(cellIndex) }}
                  aria-label={label}
                  aria-current={cell.isToday ? 'date' : undefined}
                />
              );
            }),
          )}
        </div>
      </div>
      <div
        className="gq-heat__legend"
        role="group"
        aria-label="ヒートマップ凡例：少ないから多いまで 5 段階"
      >
        <span className="gq-heat__legend-text">少ない</span>
        <span className="gq-heat__legend-cells" aria-hidden="true">
          <span className="gq-heat__legend-cell gq-heat__cell--h0" />
          <span className="gq-heat__legend-cell gq-heat__cell--h1" />
          <span className="gq-heat__legend-cell gq-heat__cell--h2" />
          <span className="gq-heat__legend-cell gq-heat__cell--h3" />
          <span className="gq-heat__legend-cell gq-heat__cell--h4" />
        </span>
        <span className="gq-heat__legend-text">多い</span>
      </div>
    </section>
  );
}

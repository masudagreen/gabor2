import { useId, useMemo, useState } from 'react';
import type { TrendPoint } from '../session/aggregations';
import './TrendChart.css';

export type TrendChartProps = {
  /** Up to 30 chronological points (oldest first). Empty array → empty
   *  state copy is rendered, no axes. */
  points: TrendPoint[];
};

type Mode = 'difficulty' | 'accuracy';

/* SVG geometry constants. Padded to leave room for Y-axis labels (left)
 * and X-axis labels (bottom). */
const VIEW_W = 380;
const VIEW_H = 200;
const PAD_L = 40;
const PAD_R = 10;
const PAD_T = 20;
const PAD_B = 24;
const CHART_W = VIEW_W - PAD_L - PAD_R;
const CHART_H = VIEW_H - PAD_T - PAD_B;

/** Map a value to a Y coordinate inside the chart. Higher value → smaller y. */
function yFor(value: number, min: number, max: number): number {
  if (max === min) return PAD_T + CHART_H / 2;
  const t = (value - min) / (max - min);
  return PAD_T + (1 - t) * CHART_H;
}

/** Map a 0-based index to an X coordinate. With one point we centre it. */
function xFor(index: number, total: number): number {
  if (total <= 1) return PAD_L + CHART_W / 2;
  return PAD_L + (CHART_W * index) / (total - 1);
}

const DIFFICULTY_TICKS = [5, 4, 3, 2, 1];
const ACCURACY_TICKS = [100, 75, 50, 25, 0];

/** Choose ~5 evenly-spaced X labels from the points list. */
function pickXLabels(points: TrendPoint[]): { idx: number; text: string }[] {
  if (points.length === 0) return [];
  if (points.length === 1) return [{ idx: 0, text: points[0].monthDay }];
  const desired = Math.min(5, points.length);
  const out: { idx: number; text: string }[] = [];
  for (let i = 0; i < desired; i++) {
    const idx = Math.round(((points.length - 1) * i) / (desired - 1));
    out.push({ idx, text: points[idx].monthDay });
  }
  // Dedupe consecutive identical indices (1-2 point edge cases).
  return out.filter((v, i, arr) => i === 0 || v.idx !== arr[i - 1].idx);
}

/**
 * Sprint 7 TrendChart (components.md §TrendChart).
 *
 *  - Inline SVG, no chart library (offline-first, components.md申し送り).
 *  - 2 tabs: difficulty (Y = 1..5) / accuracy (Y = 0..100%).
 *  - Empty state: hide axes; show "データなし" message.
 *  - Single-point: draw the point only, prompt for one more session.
 *
 * Tab keyboard: tablist + tab roles. Activation toggles the chart in place.
 */
export function TrendChart({ points }: TrendChartProps) {
  const [mode, setMode] = useState<Mode>('difficulty');
  const titleId = useId();
  const summaryId = useId();
  const tabDiffId = useId();
  const tabAccId = useId();

  const isEmpty = points.length === 0;
  const isSingle = points.length === 1;

  const ticks = mode === 'difficulty' ? DIFFICULTY_TICKS : ACCURACY_TICKS;
  const minY = mode === 'difficulty' ? 1 : 0;
  const maxY = mode === 'difficulty' ? 5 : 100;

  const linePoints = useMemo(() => {
    if (isEmpty) return '';
    return points
      .map((p, i) => {
        const v = mode === 'difficulty' ? p.level : p.accuracyPct;
        return `${xFor(i, points.length).toFixed(1)},${yFor(v, minY, maxY).toFixed(1)}`;
      })
      .join(' ');
  }, [points, isEmpty, mode, minY, maxY]);

  const summary = useMemo(() => {
    if (isEmpty) return 'データなし。トレーニングを始めるとグラフが表示されます。';
    if (mode === 'difficulty') {
      const levels = points.map((p) => p.level);
      const minL = Math.min(...levels);
      const maxL = Math.max(...levels);
      const last = levels[levels.length - 1];
      return `直近 ${points.length} 件の難易度推移：レベル ${minL} 〜 レベル ${maxL}、現在レベル ${last}。`;
    }
    const accs = points.map((p) => p.accuracyPct);
    const avg = Math.round(accs.reduce((a, b) => a + b, 0) / accs.length);
    const minA = Math.min(...accs);
    const maxA = Math.max(...accs);
    return `直近 ${points.length} 件の正答率推移：${minA} 〜 ${maxA} パーセント、平均 ${avg} パーセント。`;
  }, [points, isEmpty, mode]);

  const xLabels = useMemo(() => (isEmpty ? [] : pickXLabels(points)), [points, isEmpty]);

  const ariaLabel =
    mode === 'difficulty' ? '難易度推移グラフ：直近 30 件' : '正答率推移グラフ：直近 30 件';

  return (
    <section className="gq-trend" aria-labelledby={titleId}>
      <div className="gq-trend__head">
        <h2 id={titleId} className="gq-trend__title">
          推移グラフ
        </h2>
        <div className="gq-trend__tabs" role="tablist" aria-label="グラフの種類">
          <button
            type="button"
            role="tab"
            id={tabDiffId}
            className="gq-trend__tab"
            aria-selected={mode === 'difficulty'}
            tabIndex={mode === 'difficulty' ? 0 : -1}
            onClick={() => setMode('difficulty')}
          >
            難易度
          </button>
          <button
            type="button"
            role="tab"
            id={tabAccId}
            className="gq-trend__tab"
            aria-selected={mode === 'accuracy'}
            tabIndex={mode === 'accuracy' ? 0 : -1}
            onClick={() => setMode('accuracy')}
          >
            正答率
          </button>
        </div>
      </div>

      <div
        className="gq-trend__panel"
        role="tabpanel"
        aria-labelledby={mode === 'difficulty' ? tabDiffId : tabAccId}
      >
        <span id={summaryId} className="sr-only">
          {summary}
        </span>

        {isEmpty ? (
          <div className="gq-trend__empty" role="status">
            データなし。トレーニングを始めるとグラフが表示されます。
          </div>
        ) : (
          <svg
            className="gq-trend__chart"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={ariaLabel}
            aria-describedby={summaryId}
          >
            {/* Horizontal grid lines */}
            <g className="gq-trend__grid">
              {ticks.map((t) => {
                const y = yFor(t, minY, maxY);
                return (
                  <line
                    key={`grid-${t}`}
                    x1={PAD_L}
                    y1={y}
                    x2={VIEW_W - PAD_R}
                    y2={y}
                  />
                );
              })}
            </g>
            {/* Y axis labels */}
            {ticks.map((t) => {
              const y = yFor(t, minY, maxY) + 4;
              const text = mode === 'difficulty' ? `Lv${t}` : `${t}%`;
              return (
                <text
                  key={`y-${t}`}
                  className="gq-trend__axis-label"
                  x={PAD_L - 6}
                  y={y}
                  textAnchor="end"
                >
                  {text}
                </text>
              );
            })}
            {/* X axis labels */}
            {xLabels.map((l) => (
              <text
                key={`x-${l.idx}`}
                className="gq-trend__axis-label"
                x={xFor(l.idx, points.length)}
                y={VIEW_H - 6}
                textAnchor="middle"
              >
                {l.text}
              </text>
            ))}
            {/* Line (skip when only one point) */}
            {!isSingle ? <polyline className="gq-trend__line" points={linePoints} /> : null}
            {/* Points */}
            {points.map((p, i) => {
              const v = mode === 'difficulty' ? p.level : p.accuracyPct;
              return (
                <circle
                  key={`pt-${i}`}
                  className="gq-trend__point"
                  cx={xFor(i, points.length)}
                  cy={yFor(v, minY, maxY)}
                  r={3}
                />
              );
            })}
          </svg>
        )}

        {isSingle ? (
          <p className="gq-trend__hint">
            もう一度トレーニングするとグラフが描かれます。
          </p>
        ) : null}
      </div>
    </section>
  );
}

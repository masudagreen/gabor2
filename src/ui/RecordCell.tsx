/**
 * RecordCell — components.md §RecordCell (Sprint 9).
 *
 * Single best-record cell used inside RecordsTable. One per indicator
 * (score / maxCombo / fastestClear). Renders the "──" placeholder when
 * the value is null, with an aria-label that explicitly says "未達成"
 * — colour alone is insufficient (system.md §accessibility).
 *
 * Not interactive (no tabindex, no onClick) — RecordsScreen reads
 * "purely informational" for SR users.
 */

import { BoltIcon, FlagIcon, SparkleIcon } from './icons';
import './RecordCell.css';

export type RecordCellVariant = 'score' | 'maxCombo' | 'fastestClear';

export type RecordCellProps = {
  variant: RecordCellVariant;
  /** Raw indicator value. For score / maxCombo this is the integer; for
   *  fastestClear this is the integer seconds. null = never recorded. */
  value: number | null;
};

const ICON: Record<RecordCellVariant, JSX.Element> = {
  score: <SparkleIcon />,
  maxCombo: <BoltIcon />,
  fastestClear: <FlagIcon />,
};

const LABEL_LINES: Record<RecordCellVariant, [string, string]> = {
  score: ['最高', 'スコア'],
  maxCombo: ['最長', 'コンボ'],
  fastestClear: ['最短', '全クリア'],
};

function formatMmSs(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m.toString().padStart(2, '0')}:${r.toString().padStart(2, '0')}`;
}

function spokenDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m === 0) return `${r} 秒`;
  if (r === 0) return `${m} 分`;
  return `${m} 分 ${r} 秒`;
}

function buildAriaLabel(variant: RecordCellVariant, value: number | null): string {
  if (value === null) {
    if (variant === 'score') return '最高スコア 未達成';
    if (variant === 'maxCombo') return '最長コンボ 未達成';
    return '最短全クリア 未達成';
  }
  if (variant === 'score') return `最高スコア ${value}`;
  if (variant === 'maxCombo') return `最長コンボ ${value} 連続`;
  return `最短全クリア ${spokenDuration(value)}`;
}

export function RecordCell({ variant, value }: RecordCellProps) {
  const [topLine, bottomLine] = LABEL_LINES[variant];
  const isEmpty = value === null;
  let displayValue: string;
  let unit: string | null = null;
  if (isEmpty) {
    displayValue = '──';
  } else if (variant === 'score') {
    displayValue = String(Math.floor(value));
  } else if (variant === 'maxCombo') {
    displayValue = String(Math.floor(value));
    unit = '連続';
  } else {
    displayValue = formatMmSs(value);
  }

  return (
    <div
      className={`gq-record-cell gq-record-cell--${variant}`}
      role="group"
      aria-label={buildAriaLabel(variant, value)}
    >
      <div className="gq-record-cell__head">
        <span className="gq-record-cell__icon" aria-hidden="true">
          {ICON[variant]}
        </span>
        <span className="gq-record-cell__label">
          {topLine}
          <br />
          {bottomLine}
        </span>
      </div>
      <div className="gq-record-cell__val">
        <span className={`gq-record-cell__num${isEmpty ? ' gq-record-cell__num--empty' : ''}`}>
          {displayValue}
        </span>
        {unit && !isEmpty ? <span className="gq-record-cell__unit">{unit}</span> : null}
      </div>
    </div>
  );
}

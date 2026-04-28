/**
 * RecordsTable — components.md §RecordsTable (Sprint 9).
 *
 * One difficulty card. Header row (Lv N + 難易度ラベル) + 3-column
 * RecordCell grid + footer note (最終更新 YYYY-MM-DD or
 * "まだ挑戦していません" when all 3 indicators are null).
 */

import { RecordCell } from './RecordCell';
import type { DifficultyLevel } from '../session/difficulty';
import type { DifficultyRecords } from '../storage';
import './RecordsTable.css';

export type RecordsTableProps = {
  level: DifficultyLevel;
  records: DifficultyRecords;
};

const LEVEL_LABEL: Record<DifficultyLevel, string> = {
  1: 'やさしい',
  2: 'ふつう',
  3: 'しっかり',
  4: 'むずかしい',
  5: 'エキスパート',
};

/** Pick the most-recent achievedAt across all 3 indicators (ignore
 *  nulls). Returns null when none are set. */
function findLatestAchievedAt(records: DifficultyRecords): string | null {
  const candidates: string[] = [];
  if (records.score.achievedAt) candidates.push(records.score.achievedAt);
  if (records.maxCombo.achievedAt) candidates.push(records.maxCombo.achievedAt);
  if (records.fastestClear.achievedAt) candidates.push(records.fastestClear.achievedAt);
  if (candidates.length === 0) return null;
  // Lexicographic comparison works for ISO8601 strings of the same TZ;
  // mixing TZs is not a concern here (all writes use new Date().toISOString()).
  return candidates.sort()[candidates.length - 1] ?? null;
}

function formatLocalDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function RecordsTable({ level, records }: RecordsTableProps) {
  const allEmpty =
    records.score.value === null &&
    records.maxCombo.value === null &&
    records.fastestClear.seconds === null;
  const latest = findLatestAchievedAt(records);
  const headingId = `gq-records-table-${level}-heading`;

  return (
    <section
      className="gq-records-table"
      role="region"
      aria-labelledby={headingId}
    >
      <div className="gq-records-table__head">
        <span id={headingId} className="gq-records-table__level" role="heading" aria-level={3}>
          Lv {level}
        </span>
        <span className="gq-records-table__label">{LEVEL_LABEL[level]}</span>
      </div>
      <div className="gq-records-table__grid">
        <RecordCell variant="score" value={records.score.value} />
        <RecordCell variant="maxCombo" value={records.maxCombo.value} />
        <RecordCell variant="fastestClear" value={records.fastestClear.seconds} />
      </div>
      <p className="gq-records-table__foot">
        {allEmpty ? 'まだ挑戦していません' : latest ? `最終更新 ${formatLocalDate(latest)}` : ''}
      </p>
    </section>
  );
}

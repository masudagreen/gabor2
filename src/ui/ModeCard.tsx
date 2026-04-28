/**
 * Sprint 12 — ModeCard (components.md §ModeCard).
 *
 * One per mode on the ModesScreen. Layout:
 *   - Header: ModeBadge (md, "A"/"B"/"C") + name (e.g. "ターゲット探し")
 *   - Description (max 2 lines)
 *   - ModePreviewIllustration (mode-specific simple SVG)
 *   - ModeStatusRow: difficulty status + duration label
 *   - ModeBestRow: per-mode best score (em-dash when empty)
 *   - Primary Button "このモードで始める"
 *
 * Sprint 12 §2.3: card itself is NOT clickable (the inner button is).
 * Card-level decoration when current: 2px --accent border + "現在のモード"
 * pill on its own row to avoid the 360px collision (Major-2).
 */

import { Button } from './Button';
import { ModeBadge } from './ModeBadge';
import { ModePreviewIllustration } from './ModePreviewIllustration';
import { modeMeta } from '../modes';
import type { GameMode, StoredDifficulty } from '../storage/schema';
import './ModeCard.css';

export type ModeCardProps = {
  mode: GameMode;
  difficulty: StoredDifficulty;
  /** Best score across this mode's 5 difficulty levels, or null when none
   *  exist yet. */
  bestScore: number | null;
  /** True when bestScore + maxCombo + fastestClear are ALL null for every
   *  level. Used purely for aria-label clarity. */
  allEmpty: boolean;
  isCurrent: boolean;
  onStart: () => void;
};

export function ModeCard({
  mode,
  difficulty,
  bestScore,
  allEmpty,
  isCurrent,
  onStart,
}: ModeCardProps) {
  const meta = modeMeta(mode);
  const headingId = `gq-mode-card-${mode}-heading`;
  const statusText = difficulty.mode === 'auto' ? '自動' : '固定';
  const bestText = bestScore === null ? '──' : String(bestScore);
  const cardCls = ['gq-mode-card'];
  if (isCurrent) cardCls.push('gq-mode-card--current');
  // We compose a single aria-label fragment ("モード A、ターゲット探し")
  // for the parent <section>; the heading itself is a span (since
  // BackHeader's <h1> already exists at the screen level).
  return (
    <section
      className={cardCls.join(' ')}
      role="region"
      aria-labelledby={headingId}
    >
      {isCurrent ? (
        <div className="gq-mode-card__current-row">
          <span
            className="gq-mode-card__current-badge"
            role="status"
            aria-label="現在選択中のモード"
          >
            現在のモード
          </span>
        </div>
      ) : null}
      <div className="gq-mode-card__head">
        <ModeBadge mode={mode} size="md" />
        <span id={headingId} className="gq-mode-card__name" role="heading" aria-level={3}>
          {meta.name}
        </span>
      </div>
      <span className="gq-mode-card__rule" aria-hidden="true" />
      <ModePreviewIllustration mode={mode} />
      <p className="gq-mode-card__desc">{meta.description}</p>
      <div className="gq-mode-card__status-row" aria-label={`難易度ステータス：レベル ${difficulty.level}、${difficulty.mode === 'auto' ? '自動調整中' : '手動固定中'}、セッション時間 ${meta.durationLabel}`}>
        <span className="gq-mode-card__status-lvl">Lv {difficulty.level}</span>
        <span className="gq-mode-card__status-mode">{statusText}</span>
        <span className="gq-mode-card__status-sep" aria-hidden="true">・</span>
        <span className="gq-mode-card__status-dur">{meta.durationLabel}</span>
      </div>
      <p
        className={`gq-mode-card__best${bestScore === null ? ' gq-mode-card__best--empty' : ''}`}
        aria-label={
          bestScore === null
            ? `モード ${mode} のベスト：${allEmpty ? '未記録' : '未記録'}`
            : `モード ${mode} のベスト ${bestScore}`
        }
      >
        ベスト <span className="gq-mode-card__best-val">{bestText}</span>
      </p>
      <Button
        variant="primary"
        size="lg"
        block
        onClick={onStart}
        aria-label={`モード ${mode} ${meta.name} を始める`}
      >
        このモードで始める
      </Button>
    </section>
  );
}

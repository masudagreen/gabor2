/**
 * NewRecordBadge — components.md §NewRecordBadge (Sprint 9).
 *
 * Generalised version of Sprint 4's BestScoreCelebrationBadge. Inline
 * pill that lives at the top-right of ScoreHero on best-update runs (1
 * indicator) or in an independent `.new-record-row` below ScoreHero (2+
 * indicators).
 *
 * Rationale (per sprint-9/screens.md §5.4): the v1 design "carousel of
 * pills inside ScoreHero" overlapped the score number on 375px-wide
 * viewports. v2 keeps the single-pill overlay (Sprint 4 default) but
 * promotes 2+ pills to an independent row that physically can't collide
 * with the score.
 */

import './NewRecordBadge.css';
import { BoltIcon, FlagIcon, SparkleIcon } from './icons';

export type NewRecordBadgeVariant =
  | 'score'
  | 'score-first'
  | 'combo'
  | 'combo-first'
  | 'fastestClear'
  | 'fastestClear-first';

export type NewRecordBadgeProps = {
  variant: NewRecordBadgeVariant;
  /** When true, animations are suppressed (used by reduced-motion users
   *  AND by the parent NewRecordBadgeRow when stacking 2-3 badges so the
   *  CSS animation-delay can drive the cascade instead). Optional. */
  staticPresentation?: boolean;
};

const LABEL: Record<NewRecordBadgeVariant, string> = {
  score: '最高スコア 更新！',
  'score-first': '初ベスト！',
  combo: '最長コンボ 更新！',
  'combo-first': '初コンボ記録！',
  fastestClear: '最短全クリア 更新！',
  'fastestClear-first': '初の全クリア！',
};

const ICON_KIND: Record<NewRecordBadgeVariant, 'sparkle' | 'bolt' | 'flag'> = {
  score: 'sparkle',
  'score-first': 'sparkle',
  combo: 'bolt',
  'combo-first': 'bolt',
  fastestClear: 'flag',
  'fastestClear-first': 'flag',
};

function renderIcon(kind: 'sparkle' | 'bolt' | 'flag') {
  if (kind === 'sparkle') return <SparkleIcon className="gq-nr-badge__icon" />;
  if (kind === 'bolt') return <BoltIcon className="gq-nr-badge__icon" />;
  return <FlagIcon className="gq-nr-badge__icon" />;
}

/**
 * Single new-record pill. The aria-label / aria-live behaviour is
 * intentionally NOT applied here — the parent (single overlay or
 * `.new-record-row` group) sets `role="status"` and the aggregate
 * aria-label per components.md §NewRecordBadge so the SR doesn't
 * announce N separate live regions.
 *
 * For solo (1-badge) usage the parent slot in ScoreHero applies the
 * status role; the badge itself stays decorative.
 */
export function NewRecordBadge({ variant, staticPresentation }: NewRecordBadgeProps) {
  return (
    <span
      className={`gq-nr-badge gq-nr-badge--${variant}${staticPresentation ? ' gq-nr-badge--static' : ''}`}
      aria-hidden="true"
    >
      {renderIcon(ICON_KIND[variant])}
      <span className="gq-nr-badge__label">{LABEL[variant]}</span>
    </span>
  );
}

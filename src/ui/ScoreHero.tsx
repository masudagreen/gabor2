import type { ReactNode } from 'react';
import './ScoreHero.css';

export type ScoreHeroProps = {
  /**
   * Numeric score, or null when score couldn't be computed (e.g. data
   * corruption). Rendered as "—" in the null case per screens.md §10.
   */
  score: number | null;
  /** Optional best-update badge node. Rendered absolute top-right. */
  badge?: ReactNode;
};

/**
 * Sprint 4 — components.md §ScoreHero.
 *
 * Centerpiece of the Completed screen: the headline score in --accent.
 * The optional badge slot is for BestScoreCelebrationBadge.
 */
export function ScoreHero({ score, badge }: ScoreHeroProps) {
  const display = score === null ? '—' : score.toString();
  const ariaLabel = score === null ? 'スコア 集計なし' : `スコア ${score}`;
  return (
    <section
      className="gq-score-hero"
      role="group"
      aria-label={ariaLabel}
    >
      <span className="gq-score-hero__label">スコア</span>
      <span className="gq-score-hero__num" aria-hidden="true">
        {display}
      </span>
      {badge ? <div className="gq-score-hero__badge-slot">{badge}</div> : null}
    </section>
  );
}

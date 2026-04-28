/**
 * Sprint 10 — AchievementHeader.
 *
 * docs/design/components.md §AchievementHeader / docs/design/sprints/sprint-10/screens.md §8.4.
 * Top of BadgesScreen: large "N / M 個取得" counter + a thin progress bar
 * with a percentage label on the right. Three logical variants:
 *
 *  - active   (1 ≤ N < M):  "N" in --accent, fill in --accent.
 *  - empty    (N === 0):    "0" in --fg-secondary, fill 0%.
 *  - complete (N === M):    "N" + "/ M" both in --accent, fill 100%.
 *
 * No animation — values are static once the screen mounts.
 */

import { useMemo } from 'react';
import { ProgressBar } from './ProgressBar';
import './AchievementHeader.css';

export type AchievementHeaderProps = {
  unlockedCount: number;
  totalCount: number;
  /** Optional id used by the parent for aria-labelledby. Defaults to
   *  'gq-ah-heading'. */
  headingId?: string;
};

export function AchievementHeader({
  unlockedCount,
  totalCount,
  headingId = 'gq-ah-heading',
}: AchievementHeaderProps) {
  const variant: 'active' | 'empty' | 'complete' = useMemo(() => {
    if (unlockedCount <= 0) return 'empty';
    if (unlockedCount >= totalCount && totalCount > 0) return 'complete';
    return 'active';
  }, [unlockedCount, totalCount]);

  const pct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const ariaLabel =
    variant === 'complete'
      ? `${totalCount} 個中 ${unlockedCount} 個取得、進捗 100 パーセント、すべて取得済み`
      : `${totalCount} 個中 ${unlockedCount} 個取得、進捗 ${pct} パーセント`;

  return (
    <section
      className={`gq-ah gq-ah--${variant}`}
      role="region"
      aria-labelledby={headingId}
      aria-label={ariaLabel}
    >
      <h2 id={headingId} className="gq-ah__heading">
        取得済み
      </h2>
      <div className="gq-ah__counter" aria-hidden="true">
        <span className="gq-ah__counter-num">{unlockedCount}</span>
        <span className="gq-ah__counter-denom"> / {totalCount}</span>
      </div>
      <div className="gq-ah__bar-row" aria-hidden="true">
        <div className="gq-ah__bar">
          <ProgressBar
            value={unlockedCount}
            max={Math.max(1, totalCount)}
            ariaLabel="バッジ取得進捗"
          />
        </div>
        <span className="gq-ah__pct">{pct}%</span>
      </div>
    </section>
  );
}

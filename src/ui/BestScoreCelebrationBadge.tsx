/**
 * Sprint 4 → Sprint 9 alias.
 *
 * BestScoreCelebrationBadge has been generalised into NewRecordBadge
 * (components.md §NewRecordBadge §旧名との関係). This file remains as
 * a thin shim so any Sprint-4-vintage code continues to compile and
 * behave identically: `BestScoreCelebrationBadge(variant="bestUpdated")`
 * == `NewRecordBadge(variant="score")`, `firstBest` == `score-first`.
 */

import { NewRecordBadge } from './NewRecordBadge';

export type BestScoreCelebrationBadgeProps = {
  variant: 'bestUpdated' | 'firstBest';
};

export function BestScoreCelebrationBadge({ variant }: BestScoreCelebrationBadgeProps) {
  const next = variant === 'firstBest' ? 'score-first' : 'score';
  return <NewRecordBadge variant={next} />;
}

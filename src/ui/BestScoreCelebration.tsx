/**
 * Sprint 4 → Sprint 9 alias.
 *
 * BestScoreCelebration has been generalised into NewRecordCelebration
 * (components.md §NewRecordCelebration §旧名との関係). This file remains
 * as a thin shim so any Sprint-4-vintage code continues to compile and
 * behave identically.
 */

import { NewRecordCelebration } from './NewRecordCelebration';

export type BestScoreCelebrationProps = {
  variant: 'bestUpdated' | 'firstBest';
  newScore: number;
  previousBest: number | null;
  onDone?: () => void;
};

export function BestScoreCelebration({
  variant,
  newScore,
  previousBest,
  onDone,
}: BestScoreCelebrationProps) {
  return (
    <NewRecordCelebration
      variant={variant === 'firstBest' ? 'score-first' : 'score'}
      newValue={newScore}
      previousValue={previousBest}
      onDone={onDone}
    />
  );
}

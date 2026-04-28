import { Button } from './Button';
import { DifficultySelector } from './DifficultySelector';
import type { DifficultyLevel, DifficultyMode } from '../session/difficulty';
import './StartCard.css';

export type StartCardProps = {
  /** Current difficulty selection (Sprint 2). */
  mode: DifficultyMode;
  level: DifficultyLevel;
  onChangeDifficulty: (next: { mode: DifficultyMode; level: DifficultyLevel }) => void;
  onStart: () => void;
  /** Sprint 2: lets the user re-open the DistanceCard from Entry. */
  onShowDistance: () => void;
};

/**
 * Sprint 2 entry card: adds the DifficultySelector and a clickable distance
 * link. Sprint 5 will replace this with the proper Home screen.
 */
export function StartCard({ mode, level, onChangeDifficulty, onStart, onShowDistance }: StartCardProps) {
  return (
    <section className="gq-start">
      <div className="gq-start__card">
        <h1 className="gq-start__title">GaborQuest</h1>
        <p className="gq-start__lead">
          ターゲットと同じガボール図形をタップして、3 分間で全て見つけよう。
        </p>

        <DifficultySelector mode={mode} level={level} onChange={onChangeDifficulty} />

        <Button variant="primary" size="lg" block onClick={onStart}>
          トレーニングを始める
        </Button>

        <p className="gq-start__caption">
          画面から目を 30〜40cm 離してください
          <button
            type="button"
            className="gq-start__caption-link"
            aria-haspopup="dialog"
            onClick={onShowDistance}
          >
            確認する
          </button>
        </p>
      </div>
    </section>
  );
}

import { DifficultyTrack } from './DifficultyTrack';
import type { DifficultyLevel } from '../session/difficulty';
import './NextDifficultyHint.css';

export type NextDifficultyHintDirection = 'up' | 'down' | 'keep';

export type NextDifficultyHintProps = {
  direction: NextDifficultyHintDirection;
  fromLevel: DifficultyLevel;
  toLevel: DifficultyLevel;
  /** Used to flesh out the sub message ("正答率 80% 達成"). null = no taps. */
  accuracy: number | null;
};

const TONE_BY_DIRECTION: Record<NextDifficultyHintDirection, 'success' | 'warning' | 'info'> = {
  up: 'success',
  down: 'warning',
  keep: 'info',
};

const ARROW_PATH: Record<NextDifficultyHintDirection, JSX.Element> = {
  up: <polyline points="6 14 12 8 18 14" />,
  down: <polyline points="6 10 12 16 18 10" />,
  keep: <line x1="6" y1="12" x2="18" y2="12" />,
};

function buildCopy(
  direction: NextDifficultyHintDirection,
  fromLevel: DifficultyLevel,
  toLevel: DifficultyLevel,
  accuracy: number | null,
): { title: string; sub: string; ariaLabel: string } {
  const accPct = accuracy === null ? null : Math.round(accuracy * 100);
  if (direction === 'up') {
    return {
      title: `次は Lv ${toLevel} へ`,
      sub: accPct !== null ? `正答率 ${accPct}% 達成` : 'おみごと',
      ariaLabel: `次のセッションは難易度が上がります。レベル ${fromLevel} からレベル ${toLevel} へ。${
        accPct !== null ? `正答率 ${accPct} パーセント。` : ''
      }`,
    };
  }
  if (direction === 'down') {
    return {
      title: `次は Lv ${toLevel} でじっくり`,
      sub: accPct !== null ? `正答率 ${accPct}%、あせらず` : 'あせらず、ゆっくり',
      ariaLabel: `次のセッションは難易度がやさしくなります。レベル ${fromLevel} からレベル ${toLevel} へ。${
        accPct !== null ? `正答率 ${accPct} パーセント。` : ''
      }`,
    };
  }
  // keep
  if (toLevel === 5) {
    return {
      title: '最高難度キープ中',
      sub: 'すばらしいペースです',
      ariaLabel: '次のセッションも難易度はレベル 5 のまま維持します。',
    };
  }
  if (toLevel === 1) {
    return {
      title: 'Lv 1 のまま、じっくり',
      sub: '続けることに価値があります',
      ariaLabel: '次のセッションも難易度はレベル 1 のまま維持します。',
    };
  }
  return {
    title: `Lv ${toLevel} のまま続けましょう`,
    sub: '続けることに価値があります',
    ariaLabel: `次のセッションも難易度はレベル ${toLevel} のまま維持します。`,
  };
}

/**
 * Sprint 4 — components.md §NextDifficultyHint. Inline replacement for
 * the Sprint 2 DifficultyChangeToast on the Completed screen. Same
 * semantics (up/down/keep), same color rules, but persistent rather
 * than transient.
 */
export function NextDifficultyHint({
  direction,
  fromLevel,
  toLevel,
  accuracy,
}: NextDifficultyHintProps) {
  const tone = TONE_BY_DIRECTION[direction];
  const copy = buildCopy(direction, fromLevel, toLevel, accuracy);
  return (
    <section
      className={`gq-hint gq-hint--${direction}`}
      role="status"
      aria-live="polite"
      aria-label={copy.ariaLabel}
    >
      <span className="gq-hint__leading" aria-hidden="true">
        <DifficultyTrack level={toLevel} size="compact" tone={tone} />
        <span className="gq-hint__arrow">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {ARROW_PATH[direction]}
          </svg>
        </span>
      </span>
      <span className="gq-hint__body">
        <span className="gq-hint__title">{copy.title}</span>
        <span className="gq-hint__sub">{copy.sub}</span>
      </span>
      <span className="gq-hint__delta">Lv {fromLevel} → Lv {toLevel}</span>
    </section>
  );
}

import { useId, useMemo } from 'react';
import { SproutIcon } from './icons';
import './StreakRestartCard.css';

export type StreakRestartCardProps = {
  /** Past longest streak (`state.streak.longest` BEFORE the reset). Used to
   *  unlock the "B" wording variant which references the user's record. */
  longest: number;
  /** Pattern selector. Generators usually pass 'auto', which picks one of
   *  three patterns deterministically based on `longest` so the same user
   *  doesn't see identical wording on consecutive restarts. Pinning a
   *  letter is supported for testing / mockup parity. */
  pattern?: 'auto' | 'A' | 'B' | 'C';
};

type ResolvedPattern = 'A' | 'B' | 'C';

function pickPattern(longest: number, choice: StreakRestartCardProps['pattern']): ResolvedPattern {
  if (choice === 'A' || choice === 'B' || choice === 'C') return choice;
  // Auto: rotate through A/B/C based on `longest` so consecutive restarts
  // (which all see the same `longest`) at least don't repeat the FIRST
  // word verbatim. Pattern B requires longest >= 1 to make sense; fall
  // back to A when there's no record to reference.
  if (longest <= 0) return 'A';
  const buckets: ResolvedPattern[] = ['A', 'B', 'C'];
  return buckets[longest % 3] as ResolvedPattern;
}

/**
 * Sprint 8 — components.md §StreakRestartCard.
 *
 * Shown on the Completed screen the first time the user trains AFTER a
 * broken streak (i.e. `computeNextStreak` returned branch === 'restart').
 * The wording is deliberately positive — it never references the broken
 * streak with negative verbs ("途切れました" / "残念" / "ゼロから").
 *
 * Visual contract:
 *   - --info-soft background + 4px left bar in --info (matches DisclaimerCard
 *     and Banner so the user reads it as a "neutral notice", not a warning).
 *   - --radius-md, --space-4 padding.
 *   - 20px SproutIcon in --info as the leading glyph.
 *   - role="note" so SR treats it as a side commentary, not an alert.
 */
export function StreakRestartCard({ longest, pattern = 'auto' }: StreakRestartCardProps) {
  const titleId = useId();
  const bodyId = useId();
  const resolved = useMemo(() => pickPattern(longest, pattern), [longest, pattern]);

  let title: string;
  let body: string;
  switch (resolved) {
    case 'B':
      title = 'おかえりなさい';
      body = `これまでの最長は ${longest} 日でした。その記録は消えていません。今日から、新しい連続記録を積み上げていきましょう。`;
      break;
    case 'C':
      title = 'また、はじめよう';
      body = '1 日のお休みもトレーニングの一部です。次の 7 日を目指してみませんか？';
      break;
    case 'A':
    default:
      title = '今日からまた、再スタート';
      body = '久しぶりのトレーニング、お疲れさまでした。次回の完了で 2 日連続になります。';
      break;
  }

  return (
    <section
      className="gq-restart"
      role="note"
      aria-labelledby={titleId}
      aria-describedby={bodyId}
    >
      <div className="gq-restart__head">
        <span className="gq-restart__icon" aria-hidden="true">
          <SproutIcon />
        </span>
        <h2 id={titleId} className="gq-restart__title">
          {title}
        </h2>
      </div>
      <p id={bodyId} className="gq-restart__body">
        {body}
      </p>
    </section>
  );
}

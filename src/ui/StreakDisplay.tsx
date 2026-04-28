import { FlameIcon, SparkleIcon } from './icons';
import './StreakDisplay.css';

export type StreakDisplayProps = {
  /** Current streak in days. 0 selects the "zero" variant automatically. */
  current: number;
  /**
   * Sprint 8: explicit variant override. When omitted, the variant is
   * derived from `current` alone (zero / active). Pass 'milestone' on
   * the day a milestone (7 / 14 / 30 / 50 / 100 / 365) was hit so the
   * subtitle becomes "N 日達成！" and the right-side bagde pill renders.
   *
   * App.tsx wires this through `selectStreakVariant(state, now)` from
   * src/session/streak.ts so the persisted streak slice is the single
   * source of truth.
   */
  variant?: 'auto' | 'zero' | 'active' | 'milestone';
  /** Sprint 8: subtitle override for the zero variant. Defaults to
   *  "今日からはじめよう" (initial), but turns into "今日からまた、はじめよう"
   *  once the user has trained at least once but the streak has lapsed. */
  zeroSubText?: string;
};

/**
 * Sprint 5 / Sprint 8: home-screen streak indicator.
 *
 *  Variants (one of, mutually exclusive):
 *   - active     (current >= 1): big number + "連続トレーニング中"
 *   - zero       (current === 0): same shape, desaturated icon and number,
 *                                 subtitle from `zeroSubText`
 *   - milestone  (Sprint 8 only): same as active + a small "N 日達成"
 *                                 pill in --accent on --accent-soft. The
 *                                 subtitle reads "N 日達成！" instead of
 *                                 "連続トレーニング中".
 *
 * Display is read-only and not focusable per screens.md §5.1.
 */
export function StreakDisplay({
  current,
  variant = 'auto',
  zeroSubText = '今日からはじめよう',
}: StreakDisplayProps) {
  const resolved =
    variant !== 'auto'
      ? variant
      : current === 0
        ? 'zero'
        : 'active';

  const isZero = resolved === 'zero';
  const isMilestone = resolved === 'milestone';

  const cls = ['gq-streak'];
  if (isZero) cls.push('gq-streak--zero');
  else if (isMilestone) cls.push('gq-streak--milestone');
  else cls.push('gq-streak--active');

  const ariaLabel = isZero
    ? '連続トレーニング 0 日。今日からはじめましょう'
    : isMilestone
      ? `連続トレーニング ${current} 日、${current} 日達成`
      : `連続トレーニング ${current} 日`;

  let subtitle: string;
  if (isZero) subtitle = zeroSubText;
  else if (isMilestone) subtitle = `${current} 日達成！`;
  else subtitle = '連続トレーニング中';

  return (
    <section className={cls.join(' ')} role="group" aria-label={ariaLabel}>
      <span className="gq-streak__icon" aria-hidden="true">
        <FlameIcon />
      </span>
      <div className="gq-streak__body">
        <div className="gq-streak__num-row">
          <span className="gq-streak__num">{current}</span>
          <span className="gq-streak__unit">日</span>
        </div>
        <span className="gq-streak__sub">{subtitle}</span>
      </div>
      {isMilestone ? (
        <span className="gq-streak__badge" aria-hidden="true">
          <SparkleIcon />
          {current}日達成
        </span>
      ) : null}
    </section>
  );
}

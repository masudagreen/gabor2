import { FlameIcon } from './icons';
import './StreakRow.css';

export type StreakRowProps = {
  /** Variant — branches the wording. screens.md sprint-8 §8.2.
   *
   *   - 'incremented': normal +1 day. Shows "ストリーク N 日".
   *   - 'firstDay':    very first session (current === 1, last was null).
   *                    Shows "ストリーク 1 日 — はじまりの 1 日です".
   */
  variant: 'incremented' | 'firstDay';
  /** Current streak value to display (already incremented). For 'firstDay'
   *  this is always 1, but accepting it as a prop keeps the component pure. */
  current: number;
};

/**
 * Sprint 8 — components.md §StreakRow.
 *
 * Inline, low-weight feedback row shown on the Completed screen when a
 * session bumped the streak (or kicked it off). Sits between the
 * ComparisonRow and NextDifficultyHint, occupying the same 48px-tall
 * space as a small statistic card. Not focusable — it's a status row,
 * not a control.
 *
 * Visual contract:
 *   - --bg-surface-2 background, --radius-md
 *   - --space-3 / --space-4 padding
 *   - leading 20px FlameIcon in --accent (no soft circular background;
 *     this is meant to be quieter than the Home StreakDisplay)
 *   - text in --text-label (14/500), with the number in mono-tabular 700
 *
 * The component is rendered with `role="status"` + `aria-live="polite"`
 * so SR users hear the streak update once the screen mounts. We do NOT
 * stamp it with an `id` or focus it; the Completed screen's <h1> already
 * owns initial focus.
 */
export function StreakRow({ variant, current }: StreakRowProps) {
  const ariaLabel =
    variant === 'firstDay'
      ? 'ストリーク 1 日。はじまりの 1 日です。'
      : `ストリーク ${current} 日になりました`;

  return (
    <section
      className="gq-streak-row"
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
    >
      <span className="gq-streak-row__icon" aria-hidden="true">
        <FlameIcon />
      </span>
      {variant === 'firstDay' ? (
        <span className="gq-streak-row__text">
          ストリーク <span className="gq-streak-row__num">1 日</span>
          <span className="gq-streak-row__suffix"> — はじまりの 1 日です</span>
        </span>
      ) : (
        <span className="gq-streak-row__text">
          ストリーク <span className="gq-streak-row__num">{current} 日</span>
        </span>
      )}
    </section>
  );
}

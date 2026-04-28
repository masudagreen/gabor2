import './StepIndicator.css';

export type StepIndicatorProps = {
  /** Total number of steps (Sprint 6: 4). */
  total: number;
  /** 1-indexed current step. */
  current: number;
  /** Optional aria-label override (defaults to a Japanese label). */
  ariaLabel?: string;
};

/**
 * Multi-step progress indicator (components.md §StepIndicator).
 *
 * - Past steps: 8px dot, --accent-soft.
 * - Current step: 24px pill (--radius-pill), --accent. aria-current="step".
 * - Future steps: 8px dot, --border-subtle.
 *
 * The dots carry semantic meaning, so they are NOT aria-hidden. A textual
 * "ステップ N／M" line is rendered separately by OnboardingSlide so the
 * triple expression (color + shape + number) is preserved per
 * screens.md §6.2.
 *
 * Animation: the current pill widens via CSS transition (`--motion-base`).
 * `prefers-reduced-motion: reduce` zeroes transitions globally (see
 * styles/global.css), so we don't branch in JS.
 */
export function StepIndicator({ total, current, ariaLabel = 'ステップの進捗' }: StepIndicatorProps) {
  const safeTotal = Math.max(1, Math.floor(total));
  const safeCurrent = Math.min(Math.max(1, Math.floor(current)), safeTotal);
  const items = [];
  for (let i = 1; i <= safeTotal; i++) {
    const cls =
      i < safeCurrent
        ? 'gq-step-indicator__dot gq-step-indicator__dot--past'
        : i === safeCurrent
          ? 'gq-step-indicator__dot gq-step-indicator__dot--current'
          : 'gq-step-indicator__dot';
    items.push(
      <li
        key={i}
        className={cls}
        aria-current={i === safeCurrent ? 'step' : undefined}
      />,
    );
  }
  return (
    <ol className="gq-step-indicator" aria-label={ariaLabel}>
      {items}
    </ol>
  );
}

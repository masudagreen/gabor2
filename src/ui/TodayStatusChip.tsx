import { CheckIcon, CircleIcon } from './icons';
import './TodayStatusChip.css';

export type TodayStatusChipProps = {
  /** completed = today has at least one completed session; pending = not yet. */
  variant: 'completed' | 'pending';
  /**
   * When true, run the one-shot fade+scale entrance animation (used when the
   * user has just come back from Completed → Home). Ignored under
   * `prefers-reduced-motion: reduce`. The CSS handles that branching.
   */
  animateIn?: boolean;
};

/**
 * Minimal "today's training: done / not yet" badge. Sprint 5 components.md
 * §TodayStatusChip:
 *   - color (success / neutral) + icon shape (check / hollow circle) +
 *     copy text — meaning is conveyed three ways so users don't depend
 *     on color alone.
 *   - role="status" + aria-live="polite" so SR users hear it on
 *     Home-after-Completed transition. Inputs are read-only — never wire
 *     onClick onto this.
 */
export function TodayStatusChip({ variant, animateIn = false }: TodayStatusChipProps) {
  const cls = [
    'gq-today-chip',
    `gq-today-chip--${variant}`,
    animateIn ? 'gq-today-chip--animate-in' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const label =
    variant === 'completed'
      ? '今日のトレーニング状況：完了'
      : '今日のトレーニング状況：未完了';
  const text = variant === 'completed' ? '今日完了' : '今日まだです';
  return (
    <span className={cls} role="status" aria-live="polite" aria-label={label}>
      <span className="gq-today-chip__icon" aria-hidden="true">
        {variant === 'completed' ? <CheckIcon /> : <CircleIcon />}
      </span>
      <span className="gq-today-chip__text">{text}</span>
    </span>
  );
}

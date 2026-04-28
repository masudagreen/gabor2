/**
 * Sprint 12 — ModeBadge.
 *
 * Tiny circular badge that displays a single mode letter ("A" / "B" /
 * "C"). Used in:
 *   - SessionHeader (to the right of DifficultyBadge)
 *   - DifficultyMiniRow (left edge)
 *   - HomeMicroStat best-score (visually paired with the value)
 *
 * Per components.md §ModeBadge / system.md §0 (mode neutrality):
 *   - The same `--accent-soft` background + `--accent` text is used for
 *     all 3 modes. We do NOT tint A green / B blue / C red.
 *   - Letters are rendered in `--font-mono` so "A" / "B" / "C" are
 *     visually anchored as a label (not prose).
 *   - Decorative by default — the host control supplies the SR label.
 */

import type { GameMode } from '../storage/schema';
import './ModeBadge.css';

export type ModeBadgeSize = 'sm' | 'md';

export type ModeBadgeProps = {
  mode: GameMode;
  /** Visual size. 'sm' = 24px (SessionHeader / DifficultyMiniRow), 'md'
   *  = 32px (ModeCard internal + records tab fallback). Defaults 'sm'. */
  size?: ModeBadgeSize;
  /** Optional aria-label override. Default: aria-hidden + delegated label. */
  ariaLabel?: string;
  /** Optional className for layout integrations (e.g. spacers). */
  className?: string;
};

export function ModeBadge({ mode, size = 'sm', ariaLabel, className }: ModeBadgeProps) {
  const cls = ['gq-mode-badge', `gq-mode-badge--${size}`];
  if (className) cls.push(className);
  return (
    <span
      className={cls.join(' ')}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      data-mode={mode}
    >
      {mode}
    </span>
  );
}

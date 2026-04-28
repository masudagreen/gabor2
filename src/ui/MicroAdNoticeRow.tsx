import type { ReactNode } from 'react';
import { AlertTriangleIcon } from './icons';
import './MicroAdNoticeRow.css';

/**
 * Sprint 16 — MicroAdNoticeRow.
 *
 * Small text block for AdScreen's `topNotice` region. Two-row layout:
 * a heading (`--text-heading`, `--fg-primary`) and an optional sub
 * line (`--text-caption`, `--fg-secondary`). Centred, capped at
 * `min(540px, calc(100% - 32px))` wide (sprint-16 screens.md §8.1).
 *
 * Variants:
 *   - 'default'  : pre-roll / loading / loading-slow / completed
 *   - 'alert'    : load-failed / load-timeout — adds an
 *                  `icon-alert-triangle` (left, 20px, `--warning`).
 *
 * Accessibility:
 *   - The component does not own a heading element. Callers wrap the
 *     primary text node with `<h1 tabIndex={-1}>` (programmatic focus
 *     after state transitions, sprint-16 §5.2 / §5.6 / §5.7) or use a
 *     plain text node when no heading change is required.
 *   - Color is never the sole signal: 'alert' adds an icon shape and
 *     the primary text already carries the message verbatim.
 */

export type MicroAdNoticeVariant = 'default' | 'alert';

export type MicroAdNoticeRowProps = {
  /** The primary message line. Caller may pass an `<h1>` to take
   *  programmatic focus, or a plain string. */
  primary: ReactNode;
  /** Optional secondary line (e.g. "ホームに戻ります"). */
  secondary?: ReactNode;
  variant?: MicroAdNoticeVariant;
};

export function MicroAdNoticeRow({
  primary,
  secondary,
  variant = 'default',
}: MicroAdNoticeRowProps) {
  const cls = `gq-mad-notice gq-mad-notice--${variant}`;
  return (
    <div className={cls}>
      {variant === 'alert' && (
        <span className="gq-mad-notice__icon" aria-hidden="true">
          <AlertTriangleIcon width={20} height={20} />
        </span>
      )}
      <div className="gq-mad-notice__text">
        <div className="gq-mad-notice__primary">{primary}</div>
        {secondary !== undefined && secondary !== null && (
          <div className="gq-mad-notice__secondary">{secondary}</div>
        )}
      </div>
    </div>
  );
}

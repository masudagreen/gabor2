import type { ReactNode } from 'react';
import './HomeMicroStat.css';

export type HomeMicroStatProps = {
  /** Visual short label (e.g. "ベスト" / "累計") — must NOT be omitted at
   *  smaller widths; pick a 2-character label so 360px stays roomy. */
  shortLabel: string;
  /** Decorative icon (14px). Generator passes an inline SVG element. */
  icon: ReactNode;
  /** Numeric value as a string. null → renders an em-dash placeholder. */
  value: string | null;
  /** Optional unit (e.g. "回"). Hidden when value is null. */
  unit?: string;
  /** Full-form aria-label for screen readers (e.g. "ベストスコア 248"). */
  ariaLabel: string;
  /** Sprint 7: when provided, the stat becomes a button that activates
   *  this handler. Sprint 5 default (read-only div) is preserved when
   *  `onActivate` is omitted. */
  onActivate?: () => void;
};

/**
 * Sprint 5: small two-row stat tile for the Home screen (sm variant of
 * StatTile).
 *
 * Layout (components.md §HomeMicroStat post-M4 fix):
 *   row 1: 14px icon + short label    (--text-caption / --fg-secondary)
 *   row 2: 22px mono number + unit    (--font-mono, tabular-nums)
 *
 * The two-row layout was chosen over a single-line "label: value" because
 * 360px-wide screens were truncating the label at evaluation time.
 *
 * The component is intentionally NOT clickable in Sprint 5 (Sprint 7 / 9
 * will activate them). We render a div, not a button, so SR users don't
 * hear "button, disabled" — read-only stats should sound like read-only
 * stats.
 */
export function HomeMicroStat({
  shortLabel,
  icon,
  value,
  unit,
  ariaLabel,
  onActivate,
}: HomeMicroStatProps) {
  const isEmpty = value === null;
  const inner = (
    <>
      <span className="gq-micro__head">
        <span className="gq-micro__icon" aria-hidden="true">
          {icon}
        </span>
        <span className="gq-micro__head-text">{shortLabel}</span>
      </span>
      <span className="gq-micro__val">
        <span className={`gq-micro__num${isEmpty ? ' gq-micro__num--empty' : ''}`}>
          {isEmpty ? '—' : value}
        </span>
        {!isEmpty && unit ? <span className="gq-micro__unit">{unit}</span> : null}
      </span>
    </>
  );

  if (onActivate) {
    return (
      <button
        type="button"
        className="gq-micro gq-micro--button"
        aria-label={ariaLabel}
        onClick={onActivate}
      >
        {inner}
      </button>
    );
  }
  return (
    <div className="gq-micro" role="group" aria-label={ariaLabel}>
      {inner}
    </div>
  );
}

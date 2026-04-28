import type { ReactNode } from 'react';
import './StatTile.css';

export type StatTileProps = {
  /** Compact label (e.g. "所要時間"). */
  label: string;
  /** Inline icon node (sized 16px). aria-hidden inside this component. */
  icon: ReactNode;
  /**
   * Display value. Use a string so callers control formatting (mm:ss,
   * percentages, "—" for N/A). null is rendered as "—" with a muted tone.
   */
  value: string | null;
  /** Optional unit suffix (e.g. "個", "%", "回"). */
  unit?: string;
  /**
   * Self-contained natural-language label for screen readers.
   * Example: "所要時間 2 分 54 秒". Falls back to "{label} {value}{unit}".
   */
  ariaLabel?: string;
};

/**
 * Sprint 4 — components.md §StatTile. Equal-density tile used in the
 * Completed screen's 2×2 stats grid. Aniamtion-free; the value snaps in
 * with the rest of the screen.
 */
export function StatTile({ label, icon, value, unit, ariaLabel }: StatTileProps) {
  const isNa = value === null || value === undefined;
  const display = isNa ? '—' : value;
  const fallbackAria = `${label} ${isNa ? 'なし' : `${value}${unit ?? ''}`}`;
  return (
    <div className="gq-tile" role="group" aria-label={ariaLabel ?? fallbackAria}>
      <div className="gq-tile__head">
        <span className="gq-tile__icon" aria-hidden="true">
          {icon}
        </span>
        <span className="gq-tile__label">{label}</span>
      </div>
      <div className="gq-tile__val">
        <span className={`gq-tile__num${isNa ? ' gq-tile__num--na' : ''}`}>{display}</span>
        {!isNa && unit ? <span className="gq-tile__unit">{unit}</span> : null}
      </div>
    </div>
  );
}

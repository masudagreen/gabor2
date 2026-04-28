import type { ReactNode } from 'react';
import './StatBigTile.css';

export type StatBigTileProps = {
  /** Decorative inline SVG (sized 18-20px). The component wraps it in a
   *  32px circular --accent-soft halo. */
  icon: ReactNode;
  /** Visible secondary label (e.g. "累計セッション"). */
  label: string;
  /** Numeric value. null → renders an em-dash placeholder ("—") and the
   *  unit / icon halo dim to --fg-secondary tones. */
  value: string | null;
  /** Optional unit suffix (e.g. "回", "分", "%"). Hidden when value is null
   *  per components.md §StatBigTile. */
  unit?: string;
  /** Full-form aria-label e.g. "累計セッション数 12 回". MUST encode the
   *  unit because the visual unit chip is decorative. */
  ariaLabel: string;
  /**
   * `empty` styling: 0/—値を「データなし」として淡色化したいときに使う。
   * Sprint 7 では `value === '0'` または `value === null` のとき呼び出し側で
   * true にする。
   */
  empty?: boolean;
};

/**
 * Sprint 7 StatBigTile (lg). Variant of Sprint 4's StatTile sized for the
 * progress dashboard's header row. Three of these lay out side-by-side at
 * 120px tall (375px固定: 3列固定 even on 360px wide screens).
 *
 * Layout note (per components.md §StatBigTile):
 *   - DOM order is icon → label → value
 *   - flex-direction: column + justify-content: space-between guarantees the
 *     value sits at the bottom edge while the label retains a min-height of
 *     `calc(12px * 1.4)`. We do NOT use margin-top:auto on the label
 *     (that's a known regression mode that can collapse label height).
 */
export function StatBigTile({
  icon,
  label,
  value,
  unit,
  ariaLabel,
  empty = false,
}: StatBigTileProps) {
  const isEmpty = empty || value === null;
  const display = value === null ? '—' : value;

  return (
    <div
      className={`gq-statbig${isEmpty ? ' gq-statbig--empty' : ''}`}
      role="group"
      aria-label={ariaLabel}
    >
      <span className="gq-statbig__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="gq-statbig__label">{label}</span>
      <span className="gq-statbig__val">
        <span
          className={`gq-statbig__num${
            isEmpty ? ' gq-statbig__num--empty' : ''
          }`}
        >
          {display}
        </span>
        {!isEmpty && unit ? (
          <span className="gq-statbig__unit">{unit}</span>
        ) : null}
      </span>
    </div>
  );
}

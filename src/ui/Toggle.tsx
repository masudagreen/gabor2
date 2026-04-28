import { type KeyboardEvent, type MouseEvent } from 'react';
import './Toggle.css';

export type ToggleProps = {
  /** Whether the toggle is currently on. */
  checked: boolean;
  /** Fires on click / Space / Enter. Receives the next checked value. Not
   *  fired when `disabledComing` is true. */
  onChange?: (next: boolean) => void;
  /** When true, render the disabled-coming variant per components.md §共通規約：
   *   - aria-disabled="true" / tabindex 0 / preventDefault on click
   *   - opacity 0.5 / cursor not-allowed
   *   - off で固定（クリックしても切替わらない）
   *  Required for Sprint 13 Section A 通知 Toggle 群。
   */
  disabledComing?: boolean;
  /** Accessible name. SettingsListItem usually labels via aria-labelledby on
   *  the wrapping label element; pass this if the Toggle stands alone. */
  ariaLabel?: string;
  /** id linkage from a sibling label / SettingsListItem. */
  ariaLabelledBy?: string;
  /** id linkage to a sibling description (e.g. "準備中"). */
  ariaDescribedBy?: string;
};

/**
 * Sprint 13 Toggle — components.md §9.2 Toggle 仕様。
 *
 * 横長 pill (52×32) に内部円 (28px) が左右にスライドする ON/OFF スイッチ。
 * `role="switch"` + `aria-checked` でスクリーンリーダーに状態を伝える。
 * `--motion-fast` のスライド演出は global.css の prefers-reduced-motion
 * 規約に従い 0ms にフォールバックする（追加対応は不要）。
 */
export function Toggle({
  checked,
  onChange,
  disabledComing = false,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
}: ToggleProps) {
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabledComing) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onChange?.(!checked);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!disabledComing) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      // Belt-and-braces: browsers usually translate these to clicks, but the
      // disabled-coming convention requires we explicitly stop activation
      // here too (matches HomeNavTile §共通規約).
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const cls = [
    'gq-toggle',
    checked && !disabledComing ? 'gq-toggle--on' : 'gq-toggle--off',
    disabledComing ? 'gq-toggle--coming' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      role="switch"
      aria-checked={disabledComing ? false : checked}
      aria-disabled={disabledComing || undefined}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      tabIndex={0}
      className={cls}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <span className="gq-toggle__thumb" aria-hidden="true" />
    </button>
  );
}

import { type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import './HomeNavTile.css';

export type HomeNavTileProps = {
  /** Decorative icon (28px). Inline SVG passed by the caller. */
  icon: ReactNode;
  /** Visible label (e.g. "ゲームモード"). */
  label: string;
  /**
   * disabled-coming: the destination screen is not implemented yet (Sprint
   * N). The tile is focusable, announces "label（準備中）" to SRs, and
   * intercepts both click and keyboard activation. See components.md
   * §"disabled-coming 共通規約".
   *
   * active is reserved for when the destination ships; Sprint 5 sets all
   * three home tiles to disabled-coming.
   */
  variant: 'disabled-coming' | 'active';
  /** Where the disabled-coming description points (sr-only span elsewhere
   *  in the DOM). Required when variant === 'disabled-coming' so SRs hear
   *  "Sprint N で実装予定". */
  describedById?: string;
  /** Click handler for the active variant. Ignored when disabled-coming. */
  onActivate?: () => void;
  /** Sprint 10: optionally override the aria-label that would otherwise be
   *  generated from `label` ± "（準備中）". Used by the "実績" tile to
   *  embed N / M counts: "実績、7 個取得 / 14 個中". */
  ariaLabelOverride?: string;
};

/**
 * Sprint 5 home navigation tile. Three of these line up under the home
 * screen (mode / progress / settings); all three are disabled-coming
 * for now. Per the disabled-coming convention:
 *   - aria-disabled="true", NOT the HTML `disabled` attribute (we still
 *     want SR users to discover the destination exists)
 *   - tabindex 0 stays focusable
 *   - block click + Enter/Space via JS (NOT pointer-events: none)
 *   - opacity 0.5 + cursor not-allowed visual cue + "準備中" sub-label
 */
export function HomeNavTile({
  icon,
  label,
  variant,
  describedById,
  onActivate,
  ariaLabelOverride,
}: HomeNavTileProps) {
  const isDisabled = variant === 'disabled-coming';
  const ariaLabel =
    ariaLabelOverride !== undefined
      ? ariaLabelOverride
      : isDisabled
        ? `${label}（準備中）`
        : label;

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onActivate?.();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!isDisabled) return;
    // The disabled-coming convention says we block keyboard activation
    // identically to clicks. Browsers emit click on Enter for buttons, so
    // intercepting keydown for Enter and Space here is belt-and-braces; we
    // also keep the click handler above as the actual stop.
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <button
      type="button"
      className="gq-nav-tile"
      aria-disabled={isDisabled || undefined}
      aria-describedby={isDisabled ? describedById : undefined}
      aria-label={ariaLabel}
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <span className="gq-nav-tile__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="gq-nav-tile__label">{label}</span>
      {isDisabled ? <span className="gq-nav-tile__sub">準備中</span> : null}
    </button>
  );
}

import './ComparisonRow.css';

export type ComparisonRowProps = {
  /** Current score. */
  current: number;
  /** Previous score (the most recent completed session). */
  previous: number;
};

/**
 * Sprint 4 — components.md §ComparisonRow.
 *
 * Renders the diff between current and previous score. up=green,
 * down=warning, same=neutral. Color is *redundant* with the arrow icon
 * and sign character, so the meaning survives without color (system §0).
 */
export function ComparisonRow({ current, previous }: ComparisonRowProps) {
  const diff = current - previous;
  const variant: 'up' | 'down' | 'same' =
    diff > 0 ? 'up' : diff < 0 ? 'down' : 'same';
  const sign = diff > 0 ? '+' : diff < 0 ? '−' : '±';
  const magnitude = Math.abs(diff);
  const deltaText = `${sign}${magnitude}`;

  const ariaLabel =
    variant === 'up'
      ? `前回より ${magnitude} 点上、前回スコア ${previous}`
      : variant === 'down'
        ? `前回より ${magnitude} 点下、前回スコア ${previous}`
        : `前回と同じスコア、前回スコア ${previous}`;

  return (
    <section className={`gq-compare gq-compare--${variant}`} role="group" aria-label={ariaLabel}>
      <span className="gq-compare__delta">
        <span className="gq-compare__delta-num">{deltaText}</span>
        <span className="gq-compare__arrow" aria-hidden="true">
          {variant === 'up' && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 14 12 8 18 14" />
            </svg>
          )}
          {variant === 'down' && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 10 12 16 18 10" />
            </svg>
          )}
          {variant === 'same' && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <line x1="6" y1="12" x2="18" y2="12" />
            </svg>
          )}
        </span>
      </span>
      <span className="gq-compare__ref">前回スコア {previous}</span>
    </section>
  );
}

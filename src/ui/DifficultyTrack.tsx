import './DifficultyTrack.css';

export type TrackTone = 'info' | 'success' | 'warning';
export type TrackSize = 'standard' | 'compact';

export type DifficultyTrackProps = {
  /** Current level [1..5]. Dots up to and including this level are filled. */
  level: number;
  /** Optional override "filled count" (e.g. "auto" chip wants all 5 filled). */
  filled?: number;
  /** Visual tone (components.md §DifficultyTrack カラーバリアント). */
  tone?: TrackTone;
  /**
   * Sizing variant.
   * - standard: 6px dot / 4px gap (DifficultySelector)
   * - compact:  4px dot / 3px gap (DifficultyBadge, DifficultyChangeToast)
   */
  size?: TrackSize;
  /**
   * When true, dots beyond `filled` use a darker "off" tone suitable for
   * placement on a coloured background (e.g. a selected info chip).
   */
  onTinted?: boolean;
};

/**
 * 5-dot inline indicator. Purely decorative — semantics live on the parent
 * via an `aria-label` such as "難易度レベル 3、自動調整中". Per
 * components.md the component itself is `aria-hidden`.
 */
export function DifficultyTrack({
  level,
  filled,
  tone = 'info',
  size = 'standard',
  onTinted = false,
}: DifficultyTrackProps) {
  const fillCount = Math.max(0, Math.min(5, filled ?? level));
  const cls = [
    'gq-track',
    `gq-track--${size}`,
    `gq-track--${tone}`,
    onTinted ? 'gq-track--tinted' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <span className={cls} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`gq-track__dot${i < fillCount ? ' gq-track__dot--on' : ''}`} />
      ))}
    </span>
  );
}

import './ProgressBar.css';

type Tone = 'accent' | 'warning' | 'danger';

export type ProgressBarProps = {
  /** Current progress value (≤ max). */
  value: number;
  /** Maximum value the bar can reach. Must be > 0. */
  max: number;
  tone?: Tone;
  ariaLabel: string;
};

/**
 * Linear progress gauge used for the session timer. We avoid CSS transitions
 * on `width` so each tick reflects the exact remaining seconds (system.md
 * mandates 60 fps targets but the bar itself updates only ~once/second).
 */
export function ProgressBar({ value, max, tone = 'accent', ariaLabel }: ProgressBarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div
      className={`gq-progress gq-progress--${tone}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-label={ariaLabel}
    >
      <div className="gq-progress__bar" style={{ width: `${pct}%` }} />
    </div>
  );
}

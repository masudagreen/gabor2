import './AdProgressTrack.css';

/**
 * Sprint 16 — AdProgressTrack.
 *
 * 30-second elapsed bar + countdown label for AdScreen's playing
 * state. sprint-16 screens.md §8.2 / §5.5.
 *
 * Layout: bar (flex 1, height 6px, accent fill) + monospaced label
 * "MM:SS / 0:30" on the right.
 *
 * Animation policy:
 *   - Default: CSS `transition: width 1s linear`. The fill grows
 *     smoothly between progress events (1 Hz from the provider).
 *   - prefers-reduced-motion: reduce: the global @media rule in
 *     global.css kills the transition (per-element `transition: none`
 *     on the fill is also applied below as belt-and-braces). The bar
 *     therefore jumps stepwise on each progress tick — visible but
 *     non-animated. This satisfies sprint-16 §3.6 / §5.5 (no continuous
 *     motion) without changing the React update path.
 *
 * Accessibility:
 *   - role="progressbar" + aria-valuenow / -valuemin / -valuemax /
 *     -label on the root <div>.
 *   - The visible MM:SS/MM:SS label is `aria-hidden` so screen readers
 *     get only the structured value (avoids double-reading).
 *   - Tabular numerals (`font-variant-numeric: tabular-nums`) prevent
 *     proportional digits from causing the label width to oscillate
 *     between "0:08" and "0:09".
 */

function formatMSS(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export type AdProgressTrackProps = {
  /** Current elapsed seconds (0..total). Will be clamped. */
  elapsedSec: number;
  /** Total duration. Defaults to 30 (sprint-16 spec §機能13/§機能14). */
  totalSec?: number;
};

export function AdProgressTrack({
  elapsedSec,
  totalSec = 30,
}: AdProgressTrackProps) {
  const total = Math.max(1, Math.floor(totalSec));
  const elapsed = Math.max(0, Math.min(total, Math.floor(elapsedSec)));
  const pct = (elapsed / total) * 100;
  return (
    <div
      className="gq-ad-progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={elapsed}
      aria-label="広告の経過時間"
    >
      <div className="gq-ad-progress__bar" aria-hidden="true">
        <div
          className="gq-ad-progress__fill"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="gq-ad-progress__label" aria-hidden="true">
        {formatMSS(elapsed)} / {formatMSS(total)}
      </div>
    </div>
  );
}

import { GaborPatch } from './GaborPatch';
import type { GaborOptions } from '../gabor/gabor';
import './TargetPreview.css';

export type TargetPreviewProps = {
  /** Orientation the player is looking for this round. */
  targetAngle: number;
  /** Patches yet to find for the current round. */
  remaining: number;
  /** Sprint 2: same Gabor render options as the grid so the preview matches. */
  gaborOptions?: Omit<GaborOptions, 'angleDeg'>;
};

/**
 * Compact card pinned below the SessionHeader. Always visible during
 * training so the user can quickly re-acquire the target after looking away.
 */
export function TargetPreview({ targetAngle, remaining, gaborOptions }: TargetPreviewProps) {
  return (
    <div className="gq-target" aria-label="ターゲット：このガボール図形と同じものを探してください">
      <div className="gq-target__thumb">
        <GaborPatch
          angleDeg={targetAngle}
          gaborOptions={gaborOptions}
          interactive={false}
          ariaLabel="ターゲットのガボール図形"
        />
      </div>
      <div className="gq-target__meta">
        <span className="gq-target__label">ターゲット</span>
        <span className="gq-target__remaining" aria-live="polite" aria-atomic="true">
          残り <span className="num">{remaining}</span> 個
        </span>
      </div>
    </div>
  );
}

import { GaborPatch } from './GaborPatch';
import type { GaborOptions } from '../gabor/gabor';
import type { Patch } from '../session/types';
import './GaborGrid.css';

export type GaborGridProps = {
  patches: Patch[];
  /** Called with the tapped patch when a tap arrives. The reducer in the
   *  parent decides correct vs incorrect handling (kept out of this component
   *  to preserve a single source of truth for game state). */
  onTapPatch: (patch: Patch) => void;
  /** Per-patch flag for the transient red ring. Indexed by patch id. */
  incorrectFlashIds: ReadonlySet<number>;
  /** Whether the grid currently accepts taps. False during round-clear delay. */
  enabled: boolean;
  /** Sprint 2: shared per-session Gabor render options (cycles / contrast / sigma). */
  gaborOptions?: Omit<GaborOptions, 'angleDeg'>;
};

/**
 * 4-column grid of Gabor patches. Sprint 1 always renders 20 cells; the
 * `aspect-ratio: 1` on each cell + `repeat(4, minmax(0, 1fr))` columns keep
 * the layout square at every viewport width.
 */
export function GaborGrid({ patches, onTapPatch, incorrectFlashIds, enabled, gaborOptions }: GaborGridProps) {
  return (
    <div className="gq-grid-region">
      <div className={`gq-grid${enabled ? '' : ' gq-grid--disabled'}`} role="grid" aria-label="ガボール図形グリッド">
        {patches.map((patch, idx) => (
          <div key={patch.id} role="row" className="gq-grid__row">
            <div role="gridcell" className="gq-grid__cell">
              <GaborPatch
                angleDeg={patch.angleDeg}
                gaborOptions={gaborOptions}
                found={patch.found}
                incorrectFlash={incorrectFlashIds.has(patch.id)}
                ariaLabel={`ガボール図形 ${idx + 1} 番`}
                onTap={() => enabled && onTapPatch(patch)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

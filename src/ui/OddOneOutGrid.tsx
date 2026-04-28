import { useEffect, useRef, useState } from 'react';
import { drawGabor, type GaborOptions } from '../gabor/gabor';
import type { ModeCPatch } from '../modes/modeC';
import './OddOneOutGrid.css';

export type OddOneOutGridProps = {
  patches: ModeCPatch[];
  onTapPatch: (patchId: number) => void;
  enabled: boolean;
  /** Patch ids that should currently flash red (incorrect tap). */
  incorrectFlashIds: ReadonlySet<number>;
  /** Per-session base render options (cycles / contrast / sigma). The odd
   *  patch's `cyclesOverride` (if set) takes precedence over this. */
  gaborOptions?: Omit<GaborOptions, 'angleDeg' | 'cycles'> & { cycles: number };
};

/**
 * Sprint 12 mode C: 3×3 grid of Gabor patches with one "odd one out".
 *
 * a11y: every patch has the SAME aria-label "パッチ N、ガボール図形" so
 * screen-reader users can't shortcut the answer (sprint-12 screens.md
 * §3.4 — "正解情報を読み上げに含めない").
 */
export function OddOneOutGrid({
  patches,
  onTapPatch,
  enabled,
  incorrectFlashIds,
  gaborOptions,
}: OddOneOutGridProps) {
  return (
    <div className="gq-odd-region">
      <div
        className={`gq-odd${enabled ? '' : ' gq-odd--disabled'}`}
        role="grid"
        aria-label="パッチグリッド"
      >
        {patches.map((p, idx) => (
          <OddPatch
            key={p.id}
            patch={p}
            slotIndex={idx}
            enabled={enabled}
            flash={incorrectFlashIds.has(p.id)}
            onTap={() => onTapPatch(p.id)}
            gaborOptions={gaborOptions}
          />
        ))}
      </div>
    </div>
  );
}

type OddPatchProps = {
  patch: ModeCPatch;
  slotIndex: number;
  enabled: boolean;
  flash: boolean;
  onTap: () => void;
  gaborOptions?: Omit<GaborOptions, 'angleDeg' | 'cycles'> & { cycles: number };
};

function OddPatch({ patch, slotIndex, enabled, flash, onTap, gaborOptions }: OddPatchProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [flashKey, setFlashKey] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cycles = patch.cyclesOverride ?? gaborOptions?.cycles ?? 4;
    const opts: GaborOptions = {
      angleDeg: patch.angleDeg,
      cycles,
      contrast: gaborOptions?.contrast,
      sigma: gaborOptions?.sigma,
    };
    let cancelled = false;
    const handle = window.requestAnimationFrame(() => {
      if (cancelled) return;
      drawGabor(canvas, opts);
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(handle);
    };
  }, [patch.angleDeg, patch.cyclesOverride, gaborOptions]);

  useEffect(() => {
    if (flash) setFlashKey((k) => k + 1);
  }, [flash]);

  const cls = ['gq-odd__patch'];
  if (flash) cls.push('gq-odd__patch--flash');
  if (!enabled) cls.push('gq-odd__patch--disabled');

  const handleClick = () => {
    if (enabled) onTap();
  };
  const handleKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!enabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTap();
    }
  };

  return (
    <div
      className={cls.join(' ')}
      role="gridcell"
      aria-label={`パッチ ${slotIndex + 1}、ガボール図形`}
      aria-disabled={!enabled}
      tabIndex={enabled ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKey}
      data-flash-key={flashKey}
    >
      <canvas ref={canvasRef} className="gq-odd__canvas" />
    </div>
  );
}

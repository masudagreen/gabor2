import { useEffect, useRef, useState } from 'react';
import { drawGabor, type GaborOptions } from '../gabor/gabor';
import { CheckIcon } from './icons';
import './GaborPatch.css';

export type GaborPatchProps = {
  angleDeg: number;
  /** Gabor render options forwarded to the underlying canvas painter. */
  gaborOptions?: Omit<GaborOptions, 'angleDeg'>;
  /** When true, the patch is rendered in its "found" state (success ring + check + 60% opacity). */
  found?: boolean;
  /** When true, the patch shows a transient red ring (180ms, controlled by CSS). */
  incorrectFlash?: boolean;
  /** Click handler. Disabled automatically while `found` is true. */
  onTap?: () => void;
  /** Accessible label, e.g. "ガボール図形 1 番". */
  ariaLabel: string;
  /** Tab index — usually 0 for grid cells, undefined for the target preview. */
  tabIndex?: number;
  /** Pointer-events disabled (used for the target preview thumbnail). */
  interactive?: boolean;
};

/**
 * Single Gabor patch. The canvas is repainted whenever the orientation or
 * any draw option changes; the visible state (found / incorrect-flash) is
 * applied via CSS classes so it doesn't trigger a re-render of the costly
 * pixel buffer.
 */
export function GaborPatch({
  angleDeg,
  gaborOptions,
  found = false,
  incorrectFlash = false,
  onTap,
  ariaLabel,
  tabIndex,
  interactive = true,
}: GaborPatchProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [flashKey, setFlashKey] = useState(0);

  // Repaint when orientation or options change. Use rAF so layout is settled
  // (important on first mount where clientWidth is otherwise 0).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    const handle = window.requestAnimationFrame(() => {
      if (cancelled) return;
      drawGabor(canvas, { angleDeg, ...gaborOptions });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(handle);
    };
  }, [angleDeg, gaborOptions]);

  // Repaint when the canvas is resized (e.g. viewport rotation, window resize).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      drawGabor(canvas, { angleDeg, ...gaborOptions });
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [angleDeg, gaborOptions]);

  // Force the flash CSS animation to restart when the parent toggles
  // incorrectFlash → true (even on consecutive incorrect taps).
  useEffect(() => {
    if (incorrectFlash) setFlashKey((k) => k + 1);
  }, [incorrectFlash]);

  const handleClick = () => {
    if (!interactive || found) return;
    onTap?.();
  };

  const handleKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || found) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTap?.();
    }
  };

  const cls = ['gq-patch'];
  if (found) cls.push('gq-patch--found');
  if (incorrectFlash) cls.push('gq-patch--flash');
  if (!interactive) cls.push('gq-patch--static');

  return (
    <div
      className={cls.join(' ')}
      role={interactive ? 'button' : undefined}
      aria-label={ariaLabel}
      aria-pressed={interactive ? found : undefined}
      tabIndex={interactive ? (found ? -1 : tabIndex ?? 0) : undefined}
      onClick={handleClick}
      onKeyDown={interactive ? handleKey : undefined}
      data-flash-key={flashKey}
    >
      <canvas ref={canvasRef} className="gq-patch__canvas" />
      {found ? (
        <span className="gq-patch__check" aria-hidden="true">
          <CheckIcon width={12} height={12} />
        </span>
      ) : null}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { drawGabor, type GaborOptions } from '../gabor/gabor';
import type { ModeBCard } from '../modes/modeB';
import './MemoryGrid.css';

export type MemoryGridProps = {
  cards: ModeBCard[];
  onTapCard: (cardId: number) => void;
  enabled: boolean;
  /** Card ids currently in `pending` (face-up but not yet evaluated). The
   *  UI uses this to apply the "wrong" flash class on a mismatch. */
  pendingIds: ReadonlySet<number>;
  /** Card ids that just mismatched and are about to flip back. Drives the
   *  red ring + small wiggle. */
  mismatchIds: ReadonlySet<number>;
  gaborOptions?: Omit<GaborOptions, 'angleDeg'>;
};

/**
 * Sprint 12 mode B: 4x4 grid of memory-match cards.
 *
 * Each card has two visible states: face-down (uniform back) and face-up
 * (Gabor at the card's pairId-shared angle). Matched cards stay face-up
 * with a faded "matched" treatment so the player can see what's already
 * been cleared. Tap is delegated to the parent reducer.
 *
 * a11y: aria-label is generic ("カード N 番") — never reveals the angle
 * (which is the answer) so screen-reader users play the same game as
 * sighted users (sprint-12 screens.md §3.3).
 */
export function MemoryGrid({
  cards,
  onTapCard,
  enabled,
  pendingIds,
  mismatchIds,
  gaborOptions,
}: MemoryGridProps) {
  return (
    <div className="gq-mem-region">
      <div
        className={`gq-mem${enabled ? '' : ' gq-mem--disabled'}`}
        role="grid"
        aria-label="カードグリッド"
      >
        {cards.map((c, idx) => (
          <MemoryCard
            key={c.id}
            card={c}
            slotIndex={idx}
            enabled={enabled && !c.matched && !pendingIds.has(c.id)}
            mismatch={mismatchIds.has(c.id)}
            onTap={() => onTapCard(c.id)}
            gaborOptions={gaborOptions}
          />
        ))}
      </div>
    </div>
  );
}

type MemoryCardProps = {
  card: ModeBCard;
  slotIndex: number;
  enabled: boolean;
  mismatch: boolean;
  onTap: () => void;
  gaborOptions?: Omit<GaborOptions, 'angleDeg'>;
};

function MemoryCard({ card, slotIndex, enabled, mismatch, onTap, gaborOptions }: MemoryCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [flashKey, setFlashKey] = useState(0);

  // Repaint the gabor whenever the card faces up.
  useEffect(() => {
    if (!card.faceUp) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    const handle = window.requestAnimationFrame(() => {
      if (cancelled) return;
      drawGabor(canvas, { angleDeg: card.angleDeg, ...gaborOptions });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(handle);
    };
  }, [card.faceUp, card.angleDeg, gaborOptions]);

  useEffect(() => {
    if (mismatch) setFlashKey((k) => k + 1);
  }, [mismatch]);

  const cls = ['gq-mem__card'];
  if (card.faceUp) cls.push('gq-mem__card--up');
  if (card.matched) cls.push('gq-mem__card--matched');
  if (mismatch) cls.push('gq-mem__card--mismatch');
  if (!enabled) cls.push('gq-mem__card--disabled');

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
      aria-label={`カード ${slotIndex + 1} 番${card.matched ? '、一致済み' : card.faceUp ? '、表向き' : ''}`}
      aria-disabled={!enabled}
      tabIndex={enabled ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKey}
      data-flash-key={flashKey}
    >
      <div className="gq-mem__card__inner">
        <div className="gq-mem__card__back" aria-hidden="true">
          <span className="gq-mem__card__back-mark">?</span>
        </div>
        <div className="gq-mem__card__front" aria-hidden={!card.faceUp}>
          <canvas ref={canvasRef} className="gq-mem__card__canvas" />
        </div>
      </div>
    </div>
  );
}

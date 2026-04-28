/**
 * Sprint 12 — mode B (神経衰弱 / pair-matching) game logic.
 *
 * 4×4 grid (16 cards) = 8 pairs. Each pair shares a Gabor orientation;
 * pairs are randomised per round. The component keeps these as pure data
 * structures so the UI layer stays thin (Sprint 1 / mode-A pattern).
 *
 * Score formula (screens.md §3.3):
 *   score = pairsMatched * 10 + maxCombo * 5
 * `stats.found` records pair count; `stats.maxCombo` records the longest
 * uninterrupted match streak (resets on a non-matching reveal).
 */

import type { DefaultAngle } from '../session/types';
import { DEFAULT_ANGLES } from '../session/session';
import { shuffle, type Rng } from '../session/rng';

export const MODE_B_PAIRS_PER_ROUND = 8;
export const MODE_B_CARDS_PER_ROUND = MODE_B_PAIRS_PER_ROUND * 2;

export type ModeBCard = {
  /** Stable id within the round (used as React key). 0..15. */
  id: number;
  /** Orientation pair-id this card belongs to. Two cards share each pairId. */
  pairId: number;
  /** Orientation that will be drawn when the card is face-up. */
  angleDeg: DefaultAngle;
  /** False = card is currently face-down. True = face-up (whether matched
   *  or in the middle of a flip evaluation). */
  faceUp: boolean;
  /** True once the card belongs to a completed pair. Removed visually
   *  (opacity 0.3, pointer-events none) but kept in the array so React
   *  keys remain stable. */
  matched: boolean;
};

export type ModeBRound = {
  /** 1-based round number within the session. */
  index: number;
  cards: ModeBCard[];
  /** Number of pairs the user still needs to clear this round. */
  remainingPairs: number;
  /** ids of the cards currently revealed but not yet evaluated (length 0,
   *  1, or 2). When length reaches 2 the runtime calls `evaluatePending`
   *  to either lock-in or flip-back. */
  pending: number[];
};

/**
 * Allocate one round's 16 cards. Builds 8 pairs by cycling through the 4
 * default angles twice — this guarantees both an even mix AND that each
 * round shows every orientation, which preserves the "all four angles"
 * Polat protocol intent across mode B as well as A.
 */
export function buildModeBRound(index: number, rng: Rng): ModeBRound {
  // 8 pair angles: cycle 0/45/90/135 twice → (0,45,90,135,0,45,90,135).
  const pairAngles: DefaultAngle[] = [];
  for (let i = 0; i < MODE_B_PAIRS_PER_ROUND; i++) {
    pairAngles.push(DEFAULT_ANGLES[i % DEFAULT_ANGLES.length] as DefaultAngle);
  }
  // Shuffle the pair-angle assignment so position-1 isn't always the same
  // angle round-after-round (avoids habituation).
  shuffle(pairAngles, rng);

  const cards: ModeBCard[] = [];
  for (let pid = 0; pid < MODE_B_PAIRS_PER_ROUND; pid++) {
    const angle = pairAngles[pid] as DefaultAngle;
    cards.push({ id: 0, pairId: pid, angleDeg: angle, faceUp: false, matched: false });
    cards.push({ id: 0, pairId: pid, angleDeg: angle, faceUp: false, matched: false });
  }
  shuffle(cards, rng);
  // Re-id by visual position so React keys reflect the slot, not the
  // original pair list.
  cards.forEach((c, idx) => {
    c.id = idx;
  });

  return {
    index,
    cards,
    remainingPairs: MODE_B_PAIRS_PER_ROUND,
    pending: [],
  };
}

/**
 * Reveal a card. Returns the new round + an evaluation hint:
 *   - 'reveal'        : a single card (or first of a pair) was flipped;
 *                       the UI now waits for the second tap.
 *   - 'matched'       : the second tap completed a pair. Caller should
 *                       count combo / stats.found += 1.
 *   - 'mismatch'      : the second tap did NOT match. Caller should reset
 *                       the combo, schedule a flip-back via
 *                       {@link flipBackPending}, and bump stats.incorrect.
 *   - 'noop'          : the tap was on a matched / already-pending card,
 *                       or there were already 2 pending cards.
 */
export type ModeBTapResult = {
  next: ModeBRound;
  outcome: 'reveal' | 'matched' | 'mismatch' | 'noop';
};

export function tapModeBCard(round: ModeBRound, cardId: number): ModeBTapResult {
  const card = round.cards.find((c) => c.id === cardId);
  if (!card || card.matched) {
    return { next: round, outcome: 'noop' };
  }
  if (card.faceUp) {
    // Re-tapping the same revealed card is a no-op (don't toggle back to
    // face-down — that would let the player cheat by peeking).
    return { next: round, outcome: 'noop' };
  }
  // We never accept a 3rd reveal until the runtime resolves the current
  // pair; in normal flow the runtime calls `evaluatePending` immediately
  // before allowing more taps, so this is a defensive guard only.
  if (round.pending.length >= 2) {
    return { next: round, outcome: 'noop' };
  }
  const cards = round.cards.slice();
  const idx = cards.findIndex((c) => c.id === cardId);
  cards[idx] = { ...card, faceUp: true };
  const pending = [...round.pending, cardId];

  if (pending.length < 2) {
    return {
      next: { ...round, cards, pending },
      outcome: 'reveal',
    };
  }

  // Second card revealed — evaluate immediately.
  const firstId = pending[0]!;
  const secondId = pending[1]!;
  const first = cards.find((c) => c.id === firstId)!;
  const second = cards.find((c) => c.id === secondId)!;
  if (first.pairId === second.pairId) {
    // Match — lock both as matched, clear pending.
    const matchedCards = cards.map((c) =>
      c.id === firstId || c.id === secondId ? { ...c, matched: true } : c,
    );
    return {
      next: {
        ...round,
        cards: matchedCards,
        pending: [],
        remainingPairs: round.remainingPairs - 1,
      },
      outcome: 'matched',
    };
  }
  // Mismatch — keep both face-up + pending so the UI can show the
  // "wrong" feedback for ~600ms before flip-back.
  return {
    next: { ...round, cards, pending },
    outcome: 'mismatch',
  };
}

/**
 * Flip the current `pending` pair back to face-down. Call after the
 * mismatch animation timer expires. Idempotent if pending is empty (no-op).
 */
export function flipBackPending(round: ModeBRound): ModeBRound {
  if (round.pending.length === 0) return round;
  const ids = new Set(round.pending);
  const cards = round.cards.map((c) => (ids.has(c.id) ? { ...c, faceUp: false } : c));
  return { ...round, cards, pending: [] };
}

/** Mode B score formula. Pure for testability. */
export function computeModeBScore(args: {
  pairsMatched: number;
  maxCombo: number;
}): number {
  return Math.max(0, Math.floor(args.pairsMatched * 10 + args.maxCombo * 5));
}

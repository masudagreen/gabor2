/**
 * Sprint 12 — mode C (仲間はずれ / odd-one-out) game logic.
 *
 * 3×3 = 9 patches. 8 share an orientation; 1 is the "odd one out" the
 * player must find. Difficulty mapping (screens.md §3.4):
 *   Lv 1-2 : 45° orientation difference
 *   Lv 3-4 : 22.5° (slightly off-axis, harder to spot)
 *   Lv 5   : same orientation, 1 spatial-frequency step harder
 *
 * Score formula (screens.md §6.3 / §3.4 inspiration):
 *   score = roundsCleared * 20 + maxCombo * 5
 * `stats.found` records cleared rounds; `stats.maxCombo` records longest
 * streak of correct rounds in a row (resets on a wrong tap).
 */

import type { DefaultAngle } from '../session/types';
import { DEFAULT_ANGLES } from '../session/session';
import { pick, shuffle, type Rng } from '../session/rng';
import {
  paramsForLevel,
  type DifficultyLevel,
  type LevelParams,
} from '../session/difficulty';

export const MODE_C_PATCHES_PER_ROUND = 9;

export type ModeCPatch = {
  /** Stable id within the round (0..8). */
  id: number;
  /** Orientation in degrees (number rather than DefaultAngle so we can
   *  emit half-step angles for higher difficulties). */
  angleDeg: number;
  /** Cycles override for the spatial-frequency variant. null = use the
   *  current Lv params (= the "majority" patch's frequency). */
  cyclesOverride: number | null;
  /** True iff this is the odd-one-out the user must tap. */
  isOdd: boolean;
};

export type ModeCRound = {
  /** 1-based round number within the session. */
  index: number;
  patches: ModeCPatch[];
  /** Convenience: the orientation the majority of patches share. */
  baseAngle: number;
  /** Convenience: the cycles the majority of patches share. */
  baseCycles: number;
  /** 0..8 — index of the odd patch within `patches`. Useful for the UI
   *  / runtime; never expose this on aria-labels per §3.4 ("正解情報を
   *  読み上げに含めない"). */
  oddIndex: number;
};

/**
 * Build one round's 9 patches given the current difficulty level.
 *
 * Orientation set:
 *   Lv 1-2 : majority at one of {0,45,90,135}; odd at +45° (mod 180)
 *   Lv 3-4 : majority at one of {0,45,90,135}; odd at +22.5° (mod 180)
 *   Lv 5   : majority and odd same orientation; odd's `cyclesOverride`
 *            = baseCycles + 2 (one step finer than the rest of the grid)
 */
export function buildModeCRound(
  index: number,
  level: DifficultyLevel,
  rng: Rng,
): ModeCRound {
  const baseAngle = pick(DEFAULT_ANGLES, rng) as DefaultAngle;
  const baseParams: LevelParams = paramsForLevel(level);
  const baseCycles = baseParams.cycles;

  let oddAngle: number;
  let oddCycles: number | null;
  if (level >= 5) {
    // Hardest: same orientation, finer stripes (cycles + 2).
    oddAngle = baseAngle;
    oddCycles = baseCycles + 2;
  } else if (level >= 3) {
    // Medium: 22.5° off the base.
    oddAngle = (baseAngle + 22.5) % 180;
    oddCycles = null;
  } else {
    // Easy: 45° off the base. Stay in the canonical 0/45/90/135 set so the
    // odd patch is visually crisp (and maps to a DefaultAngle).
    oddAngle = (baseAngle + 45) % 180;
    oddCycles = null;
  }

  const patches: ModeCPatch[] = [];
  for (let i = 0; i < MODE_C_PATCHES_PER_ROUND; i++) {
    patches.push({
      id: i,
      angleDeg: baseAngle,
      cyclesOverride: null,
      isOdd: false,
    });
  }
  // Pick the odd index uniformly at random.
  const oddIndex = Math.floor(rng() * MODE_C_PATCHES_PER_ROUND);
  patches[oddIndex] = {
    id: oddIndex,
    angleDeg: oddAngle,
    cyclesOverride: oddCycles,
    isOdd: true,
  };

  // Shuffle to avoid any positional bias from the build sequence (we
  // re-id by position so the React keys reflect slot order).
  shuffle(patches, rng);
  patches.forEach((p, idx) => {
    p.id = idx;
  });
  const newOddIndex = patches.findIndex((p) => p.isOdd);

  return {
    index,
    patches,
    baseAngle,
    baseCycles,
    oddIndex: newOddIndex,
  };
}

/** Pure tap dispatcher. Returns 'correct' iff the tapped patch was the
 *  odd one. The runtime is expected to advance to the next round on
 *  'correct' and increment incorrectTaps on 'incorrect'. */
export type ModeCTapResult = 'correct' | 'incorrect' | 'noop';
export function tapModeCPatch(round: ModeCRound, patchId: number): ModeCTapResult {
  const p = round.patches.find((x) => x.id === patchId);
  if (!p) return 'noop';
  return p.isOdd ? 'correct' : 'incorrect';
}

/** Mode C score formula. Pure for testability. */
export function computeModeCScore(args: {
  roundsCleared: number;
  maxCombo: number;
}): number {
  return Math.max(0, Math.floor(args.roundsCleared * 20 + args.maxCombo * 5));
}

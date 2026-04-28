/**
 * Pure session logic. Lives outside React so it can be unit-tested and so the
 * UI layer stays thin.
 *
 * Sprint 1 specifics (per docs/design/sprints/sprint-1/screens.md §3):
 *   - 4×5 grid = 20 patches per round
 *   - 6 of those share the target orientation
 *   - 14 distractors are split evenly across the other three angles
 *   - Default difficulty only; cpd / contrast / σ are fixed per round
 */

import type { DefaultAngle, Patch, Round } from './types';
import { mulberry32, pick, shuffle, type Rng } from './rng';

export const DEFAULT_ANGLES: readonly DefaultAngle[] = [0, 45, 90, 135];
export const DEFAULT_SESSION_SECONDS = 180; // 3 minutes — Sprint 1 default
export const PATCHES_PER_ROUND = 20;
export const TARGETS_PER_ROUND = 6;

/** Build a fresh round. Caller controls the orientation so that consecutive
 *  rounds never reuse the previous target (see {@link nextRound}). */
export function buildRound(index: number, targetAngle: DefaultAngle, rng: Rng): Round {
  const distractAngles = DEFAULT_ANGLES.filter((a) => a !== targetAngle);
  const patches: Patch[] = [];

  for (let i = 0; i < TARGETS_PER_ROUND; i++) {
    patches.push({ id: i, angleDeg: targetAngle, isTarget: true, found: false });
  }
  for (let i = 0; i < PATCHES_PER_ROUND - TARGETS_PER_ROUND; i++) {
    patches.push({
      id: TARGETS_PER_ROUND + i,
      // Round-robin keeps distractor counts balanced (14 ÷ 3 ≈ 4-5 each).
      angleDeg: distractAngles[i % distractAngles.length] as DefaultAngle,
      isTarget: false,
      found: false,
    });
  }

  shuffle(patches, rng);
  // Reassign ids by position so the React key reflects the visible slot.
  patches.forEach((p, idx) => {
    p.id = idx;
  });

  return {
    index,
    targetAngle,
    patches,
    remaining: TARGETS_PER_ROUND,
  };
}

/** Roll a new round whose target differs from the previous one. */
export function nextRound(prev: Round, rng: Rng): Round {
  const candidates = DEFAULT_ANGLES.filter((a) => a !== prev.targetAngle);
  const nextAngle = pick(candidates, rng);
  return buildRound(prev.index + 1, nextAngle, rng);
}

/** Build the very first round of a session. */
export function initialRound(rng: Rng): Round {
  const angle = pick(DEFAULT_ANGLES, rng);
  return buildRound(1, angle, rng);
}

/** Convenience: create an Rng seeded by the current wall clock. */
export function defaultRng(): Rng {
  // Date.now() may collide across rapid restarts; mix in a small random salt.
  return mulberry32(Date.now() ^ Math.floor(Math.random() * 0xffffffff));
}

/**
 * Pure tap reducer. Returns a new round with `found` updated and `remaining`
 * decremented when the tapped patch is a target. If the patch is already
 * found or not a target, the round is returned unchanged (the UI handles the
 * "incorrect tap" feedback flash separately so this stays pure).
 */
export function applyTargetTap(round: Round, patchId: number): Round {
  const idx = round.patches.findIndex((p) => p.id === patchId);
  if (idx < 0) return round;
  const patch = round.patches[idx]!;
  if (!patch.isTarget || patch.found) return round;

  const nextPatches = round.patches.slice();
  nextPatches[idx] = { ...patch, found: true };
  return {
    ...round,
    patches: nextPatches,
    remaining: Math.max(0, round.remaining - 1),
  };
}

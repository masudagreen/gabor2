/**
 * Sprint 12 — modes barrel.
 *
 * Re-exports the static metadata + per-mode game logic. The runtime
 * layer (TrainingScreen) imports from here to keep mode switches local
 * to a single import block.
 */

export { MODE_META, MODE_ORDER, modeMeta, type ModeMeta } from './master';
export {
  MODE_B_CARDS_PER_ROUND,
  MODE_B_PAIRS_PER_ROUND,
  buildModeBRound,
  computeModeBScore,
  flipBackPending,
  tapModeBCard,
  type ModeBCard,
  type ModeBRound,
  type ModeBTapResult,
} from './modeB';
export {
  MODE_C_PATCHES_PER_ROUND,
  buildModeCRound,
  computeModeCScore,
  tapModeCPatch,
  type ModeCPatch,
  type ModeCRound,
  type ModeCTapResult,
} from './modeC';

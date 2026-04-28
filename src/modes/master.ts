/**
 * Sprint 12 — game mode master data.
 *
 * Source of truth for the static metadata each mode (A/B/C) carries: the
 * label users see in the ModesScreen / SessionHeader / ModeBadge, the
 * short description on the ModeCard, and the session duration the
 * runtime defaults to. Anything mode-specific that isn't UI text (e.g.
 * the mode B card grid size) lives in module-specific files (`modeB.ts`,
 * `modeC.ts`) so this stays a pure data manifest.
 *
 * IMPORTANT: this file does NOT pick colors / icons / illustrations.
 * Per system.md §0 (mode neutrality) all 3 modes share the same accent
 * tokens, and the visual differentiation comes from the literal letters
 * "A / B / C" + screen layout. Generators reading this file MUST NOT
 * assign per-mode color tokens.
 */

import type { GameMode } from '../storage/schema';

export type ModeMeta = {
  /** Stable id (= the GameMode enum value). */
  id: GameMode;
  /** Visible Japanese name (ModesScreen ModeCard heading + RecordsScreen
   *  tab subtitle + SessionHeader aria-label fragment). */
  name: string;
  /** Short single-letter label (the "A" / "B" / "C" rendered in mono). */
  letter: string;
  /** Two-line description shown on the ModeCard. Punchier than the spec
   *  paragraph; max ~50 fullwidth chars. */
  description: string;
  /** Session-time UI string for ModeStatusRow (informational only — the
   *  actual duration lives in `state.modes.durationsSec[mode]`). */
  durationLabel: string;
};

export const MODE_META: Readonly<Record<GameMode, ModeMeta>> = {
  A: {
    id: 'A',
    letter: 'A',
    name: 'ターゲット探し',
    description: '画面の中から、同じガボール図形をすべて見つけてタップしよう。',
    durationLabel: '3 / 5 / 10 分',
  },
  B: {
    id: 'B',
    letter: 'B',
    name: '神経衰弱',
    description: '裏返ったカードをめくり、同じガボール図形のペアを揃えよう。',
    durationLabel: '3 分',
  },
  C: {
    id: 'C',
    letter: 'C',
    name: '仲間はずれ',
    description: '並んだ図形の中で、1 つだけ違う向き・周波数の図形を見つけよう。',
    durationLabel: '3 分',
  },
};

/** Convenience: ordered list for stable map iteration in the UI. */
export const MODE_ORDER: readonly GameMode[] = ['A', 'B', 'C'];

/** Look up the meta for a given mode. */
export function modeMeta(mode: GameMode): ModeMeta {
  return MODE_META[mode];
}

import { useId, useState, type MouseEvent } from 'react';
import { ChevronDownIcon } from './icons';
import { DifficultySelector } from './DifficultySelector';
import { DifficultyTrack } from './DifficultyTrack';
import { ModeBadge } from './ModeBadge';
import type { DifficultyLevel, DifficultyMode } from '../session/difficulty';
import type { GameMode } from '../storage/schema';
import './DifficultyMiniRow.css';

export type DifficultyMiniRowProps = {
  mode: DifficultyMode;
  level: DifficultyLevel;
  onChangeDifficulty: (next: { mode: DifficultyMode; level: DifficultyLevel }) => void;
  /** Sprint 12: which game mode the difficulty applies to. Adds a left-edge
   *  ModeBadge so users see at a glance which mode this Lv applies to.
   *  Optional with default "A" so legacy call sites keep working. */
  gameMode?: GameMode;
};

/**
 * Sprint 5: a compact "Lv 2 ・ 自動調整中 [変更 ▾]" row that lives inside
 * HomeHeroCTA. Pressing 変更 expands the existing Sprint 2
 * DifficultySelector inline, so users can re-pick auto / Lv1..5 without
 * leaving the home screen.
 *
 * Sprint 13 will move the actual selector to a dedicated settings screen
 * and reduce this row to a read-only summary; until then we keep the
 * inline-expand pattern.
 *
 * a11y choices:
 *   - role="group" labelled with the human-readable level + mode, so
 *     screen readers say "現在の難易度：レベル 2、自動調整中" on focus.
 *   - the 変更 button uses aria-expanded + aria-controls per WAI-ARIA
 *     "show/hide" pattern.
 *   - the expanded panel renders the actual DifficultySelector (Sprint 2)
 *     unmodified — keeping a single source of truth for difficulty UI.
 */
export function DifficultyMiniRow({
  mode,
  level,
  onChangeDifficulty,
  gameMode = 'A',
}: DifficultyMiniRowProps) {
  const panelId = useId();
  const [expanded, setExpanded] = useState(false);

  const statusText = mode === 'auto' ? '自動調整中' : '固定中';
  // Sprint 12: include the game mode so screen readers hear
  // "現在の難易度：モード A、レベル 2、自動調整中".
  const groupLabel = `現在の難易度：モード ${gameMode}、レベル ${level}、${statusText}`;

  const handleToggle = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setExpanded((v) => !v);
  };

  // The inner DifficultySelector already handles its own arrow-key /
  // aria-checked dance. We pass the change through unchanged.
  return (
    <div className="gq-mini-row" role="group" aria-label={groupLabel}>
      <div className="gq-mini-row__header">
        <ModeBadge mode={gameMode} size="sm" />
        <DifficultyTrack level={level} size="compact" tone="info" />
        <span className="gq-mini-row__label">Lv {level}</span>
        <span className="gq-mini-row__status">{statusText}</span>
        <button
          type="button"
          className="gq-mini-row__change"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={handleToggle}
        >
          変更
          <span className="gq-mini-row__chevron" aria-hidden="true">
            <ChevronDownIcon width={12} height={12} />
          </span>
        </button>
      </div>
      {expanded ? (
        <div id={panelId} className="gq-mini-row__panel">
          <DifficultySelector mode={mode} level={level} onChange={onChangeDifficulty} />
        </div>
      ) : null}
    </div>
  );
}

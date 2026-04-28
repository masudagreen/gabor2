import { DifficultyTrack } from './DifficultyTrack';
import type { DifficultyLevel, DifficultyMode } from '../session/difficulty';
import './DifficultyBadge.css';

export type DifficultyBadgeProps = {
  level: DifficultyLevel;
  mode: DifficultyMode;
};

/**
 * Compact info pill shown in the SessionHeader. Visualises the current Gabor
 * difficulty using a 5-dot track + textual label. Color alone does not carry
 * meaning (components.md §DifficultyBadge / system.md §6).
 */
export function DifficultyBadge({ level, mode }: DifficultyBadgeProps) {
  const modeText = mode === 'auto' ? '自動' : '固定';
  const ariaLabel = `難易度レベル ${level}、${mode === 'auto' ? '自動調整中' : '手動固定中'}`;
  return (
    <span className="gq-badge" aria-label={ariaLabel}>
      <DifficultyTrack level={level} size="compact" tone="info" />
      <span className="gq-badge__label">Lv {level}</span>
      <span className="gq-badge__mode">{modeText}</span>
    </span>
  );
}

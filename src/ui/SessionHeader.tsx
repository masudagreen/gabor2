import { Chip } from './Chip';
import { DifficultyBadge } from './DifficultyBadge';
import { IconButton } from './IconButton';
import { ModeBadge } from './ModeBadge';
import { CloseIcon, ClockIcon } from './icons';
import { formatMmSs } from '../hooks/useTimer';
import type { DifficultyLevel, DifficultyMode } from '../session/difficulty';
import type { GameMode } from '../storage/schema';
import './SessionHeader.css';

export type SessionHeaderProps = {
  round: number;
  remainingSeconds: number;
  remainingTargets: number;
  /** Current session difficulty (Sprint 2). */
  level: DifficultyLevel;
  mode: DifficultyMode;
  /** Sprint 12: which game mode is in play. Drives the SessionHeader
   *  ModeBadge + the "remaining targets" chip's wording semantics. The
   *  caller is also responsible for choosing the right `remainingTargets`
   *  semantics (mode B: remaining pairs; mode C: rounds completed). */
  gameMode?: GameMode;
  /** Sprint 12: optional override for the right-hand chip text/aria. When
   *  provided, replaces the default "残り N" (mode A) variant. */
  remainingChipLabel?: string;
  remainingChipAria?: string;
  onAbort: () => void;
};

/**
 * Top status bar of the Training screen.
 *
 * Sprint 2 additions:
 *   - DifficultyBadge appended to the right (priority above ラウンド)
 *   - Chips downsized to `sm` (28px) so all 4+1 elements fit on 375px-wide
 *     devices without overflow.
 *   - The round chip is hidden under @media (max-width: 380px) so iPhone
 *     X/11/12mini/13mini all reliably drop it (per Sprint 2 evaluation).
 *
 * Time / remaining-targets aria-live behaviours stay as Sprint 1.
 */
export function SessionHeader({
  round,
  remainingSeconds,
  remainingTargets,
  level,
  mode,
  gameMode = 'A',
  remainingChipLabel,
  remainingChipAria,
  onAbort,
}: SessionHeaderProps) {
  const timerWarning = remainingSeconds <= 30;
  const timeText = formatMmSs(remainingSeconds);
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const timerLabel = `残り時間 ${minutes} 分 ${seconds} 秒`;

  return (
    <header className="gq-header">
      <IconButton
        variant="danger-subtle"
        aria-label="セッションを中断する"
        onClick={onAbort}
      >
        <CloseIcon />
      </IconButton>
      <Chip
        variant="neutral"
        size="sm"
        className="gq-chip--round"
        aria-label={`現在のラウンド ${round}`}
      >
        <span>R</span>
        <span className="num">{round}</span>
      </Chip>
      <Chip
        variant={timerWarning ? 'warning' : 'neutral'}
        size="sm"
        icon={<ClockIcon />}
        aria-label={timerLabel}
        aria-live="off"
      >
        <span className="num">{timeText}</span>
      </Chip>
      <Chip
        variant="accent"
        size="sm"
        aria-live="polite"
        aria-atomic="true"
        aria-label={remainingChipAria}
      >
        {remainingChipLabel ? (
          <span className="num">{remainingChipLabel}</span>
        ) : (
          <>
            <span>残り</span>
            <span className="num">{remainingTargets}</span>
          </>
        )}
      </Chip>
      <span className="gq-header__spacer" />
      <ModeBadge mode={gameMode} size="sm" ariaLabel={`モード ${gameMode}`} />
      <DifficultyBadge level={level} mode={mode} />
    </header>
  );
}

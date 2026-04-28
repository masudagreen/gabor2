import { useEffect, useState } from 'react';
import { DifficultyTrack } from './DifficultyTrack';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { DifficultyLevel } from '../session/difficulty';
import './DifficultyChangeToast.css';

export type DifficultyChangeDirection = 'up' | 'down' | 'keep';

export type DifficultyChangeToastProps = {
  /** When false the toast is not in the DOM. */
  open: boolean;
  direction: DifficultyChangeDirection;
  fromLevel: DifficultyLevel;
  toLevel: DifficultyLevel;
  /** Accuracy 0..1, used to flesh out the sub message. */
  accuracy: number | null;
  /** Visible duration in ms. Defaults per components.md (up: 2400ms etc). */
  durationMs?: number;
  /** Called when the toast finishes its lifecycle. */
  onDone?: () => void;
};

const DEFAULT_DURATIONS: Record<DifficultyChangeDirection, number> = {
  up: 2400,
  down: 2400,
  keep: 2000,
};

const ARROW_PATHS: Record<DifficultyChangeDirection, JSX.Element> = {
  up: <polyline points="6 14 12 8 18 14" />,
  down: <polyline points="6 10 12 16 18 10" />,
  keep: <line x1="6" y1="12" x2="18" y2="12" />,
};

const TONE_BY_DIRECTION: Record<DifficultyChangeDirection, 'success' | 'warning' | 'info'> = {
  up: 'success',
  down: 'warning',
  keep: 'info',
};

function buildCopy(
  direction: DifficultyChangeDirection,
  fromLevel: DifficultyLevel,
  toLevel: DifficultyLevel,
  accuracy: number | null,
): { title: string; sub: string; ariaLabel: string } {
  const accPct = accuracy === null ? null : Math.round(accuracy * 100);
  if (direction === 'up') {
    return {
      title: `次は Lv ${toLevel}`,
      sub: accPct !== null ? `正答率 ${accPct}%、おみごと` : 'おみごと',
      ariaLabel: `次のセッションは難易度が上がります。レベル ${fromLevel} からレベル ${toLevel} へ。${
        accPct !== null ? `正答率 ${accPct} パーセント。` : ''
      }`,
    };
  }
  if (direction === 'down') {
    return {
      title: `次は Lv ${toLevel} でじっくり`,
      sub: 'あせらず、ゆっくり',
      ariaLabel: `次のセッションは難易度がやさしくなります。レベル ${fromLevel} からレベル ${toLevel} へ。`,
    };
  }
  // keep
  if (toLevel === 5) {
    return {
      title: '最高難度キープ中',
      sub: 'すばらしいペースです',
      ariaLabel: '次のセッションも難易度はレベル 5 のまま維持します。',
    };
  }
  if (toLevel === 1) {
    return {
      title: 'Lv 1 のまま、じっくり',
      sub: '続けることに価値があります',
      ariaLabel: '次のセッションも難易度はレベル 1 のまま維持します。',
    };
  }
  return {
    title: `Lv ${toLevel} のまま続けましょう`,
    sub: '続けることに価値があります',
    ariaLabel: `次のセッションも難易度はレベル ${toLevel} のまま維持します。`,
  };
}

/**
 * Difficulty-change toast shown on the Completed screen. Strict 1-line
 * title/sub layout (white-space: nowrap + ellipsis) to avoid 375px wrapping.
 *
 * Per screens.md §6 the timing is "出現は Completed 表示の 0.5 秒後": the
 * parent sets `open` true after that delay; we then animate in, hold for
 * `durationMs`, and fade out.
 */
export function DifficultyChangeToast({
  open,
  direction,
  fromLevel,
  toLevel,
  accuracy,
  durationMs,
  onDone,
}: DifficultyChangeToastProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const tone = TONE_BY_DIRECTION[direction];
  const copy = buildCopy(direction, fromLevel, toLevel, accuracy);
  const stayMs = durationMs ?? (reducedMotion ? DEFAULT_DURATIONS[direction] + 1200 : DEFAULT_DURATIONS[direction]);

  useEffect(() => {
    if (!open) {
      setVisible(false);
      setMounted(false);
      return;
    }
    setMounted(true);
    // Use rAF so the initial frame renders the "off" state for the transition.
    const raf = window.requestAnimationFrame(() => setVisible(true));
    const hideTimer = window.setTimeout(() => setVisible(false), stayMs);
    const finishTimer = window.setTimeout(() => {
      setMounted(false);
      onDone?.();
    }, stayMs + 240);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(hideTimer);
      window.clearTimeout(finishTimer);
    };
  }, [open, stayMs, onDone]);

  if (!mounted) return null;

  const cls = `gq-dctoast gq-dctoast--${direction}${visible ? ' is-show' : ''}`;
  return (
    <div className={cls} role="status" aria-live="polite" aria-label={copy.ariaLabel}>
      <span className="gq-dctoast__leading" aria-hidden="true">
        <span className="gq-dctoast__arrow">
          <svg
            viewBox="0 0 24 24"
            width="12"
            height="12"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {ARROW_PATHS[direction]}
          </svg>
        </span>
        <DifficultyTrack level={toLevel} size="compact" tone={tone} />
      </span>
      <span className="gq-dctoast__body">
        <span className="gq-dctoast__title">{copy.title}</span>
        <span className="gq-dctoast__sub">{copy.sub}</span>
      </span>
      <span className="gq-dctoast__delta">
        Lv {fromLevel} → Lv {toLevel}
      </span>
    </div>
  );
}

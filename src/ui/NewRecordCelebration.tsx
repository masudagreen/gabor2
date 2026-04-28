/**
 * NewRecordCelebration — components.md §NewRecordCelebration (Sprint 9).
 *
 * Generalised version of Sprint 4's BestScoreCelebration. Plays once
 * when at least one of (score / maxCombo / fastestClear) is updated.
 * Identical timing / motion budget as the original (system.md §5.5):
 *   ≤ 1.5s total, ≤ 7 moving elements (1 icon + 6 orbs), ≤ ±32px
 *   movement, prefers-reduced-motion → static.
 *
 * The Completed screen behind remains interactive (overlay is
 * `pointer-events: none` via CSS) so "もう一度" works mid-celebration.
 *
 * Multi-indicator updates pick a single representative variant per
 * sprint-9/screens.md §6.5 (score > fastestClear > combo). The other
 * indicators are surfaced via NewRecordBadge in/under ScoreHero.
 */

import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { BoltIcon, FlagIcon, SparkleIcon } from './icons';
import './NewRecordCelebration.css';

export type NewRecordCelebrationVariant =
  | 'score'
  | 'score-first'
  | 'combo'
  | 'combo-first'
  | 'fastestClear'
  | 'fastestClear-first';

export type NewRecordCelebrationProps = {
  variant: NewRecordCelebrationVariant;
  /** New value (always set). For score / combo this is the integer; for
   *  fastestClear it is the integer seconds. */
  newValue: number;
  /** Previous value, or null for `*-first` variants. Same units as
   *  `newValue`. */
  previousValue: number | null;
  /** Called after the leave animation finishes. */
  onDone?: () => void;
};

const TITLE: Record<NewRecordCelebrationVariant, string> = {
  score: '最高スコア 更新！',
  'score-first': '初ベスト達成！',
  combo: '最長コンボ 更新！',
  'combo-first': '初コンボ記録！',
  fastestClear: '最短全クリア 更新！',
  'fastestClear-first': '初の全クリア達成！',
};

function formatMmSs(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m.toString().padStart(2, '0')}:${r.toString().padStart(2, '0')}`;
}

function spokenDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m === 0) return `${r} 秒`;
  if (r === 0) return `${m} 分`;
  return `${m} 分 ${r} 秒`;
}

function buildDetail(
  variant: NewRecordCelebrationVariant,
  prev: number | null,
  next: number,
): string {
  switch (variant) {
    case 'score':
      return prev !== null ? `${prev} → ${next}` : `${next}`;
    case 'score-first':
      return `スコア ${next}`;
    case 'combo':
      return prev !== null ? `${prev} → ${next}（連続）` : `${next} 連続`;
    case 'combo-first':
      return `${next} 連続`;
    case 'fastestClear':
      return prev !== null
        ? `${formatMmSs(prev)} → ${formatMmSs(next)}`
        : formatMmSs(next);
    case 'fastestClear-first':
      return formatMmSs(next);
  }
}

function buildAriaLabel(
  variant: NewRecordCelebrationVariant,
  prev: number | null,
  next: number,
): string {
  switch (variant) {
    case 'score':
      return prev !== null
        ? `最高スコアを更新しました。新しいスコア ${next}、これまでのベスト ${prev}。`
        : `初めてのベストスコアを記録しました。新しいスコア ${next}。`;
    case 'score-first':
      return `初ベスト達成。スコア ${next}。`;
    case 'combo':
      return prev !== null
        ? `最長コンボを更新しました。新しいコンボ ${next} 連続、これまでのベスト ${prev} 連続。`
        : `初めてのコンボ記録です。${next} 連続。`;
    case 'combo-first':
      return `初コンボ記録。${next} 連続。`;
    case 'fastestClear':
      return prev !== null
        ? `最短全クリアを更新しました。新しいタイム ${spokenDuration(next)}、これまでのベスト ${spokenDuration(prev)}。`
        : `初めて全クリアを達成しました。${spokenDuration(next)}。`;
    case 'fastestClear-first':
      return `初の全クリアを達成しました。${spokenDuration(next)}。`;
  }
}

function renderCenterIcon(variant: NewRecordCelebrationVariant) {
  if (variant === 'score' || variant === 'score-first') {
    return <SparkleIcon className="gq-nr-celebration__icon" />;
  }
  if (variant === 'combo' || variant === 'combo-first') {
    return <BoltIcon className="gq-nr-celebration__icon" />;
  }
  return <FlagIcon className="gq-nr-celebration__icon" />;
}

export function NewRecordCelebration({
  variant,
  newValue,
  previousValue,
  onDone,
}: NewRecordCelebrationProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'show' | 'leave' | 'done'>('show');

  // Total budget: §5.5 ≤1.5s. Split: 1.2s "show" + 0.3s "leave".
  useEffect(() => {
    const HOLD_MS = 1200;
    const FADE_MS = 300;
    const t1 = window.setTimeout(() => setPhase('leave'), HOLD_MS);
    const t2 = window.setTimeout(() => {
      setPhase('done');
      onDone?.();
    }, HOLD_MS + FADE_MS);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  // Pre-compute orb positions (max 6, ≤±32px). Skipped under
  // prefers-reduced-motion: orbs add motion without adding meaning.
  const orbs = useMemo(() => {
    if (reducedMotion) return [] as Array<{ dx: number; dy: number; size: number; delay: number; bg: string }>;
    const count = 6;
    const out: Array<{ dx: number; dy: number; size: number; delay: number; bg: string }> = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const distance = 24 + ((i * 5) % 8); // deterministic 24..31, ≤32px
      out.push({
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance,
        size: 6 + (i % 3) * 2, // 6 / 8 / 10 px
        delay: i * 30,
        bg: i % 2 === 0 ? 'var(--accent)' : 'var(--accent-soft)',
      });
    }
    return out;
  }, [reducedMotion]);

  if (phase === 'done') return null;

  const detail = buildDetail(variant, previousValue, newValue);
  const ariaLabel = buildAriaLabel(variant, previousValue, newValue);
  const cls = `gq-nr-celebration${phase === 'leave' ? ' is-leaving' : ''}`;

  return (
    <div className={cls} role="status" aria-live="polite" aria-label={ariaLabel}>
      <div className="gq-nr-celebration__card">
        <div className="gq-nr-celebration__ring">
          {renderCenterIcon(variant)}
          {orbs.map((o, i) => (
            <span
              key={i}
              className="gq-nr-celebration__orb"
              style={{
                width: `${o.size}px`,
                height: `${o.size}px`,
                background: o.bg,
                left: `calc(50% - ${o.size / 2}px)`,
                top: `calc(50% - ${o.size / 2}px)`,
                ['--orb-end' as string]: `translate(${o.dx}px, ${o.dy}px)`,
                animationDelay: `${o.delay}ms`,
              }}
            />
          ))}
        </div>
        <div className="gq-nr-celebration__title">{TITLE[variant]}</div>
        <div className="gq-nr-celebration__detail">{detail}</div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { FlameIcon } from './icons';
import './StreakMilestoneCelebration.css';

export type StreakMilestoneCelebrationProps = {
  /** The milestone that was just hit (one of 7 / 14 / 30 / 50 / 100 / 365). */
  milestone: number;
  /** Fired after the leave fade-out completes. The host (Completed screen)
   *  uses this to persist `streak.lastMilestoneSeenAt = milestone` so the
   *  same celebration won't replay on the next mount. */
  onDone?: () => void;
};

/**
 * Sprint 8 — components.md §StreakMilestoneCelebration.
 *
 * Lightweight overlay played once when a session pushes the streak onto
 * a milestone day (7 / 14 / 30 / 50 / 100 / 365). Mirrors the
 * BestScoreCelebration shape so users learn one celebration grammar:
 *
 *   - 1.2s hold + 0.3s fade-out (≤ 1.5s total per system.md §5.5)
 *   - max 6 small orbs around the central icon, ≤ ±32px movement
 *   - prefers-reduced-motion: orbs not rendered, scrim/card appear
 *     statically and unmount at the same total duration
 *   - pointer-events: none on the scrim so the Completed screen actions
 *     stay interactive (the user can hit "もう一度" mid-celebration).
 *
 * Visual contract:
 *   - 120px circular --accent-soft ring with an 80px FlameIcon in --accent
 *   - title "N 日達成！", subtitle "連続トレーニング"
 *   - orbs alternate between --accent and --accent-soft fills.
 *
 * The flame is intentionally NOT tinted red — system.md §StreakDisplay
 * regulation: the streak icon uses --accent (青緑), reaffirmed in
 * components.md §StreakMilestoneCelebration ("燃える赤は使わない").
 */
export function StreakMilestoneCelebration({
  milestone,
  onDone,
}: StreakMilestoneCelebrationProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'show' | 'leave' | 'done'>('show');

  // Same timing budget as BestScoreCelebration so the two read identical
  // when they ever co-occur (we only ever play one at a time per §8.4,
  // but the duration parity matters for muscle memory).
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

  // Up to 6 orbs around the flame, ≤32px movement. Skipped under
  // prefers-reduced-motion: orbs add motion without adding meaning.
  const orbs = useMemo(() => {
    if (reducedMotion) return [] as Array<{
      dx: number;
      dy: number;
      size: number;
      delay: number;
      bg: string;
    }>;
    const count = 6;
    const out: Array<{ dx: number; dy: number; size: number; delay: number; bg: string }> = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      // Deterministic 28..31 px so e2e tests can assert the bound.
      const distance = 28 + ((i * 5) % 4);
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

  const ariaLabel = `ストリーク ${milestone} 日達成しました`;
  const cls = `gq-streak-celeb${phase === 'leave' ? ' is-leaving' : ''}`;

  return (
    <div
      className={cls}
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
    >
      <div className="gq-streak-celeb__card">
        <div className="gq-streak-celeb__flame">
          <FlameIcon />
          {orbs.map((o, i) => (
            <span
              key={i}
              className="gq-streak-celeb__orb"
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
        <div className="gq-streak-celeb__title">{milestone} 日達成！</div>
        <div className="gq-streak-celeb__sub">連続トレーニング</div>
      </div>
    </div>
  );
}

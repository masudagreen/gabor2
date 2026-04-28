/**
 * Sprint 10 — LegendaryBadgeUnlockCelebration.
 *
 * docs/design/components.md §LegendaryBadgeUnlockCelebration. Mirrors the
 * Sprint 8 StreakMilestoneCelebration shape (scrim + central card + up to
 * 6 orbs ≤ ±32px) so users learn one celebration grammar:
 *
 *   - 1.2s hold + 0.3s fade-out (≤ 1.5s total per system.md §5.5)
 *   - max 6 small orbs around the central icon, ≤ ±32px movement
 *   - prefers-reduced-motion: orbs not rendered, scrim/card appear
 *     statically and unmount at the same total duration
 *   - pointer-events: none on the scrim so the Completed screen actions
 *     stay interactive
 *
 * Visual contract:
 *   - 120px circular --accent-soft ring with an 80px BadgeIcon in --accent
 *   - title "バッジ獲得！", sub-line {def.title}, footer "legendary"
 *   - orbs alternate between --accent and --accent-soft fills
 *
 * Streak-category legendary badges (streak-30 / streak-100) are excluded
 * upstream by the caller (CompletedScreen), per screens.md §6.6 — this
 * component does NOT branch on category itself.
 */

import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { BadgeIcon } from './BadgeIcon';
import type { BadgeDef } from '../badges/master';
import './LegendaryBadgeUnlockCelebration.css';

export type LegendaryBadgeUnlockCelebrationProps = {
  def: BadgeDef;
  /** Fired after the leave fade-out completes (host can clear state). */
  onDone?: () => void;
};

export function LegendaryBadgeUnlockCelebration({
  def,
  onDone,
}: LegendaryBadgeUnlockCelebrationProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'show' | 'leave' | 'done'>('show');

  // Same timing budget as Sprint 8 StreakMilestoneCelebration so the two
  // read identical when the user sees both across sessions.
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

  // Up to 6 orbs around the central icon, ≤32px movement. Skipped under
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
      const distance = 28 + ((i * 5) % 4); // 28..31 px deterministic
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

  const ariaLabel = `バッジ獲得、${def.title}、レジェンダリー`;
  const cls = `gq-legendary-celeb${phase === 'leave' ? ' is-leaving' : ''}`;

  return (
    <div
      className={cls}
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
    >
      <div className="gq-legendary-celeb__card">
        <div className="gq-legendary-celeb__icon">
          <BadgeIcon name={def.icon} />
          {orbs.map((o, i) => (
            <span
              key={i}
              className="gq-legendary-celeb__orb"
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
        <div className="gq-legendary-celeb__title">バッジ獲得！</div>
        <div className="gq-legendary-celeb__name">{def.title}</div>
        <div className="gq-legendary-celeb__rarity">legendary</div>
      </div>
    </div>
  );
}

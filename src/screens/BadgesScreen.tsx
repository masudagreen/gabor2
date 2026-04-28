/**
 * Sprint 10 — BadgesScreen.
 *
 * docs/design/sprints/sprint-10/screens.md §8. Single new screen of the
 * sprint: BackHeader + AchievementHeader + 2 BadgeGrid sections (取得済み /
 * 未取得). Marks the screen as "seen" by writing
 * `state.badges.lastSeenAt = now` on mount (per §8.8).
 *
 * Empty / complete handling:
 *   - 0 unlocked: 取得済み grid is empty; instead show a one-line
 *     励まし note "最初のバッジを取りに行こう".
 *   - 14 unlocked: 未取得 section is hidden; show "すべてのバッジを取得しました！" instead.
 *   - mixed: both grids visible (取得済み sorted by unlockedAt desc,
 *     未取得 in master-data order).
 */

import { useEffect, useMemo, type ReactNode } from 'react';
import { AchievementHeader } from '../ui/AchievementHeader';
import { BackHeader } from '../ui/BackHeader';
import { BadgeCard } from '../ui/BadgeCard';
import { BadgeGrid } from '../ui/BadgeGrid';
import { BADGES, BADGES_TOTAL } from '../badges/master';
import type { StoredBadges } from '../storage';
import './BadgesScreen.css';

export type BadgesScreenProps = {
  badges: StoredBadges;
  /** Caller (App) writes lastSeenAt = now and persists. */
  onMarkSeen: () => void;
  onBackToHome: () => void;
  /** Optional: render a banner above the badges list (StorageError). */
  banner?: ReactNode;
};

export function BadgesScreen({
  badges,
  onMarkSeen,
  onBackToHome,
  banner,
}: BadgesScreenProps) {
  // Mark "seen" on mount. Re-mounts (Tab off / back navigation) re-fire
  // this; that's intentional — users that re-open BadgesScreen reset the
  // unread baseline. Sprint 10 doesn't surface unread elsewhere, but the
  // value is reserved per screens.md §8.8.
  useEffect(() => {
    onMarkSeen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Partition into unlocked / locked, then sort the unlocked group by
  // unlockedAt desc (newest first). Locked group stays in master order.
  const { unlocked, locked, unlockedCount } = useMemo(() => {
    const u: Array<{ def: (typeof BADGES)[number]; unlockedAt: string }> = [];
    const l: Array<(typeof BADGES)[number]> = [];
    for (const def of BADGES) {
      const entry = badges.unlocked[def.id];
      if (entry) {
        u.push({ def, unlockedAt: entry.unlockedAt });
      } else {
        l.push(def);
      }
    }
    u.sort((a, b) => {
      // descending: newer ISO strings come first.
      if (a.unlockedAt < b.unlockedAt) return 1;
      if (a.unlockedAt > b.unlockedAt) return -1;
      return 0;
    });
    return { unlocked: u, locked: l, unlockedCount: u.length };
  }, [badges]);

  const isComplete = unlockedCount === BADGES_TOTAL;
  const isEmpty = unlockedCount === 0;

  return (
    <main className="gq-badges" role="main">
      <BackHeader title="実績" onBack={onBackToHome} />
      <div className="gq-badges__body">
        {banner ? <div className="gq-badges__banner">{banner}</div> : null}
        <div className="gq-badges__stack">
          <AchievementHeader
            unlockedCount={unlockedCount}
            totalCount={BADGES_TOTAL}
          />

          {isEmpty ? (
            <p className="gq-badges__empty-encourage" role="note">
              最初のバッジを取りに行こう
            </p>
          ) : (
            <BadgeGrid ariaLabel="取得済みバッジ">
              {unlocked.map(({ def, unlockedAt }) => (
                <div role="listitem" key={def.id}>
                  <BadgeCard def={def} unlockedAt={unlockedAt} />
                </div>
              ))}
            </BadgeGrid>
          )}

          {isComplete ? (
            <p className="gq-badges__completed-note" role="note">
              すべてのバッジを取得しました！
            </p>
          ) : (
            <>
              <h2 className="gq-badges__heading">未取得</h2>
              <BadgeGrid ariaLabel="未取得バッジ">
                {locked.map((def) => (
                  <div role="listitem" key={def.id}>
                    <BadgeCard def={def} unlockedAt={null} />
                  </div>
                ))}
              </BadgeGrid>
            </>
          )}

          <p className="gq-badges__footer">バッジは端末内に保存されます</p>
        </div>
      </div>
    </main>
  );
}

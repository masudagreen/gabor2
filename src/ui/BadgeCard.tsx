/**
 * Sprint 10 — BadgeCard.
 *
 * docs/design/components.md §BadgeCard verbatim. One badge in the
 * BadgesScreen grid. Two variants:
 *
 *  - unlocked: full-colour icon + title + acquisition date. Rarity is
 *    expressed via ring thickness + an optional corner label
 *    ("rare" / "legendary"). Legendary additionally shows a soft radial
 *    gradient inside the icon ring.
 *  - locked:   greyed icon + greyed title + hint text. Rarity is NOT
 *    expressed (per screens.md sprint-10 §8.6: "取った瞬間にレアリティが
 *    立ち上がる演出" — keep it as a surprise).
 *
 * The card is not focusable in Sprint 10 (`tabindex` not set). aria-label
 * is the only thing screen readers announce; aria-hidden hides the SVG.
 */

import { BadgeIcon } from './BadgeIcon';
import type { BadgeDef } from '../badges/master';
import './BadgeCard.css';

export type BadgeCardProps = {
  def: BadgeDef;
  /** ISO8601 of when the badge was unlocked. null = locked. */
  unlockedAt: string | null;
};

/** "YYYY-MM-DD" in local time. Same format as Sprint 8 toLocalDateKey. */
function toLocalDateString(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Natural-language date for SR ("2026 年 4 月 25 日"). */
function toSpokenDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

function buildAriaLabel(def: BadgeDef, unlockedAt: string | null): string {
  if (unlockedAt === null) {
    return `未取得：${def.title}。${def.hint}`;
  }
  const date = toSpokenDate(unlockedAt);
  if (def.rarity === 'common') {
    return `取得済み：${def.title}、${date}に取得`;
  }
  return `取得済み：${def.title}（${def.rarity}）、${date}に取得`;
}

export function BadgeCard({ def, unlockedAt }: BadgeCardProps) {
  const isUnlocked = unlockedAt !== null;
  const cls = [
    'gq-badge-card',
    isUnlocked ? 'gq-badge-card--unlocked' : 'gq-badge-card--locked',
    isUnlocked ? `gq-badge-card--${def.rarity}` : '',
  ]
    .filter(Boolean)
    .join(' ');
  const ariaLabel = buildAriaLabel(def, unlockedAt);

  return (
    <div
      className={cls}
      role="group"
      aria-label={ariaLabel}
      data-rarity={isUnlocked ? def.rarity : undefined}
    >
      <div className="gq-badge-card__ring" aria-hidden="true">
        <span className="gq-badge-card__ring-glyph">
          <BadgeIcon name={def.icon} />
        </span>
        {isUnlocked && def.rarity !== 'common' ? (
          <span className="gq-badge-card__rarity-corner" aria-hidden="true">
            {def.rarity}
          </span>
        ) : null}
      </div>
      <div className="gq-badge-card__title">{def.title}</div>
      {isUnlocked ? (
        <div className="gq-badge-card__sub gq-badge-card__sub--date">
          {toLocalDateString(unlockedAt!)}
        </div>
      ) : (
        <div className="gq-badge-card__sub gq-badge-card__sub--hint">
          {def.hint}
        </div>
      )}
    </div>
  );
}

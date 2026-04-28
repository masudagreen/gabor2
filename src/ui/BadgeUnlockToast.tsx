/**
 * Sprint 10 — BadgeUnlockToast (Completed-screen inline card).
 *
 * docs/design/components.md §BadgeUnlockToast verbatim. The "Toast" name
 * inherits the celebration vocabulary from earlier sprints, but the
 * implementation is a STATIC, persistent inline card — not the bottom-of-
 * screen Toast notification system. It sits in the Completed screen's
 * vertical stack between StreakRow / StreakRestartCard and
 * NextDifficultyHint (per screens.md sprint-10 §5.3).
 *
 * Variants:
 *  - 'single-common'    : icon + title + sub. No left band, no rarity chip.
 *  - 'single-rare'      : adds left 4px --accent band + "rare" pill chip.
 *  - 'single-legendary' : adds left band + "legendary" pill + thicker ring.
 *  - 'aggregated'       : "+N more" card (rendered as <button>, links to /badges).
 *
 * Aggregation rule: when 4 or more badges unlock simultaneously, render
 * the first 2 individually + 1 aggregated card showing "+N more" where
 * N = total - 2. Caller is responsible for slicing.
 */

import { type ReactNode } from 'react';
import { BadgeIcon } from './BadgeIcon';
import { PlusIcon } from './icons';
import type { BadgeDef } from '../badges/master';
import './BadgeUnlockToast.css';

export type BadgeUnlockToastSingleProps = {
  variant: 'single';
  def: BadgeDef;
};

export type BadgeUnlockToastAggregatedProps = {
  variant: 'aggregated';
  /** How many additional badges are aggregated (the visible "+N"). */
  remainingCount: number;
  /** All aggregated badges' titles, used for the visually-hidden SR list. */
  aggregatedTitles: readonly string[];
  /** Click → navigate to BadgesScreen. */
  onActivate: () => void;
};

export type BadgeUnlockToastProps =
  | BadgeUnlockToastSingleProps
  | BadgeUnlockToastAggregatedProps;

function rarityChipText(rarity: BadgeDef['rarity']): string | null {
  if (rarity === 'rare') return 'rare';
  if (rarity === 'legendary') return 'legendary';
  return null;
}

function singleAriaLabel(def: BadgeDef): string {
  const chip = rarityChipText(def.rarity);
  if (chip === null) return `バッジ取得：${def.title}`;
  return `バッジ取得：${def.title}（${chip}）`;
}

function aggregatedAriaLabel(
  remainingCount: number,
  titles: readonly string[],
): string {
  const list = titles.length > 0 ? `：${titles.join('、')}` : '';
  return `他に ${remainingCount} 個のバッジを取得しました${list}。実績画面で確認できます`;
}

export function BadgeUnlockToast(props: BadgeUnlockToastProps) {
  if (props.variant === 'aggregated') {
    return (
      <button
        type="button"
        className="gq-badge-toast gq-badge-toast--aggregated"
        aria-label={aggregatedAriaLabel(props.remainingCount, props.aggregatedTitles)}
        onClick={props.onActivate}
      >
        <span className="gq-badge-toast__icon" aria-hidden="true">
          <PlusIcon />
        </span>
        <span className="gq-badge-toast__body">
          <span className="gq-badge-toast__title">
            他に {props.remainingCount} 個のバッジを取得
          </span>
          <span className="gq-badge-toast__sub">実績画面で確認できます</span>
        </span>
        {/* Visually hidden list of aggregated badge titles, for SR users. */}
        {props.aggregatedTitles.length > 0 ? (
          <ul className="sr-only" aria-hidden="true">
            {props.aggregatedTitles.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ) : null}
      </button>
    );
  }

  const { def } = props;
  const chip = rarityChipText(def.rarity);
  const cls = [
    'gq-badge-toast',
    'gq-badge-toast--single',
    `gq-badge-toast--${def.rarity}`,
  ].join(' ');

  // Determine sub line. We use the def.hint after unlocking — the hint was
  // designed not to spoil the condition, but post-unlock its evocative tone
  // works as a flavour line, per components.md §5.2.2.
  const sub: ReactNode = def.hint;

  return (
    <div
      className={cls}
      role="status"
      aria-live="polite"
      aria-label={singleAriaLabel(def)}
    >
      <span className="gq-badge-toast__icon" aria-hidden="true">
        <BadgeIcon name={def.icon} />
      </span>
      <span className="gq-badge-toast__body">
        <span className="gq-badge-toast__title">バッジ取得：{def.title}</span>
        <span className="gq-badge-toast__sub">{sub}</span>
      </span>
      {chip !== null ? (
        <span className="gq-badge-toast__chip" aria-hidden="true">
          {chip}
        </span>
      ) : null}
    </div>
  );
}

/** Convenience wrapper: render up to 3 toasts from a list of newly-unlocked
 *  badges, with the 3rd slot replaced by an "+N more" aggregated card when
 *  the list has 4 or more entries. */
export function BadgeUnlockToastStack({
  newlyUnlocked,
  onAggregatedActivate,
}: {
  newlyUnlocked: readonly BadgeDef[];
  onAggregatedActivate: () => void;
}) {
  const total = newlyUnlocked.length;
  if (total === 0) return null;

  if (total <= 3) {
    return (
      <div className="gq-badge-toast-stack" role="list" aria-label="取得バッジ">
        {newlyUnlocked.map((def) => (
          <div role="listitem" key={def.id}>
            <BadgeUnlockToast variant="single" def={def} />
          </div>
        ))}
      </div>
    );
  }

  // 4 or more: show top 2 + aggregate the rest.
  const topTwo = newlyUnlocked.slice(0, 2);
  const rest = newlyUnlocked.slice(2);
  const remainingCount = rest.length;
  const titles = rest.map((b) => b.title);
  return (
    <div className="gq-badge-toast-stack" role="list" aria-label="取得バッジ">
      {topTwo.map((def) => (
        <div role="listitem" key={def.id}>
          <BadgeUnlockToast variant="single" def={def} />
        </div>
      ))}
      <div role="listitem">
        <BadgeUnlockToast
          variant="aggregated"
          remainingCount={remainingCount}
          aggregatedTitles={titles}
          onActivate={onAggregatedActivate}
        />
      </div>
    </div>
  );
}

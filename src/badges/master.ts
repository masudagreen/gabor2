/**
 * Sprint 10 — badge master data + per-badge predicates.
 *
 * docs/design/sprints/sprint-10/screens.md §3.1〜§3.2 / §4.6 verbatim.
 *
 * Design principles:
 *  - 14 badges, 5 categories (streak / cumulative / best / difficulty / special),
 *    3 rarities (common / rare / legendary).
 *  - Predicates are pure: they take (state, justCompletedSession?) and
 *    return boolean. No IO, no Date.now() side reads — callers pass `now`
 *    via the session record's `endedAt`.
 *  - The array order is the BadgesScreen display order (locked section).
 *  - Hint text follows §7.4 patterns: "方向性は伝える、具体値は伏せる".
 *
 * To add a new badge in a future sprint:
 *   - Append a new BadgeDef entry to BADGES with a unique id.
 *   - Predicates are kept in this same module so the data + logic live
 *     together (DRY, easy to grep). The on-disk schema is unaffected.
 */

import type { PersistedState, StoredSession } from '../storage/schema';

export type BadgeRarity = 'common' | 'rare' | 'legendary';
export type BadgeCategory =
  | 'streak'
  | 'cumulative'
  | 'best'
  | 'difficulty'
  | 'special';

/** The icon name maps 1:1 to the JSX components in src/ui/icons.tsx. We
 *  resolve the name via a switch in BadgeIcon (src/ui/BadgeIcon.tsx) so
 *  the master data stays serialisable and the icon module stays the only
 *  source of SVG markup. */
export type BadgeIconName =
  | 'icon-footprint'
  | 'icon-flame'
  | 'icon-check-circle'
  | 'icon-clock'
  | 'icon-sparkle'
  | 'icon-mountain'
  | 'icon-sunrise'
  | 'icon-moon';

export type BadgeDef = {
  /** kebab-case unique id. */
  id: string;
  category: BadgeCategory;
  rarity: BadgeRarity;
  /** Display title (Japanese). */
  title: string;
  /** Locked-state hint. Follows §7.4 patterns. */
  hint: string;
  icon: BadgeIconName;
  /**
   * Predicate evaluated at session-completion time. Pure: takes the state
   * AFTER the session has been merged in (sessions[] includes the new
   * record, streak / bestScores have been updated) and returns true if the
   * badge should NOW be unlocked. Already-unlocked badges are skipped by
   * the caller (evaluateBadges) before predicates run.
   *
   * `justCompletedSession` is the StoredSession that just completed. It
   * is also present in `state.sessions` (last element); we surface it
   * separately so predicates that care about per-session conditions
   * (e.g. level5-reached) can read level / endedAt directly.
   */
  predicate: (
    state: PersistedState,
    justCompletedSession: StoredSession,
  ) => boolean;
};

/** All badges in display order (BadgesScreen "未取得" section uses this
 *  ordering; the "取得済み" section sorts by unlockedAt desc). */
export const BADGES: readonly BadgeDef[] = [
  {
    id: 'first-step',
    category: 'special',
    rarity: 'common',
    title: 'はじめの一歩',
    hint: '最初の 1 回でもらえる、はじまりのバッジ',
    icon: 'icon-footprint',
    predicate: (state) =>
      state.sessions.filter((s) => s.completed).length === 1,
  },
  {
    id: 'streak-3',
    category: 'streak',
    rarity: 'common',
    title: '3 日続けて',
    hint: '3 日続けると…',
    icon: 'icon-flame',
    predicate: (state) => state.streak.current >= 3,
  },
  {
    id: 'streak-7',
    category: 'streak',
    rarity: 'rare',
    title: '1 週間達成',
    hint: '1 週間続けると…',
    icon: 'icon-flame',
    predicate: (state) => state.streak.current >= 7,
  },
  {
    id: 'streak-14',
    category: 'streak',
    rarity: 'rare',
    title: '半月続いた',
    hint: 'もう少し長く続けると…',
    icon: 'icon-flame',
    predicate: (state) => state.streak.current >= 14,
  },
  {
    id: 'streak-30',
    category: 'streak',
    rarity: 'legendary',
    title: '1 ヶ月の達人',
    hint: '1 ヶ月続けることができたら…',
    icon: 'icon-flame',
    predicate: (state) => state.streak.current >= 30,
  },
  {
    id: 'streak-100',
    category: 'streak',
    rarity: 'legendary',
    title: '100 日の習慣',
    hint: '100 日が遠くに見えるあなたへ',
    icon: 'icon-flame',
    predicate: (state) => state.streak.current >= 100,
  },
  {
    id: 'cumulative-10sessions',
    category: 'cumulative',
    rarity: 'common',
    title: '積み重ねの始まり',
    hint: '少しずつでも回数を重ねると…',
    icon: 'icon-check-circle',
    predicate: (state) =>
      state.sessions.filter((s) => s.completed).length >= 10,
  },
  {
    id: 'cumulative-50sessions',
    category: 'cumulative',
    rarity: 'rare',
    title: '50 回の継続',
    hint: '数十回くらい続けると…',
    icon: 'icon-check-circle',
    predicate: (state) =>
      state.sessions.filter((s) => s.completed).length >= 50,
  },
  {
    id: 'cumulative-100sessions',
    category: 'cumulative',
    rarity: 'legendary',
    title: '100 回の達人',
    hint: 'たくさんトレーニングすると…',
    icon: 'icon-check-circle',
    predicate: (state) =>
      state.sessions.filter((s) => s.completed).length >= 100,
  },
  {
    id: 'cumulative-500min',
    category: 'cumulative',
    rarity: 'rare',
    title: '500 分の積み上げ',
    hint: '気づけばずいぶん時間を使っていたら…',
    icon: 'icon-clock',
    predicate: (state) => {
      const totalSec = state.sessions
        .filter((s) => s.completed)
        .reduce((acc, s) => acc + (s.stats.elapsedSec ?? s.durationSec ?? 0), 0);
      return totalSec >= 500 * 60;
    },
  },
  {
    id: 'score-200',
    category: 'best',
    rarity: 'rare',
    title: 'スコア 200',
    hint: '高得点を出せたら…',
    icon: 'icon-sparkle',
    predicate: (state) => {
      // Sprint 12: bestScores is now mode → level → records. score-200
      // qualifies on ANY mode (per Sprint 12 §8.3 — "どのモードでも閾値を
      // 満たせば取得可"), so we walk all 3 modes × 5 levels.
      for (const m of ['A', 'B', 'C'] as const) {
        const perMode = state.bestScores[m];
        if (!perMode) continue;
        for (const lvl of [1, 2, 3, 4, 5] as const) {
          const v = perMode[lvl]?.score.value ?? null;
          if (typeof v === 'number' && v >= 200) return true;
        }
      }
      return false;
    },
  },
  {
    id: 'level5-reached',
    category: 'difficulty',
    rarity: 'rare',
    title: 'エキスパート到達',
    hint: '最高難易度を体験すると…',
    icon: 'icon-mountain',
    predicate: (state) =>
      state.sessions.some((s) => s.completed && s.level === 5),
  },
  {
    id: 'early-bird',
    category: 'special',
    rarity: 'common',
    title: '朝の習慣',
    hint: '早起きが好きなあなたに',
    icon: 'icon-sunrise',
    predicate: (state) => {
      let earlyCount = 0;
      for (const s of state.sessions) {
        if (!s.completed) continue;
        const d = new Date(s.endedAt);
        if (Number.isNaN(d.getTime())) continue;
        const hour = d.getHours();
        if (hour >= 6 && hour < 9) earlyCount++;
        if (earlyCount >= 5) return true;
      }
      return earlyCount >= 5;
    },
  },
  {
    id: 'night-owl',
    category: 'special',
    rarity: 'common',
    title: '夜の習慣',
    hint: '夜の静けさが好きなあなたに',
    icon: 'icon-moon',
    predicate: (state) => {
      let nightCount = 0;
      for (const s of state.sessions) {
        if (!s.completed) continue;
        const d = new Date(s.endedAt);
        if (Number.isNaN(d.getTime())) continue;
        const hour = d.getHours();
        if (hour >= 21 && hour < 24) nightCount++;
        if (nightCount >= 5) return true;
      }
      return nightCount >= 5;
    },
  },
];

export const BADGES_TOTAL = BADGES.length;

/** Look up a single badge by id. O(N) over a 14-element array; cheap enough
 *  not to bother memoising. Returns undefined when id is unknown (which
 *  should only happen for legacy persisted ids removed in a future sprint). */
export function findBadge(id: string): BadgeDef | undefined {
  return BADGES.find((b) => b.id === id);
}

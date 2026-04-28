import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { HomeHeroCTA } from '../ui/HomeHeroCTA';
import { HomeMicroStat } from '../ui/HomeMicroStat';
import { HomeNavTile } from '../ui/HomeNavTile';
import { StreakDisplay } from '../ui/StreakDisplay';
import {
  AwardIcon,
  BarChartIcon,
  CheckCircleIcon,
  GridIcon,
  SettingsIcon,
  StarIcon,
} from '../ui/icons';
import type { DifficultyLevel, DifficultyMode } from '../session/difficulty';
import type { GameMode } from '../storage/schema';
import './HomeScreen.css';

export type HomeScreenProps = {
  /** Was today already trained (i.e. at least one session.completed === true
   *  with a startedAt or endedAt that lands on today's local-day)? */
  trainedToday: boolean;
  /** Current streak in days for *display* on the home screen. Sprint 8
   *  derives this from `getDisplayedStreak(state, now)` so it returns 0
   *  once the user has missed two days, even though the persisted
   *  `streak.current` is unchanged until the next session. */
  streakCurrent: number;
  /** Sprint 8: explicit StreakDisplay variant. App.tsx computes this from
   *  `selectStreakVariant(state, now)`. Defaults to 'auto' so callers
   *  that haven't been migrated still work. */
  streakVariant?: 'auto' | 'zero' | 'active' | 'milestone';
  /** Sprint 8: subtitle for the zero variant — '今日からはじめよう'
   *  (initial) vs '今日からまた、はじめよう' (post-break). Optional;
   *  StreakDisplay falls back to the initial wording if omitted. */
  streakZeroSubText?: string;
  /** All-time best score, or null if never recorded. */
  bestScore: number | null;
  /** Total sessions ever recorded (sessions.length, both completed + aborted). */
  totalSessions: number;
  /** Difficulty selection forwarded into HomeHeroCTA → DifficultyMiniRow. */
  mode: DifficultyMode;
  level: DifficultyLevel;
  onChangeDifficulty: (next: { mode: DifficultyMode; level: DifficultyLevel }) => void;
  /** Tapping the CTA. App routes through DistanceCard → Training. */
  onStart: () => void;
  /** Sprint 7: open the progress dashboard. Wired to the "進捗を見る"
   *  HomeNavTile and to the HomeMicroStat「累計」tile. */
  onOpenProgress: () => void;
  /** Sprint 9: open the best-records list (RecordsScreen). Wired to the
   *  HomeMicroStat「ベスト」tile, which Sprint 5 left as read-only and
   *  Sprint 9 promotes to a button. */
  onOpenRecords?: () => void;
  /** Sprint 10: open the badges list (BadgesScreen). Wired to the
   *  HomeNavTile "実績" tile (added in Sprint 10 / 4-tile 2×2 grid). */
  onOpenBadges?: () => void;
  /** Sprint 10: badge counts for the "実績" tile aria-label. */
  badgesUnlockedCount?: number;
  badgesTotalCount?: number;
  /** Sprint 12: open ModesScreen (`/modes`). Wired to the HomeNavTile
   *  "ゲームモード" tile (active in Sprint 12). */
  onOpenModes?: () => void;
  /** Sprint 13: open SettingsScreen (`/settings`). Wired to the HomeNavTile
   *  "設定" tile (active in Sprint 13; was disabled-coming through Sprint 12). */
  onOpenSettings?: () => void;
  /** Sprint 12: current game mode (drives the HomeHeroCTA sub-text + the
   *  DifficultyMiniRow ModeBadge + the HomeMicroStat best aria-label). */
  gameMode?: GameMode;
  /** Optional: render a banner above the home-screen stack (StorageError). */
  banner?: ReactNode;
  /** When true, run the one-shot animate-in for TodayStatusChip(completed). */
  animateChipIn?: boolean;
  /** Sprint 14: when true, overlay the `from-reminder` decoration on the
   *  HomeHeroCTA (chip + pulse + MicroNote). */
  fromReminder?: boolean;
};

/**
 * Sprint 5: the proper Home screen. Replaces the Sprint 1/2 EntryScreen
 * (which only showed a StartCard). Layout per screens.md §3.2:
 *
 *   [optional StorageErrorBanner]
 *   GaborQuest (h1)
 *   HomeHeroCTA   ← primary action, today-status, mini difficulty
 *   StreakDisplay
 *   HomeMicroStat × 2 (best / total)
 *   HomeNavTile × 3 (mode / progress / settings — all disabled-coming)
 *   footer (medical disclaimer)
 *
 * Behavior:
 *   - Initial focus moves to the CTA so keyboard users land on the most
 *     important affordance. We do NOT focus the h1 (it's a static label).
 *   - The hero variant is computed from `trainedToday` + `streakCurrent`:
 *     fresh         = !trainedToday && streakCurrent === 0
 *     untrained-today = !trainedToday && streakCurrent >= 1
 *     completed-today = trainedToday
 */
export function HomeScreen({
  trainedToday,
  streakCurrent,
  streakVariant = 'auto',
  streakZeroSubText,
  bestScore,
  totalSessions,
  mode,
  level,
  onChangeDifficulty,
  onStart,
  onOpenProgress,
  onOpenRecords,
  onOpenBadges,
  badgesUnlockedCount = 0,
  badgesTotalCount = 0,
  onOpenModes,
  onOpenSettings,
  gameMode = 'A',
  banner,
  animateChipIn = false,
  fromReminder = false,
}: HomeScreenProps) {
  const ctaRef = useRef<HTMLDivElement | null>(null);

  const heroVariant = useMemo(() => {
    if (trainedToday) return 'completed-today' as const;
    if (streakCurrent === 0) return 'fresh' as const;
    return 'untrained-today' as const;
  }, [trainedToday, streakCurrent]);

  // Move keyboard focus to the primary CTA on first paint. We can't pass a
  // ref into <Button> via prop without changing its signature; instead we
  // query inside our own scope.
  useEffect(() => {
    const root = ctaRef.current;
    if (!root) return;
    // The CTA Button is a direct descendant button.
    const cta = root.querySelector<HTMLButtonElement>('.gq-btn--primary, .gq-btn--secondary');
    cta?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="gq-home" role="main" aria-labelledby="gq-home-logo">
      {banner ? <div className="gq-home__banner">{banner}</div> : null}

      <h1 id="gq-home-logo" className="gq-home__logo">
        GaborQuest
      </h1>

      <div ref={ctaRef}>
        <HomeHeroCTA
          variant={heroVariant}
          mode={mode}
          level={level}
          onChangeDifficulty={onChangeDifficulty}
          onStart={onStart}
          animateChip={animateChipIn}
          gameMode={gameMode}
          fromReminder={fromReminder}
        />
      </div>

      <StreakDisplay
        current={streakCurrent}
        variant={streakVariant}
        zeroSubText={streakZeroSubText}
      />

      <section className="gq-home__micro" aria-label="サマリー指標">
        <HomeMicroStat
          shortLabel="ベスト"
          icon={<StarIcon />}
          value={bestScore === null ? null : String(bestScore)}
          ariaLabel={
            bestScore === null
              ? onOpenRecords
                ? `ベスト記録 モード ${gameMode} 未記録、ベスト記録一覧へ`
                : `ベストスコア モード ${gameMode} 未記録`
              : onOpenRecords
                ? `ベストスコア モード ${gameMode}：${bestScore}、ベスト記録一覧へ`
                : `ベストスコア モード ${gameMode}：${bestScore}`
          }
          onActivate={onOpenRecords}
        />
        <HomeMicroStat
          shortLabel="累計"
          icon={<CheckCircleIcon />}
          value={String(totalSessions)}
          unit="回"
          ariaLabel={`累計セッション ${totalSessions} 回、進捗ダッシュボードを開く`}
          onActivate={onOpenProgress}
        />
      </section>

      {/* Sprint 10/12: 2×2 grid. Order is row-major: mode / progress (top),
          achievements / settings (bottom). Sprint 12 active-ates the "ゲーム
          モード" tile. */}
      <nav className="gq-home__nav" aria-label="主要ナビゲーション">
        <HomeNavTile
          icon={<GridIcon />}
          label="ゲームモード"
          variant={onOpenModes ? 'active' : 'disabled-coming'}
          onActivate={onOpenModes}
          ariaLabelOverride={
            onOpenModes ? 'ゲームモード、3 種類のモードを選ぶ' : undefined
          }
          describedById={onOpenModes ? undefined : 'gq-home-nav-mode-desc'}
        />
        <HomeNavTile
          icon={<BarChartIcon />}
          label="進捗を見る"
          variant="active"
          onActivate={onOpenProgress}
        />
        <HomeNavTile
          icon={<AwardIcon />}
          label="実績"
          variant={onOpenBadges ? 'active' : 'disabled-coming'}
          onActivate={onOpenBadges}
          ariaLabelOverride={
            onOpenBadges
              ? `実績、${badgesUnlockedCount} 個取得 / ${badgesTotalCount} 個中`
              : undefined
          }
          describedById={onOpenBadges ? undefined : 'gq-home-nav-badges-desc'}
        />
        <HomeNavTile
          icon={<SettingsIcon />}
          label="設定"
          variant={onOpenSettings ? 'active' : 'disabled-coming'}
          onActivate={onOpenSettings}
          describedById={onOpenSettings ? undefined : 'gq-home-nav-settings-desc'}
        />
      </nav>

      <span id="gq-home-nav-mode-desc" className="sr-only">
        ゲームモードは Sprint 12 で実装予定です
      </span>
      <span id="gq-home-nav-badges-desc" className="sr-only">
        実績画面は Sprint 10 で実装予定です
      </span>
      {!onOpenSettings && (
        <span id="gq-home-nav-settings-desc" className="sr-only">
          設定画面は Sprint 13 で実装予定です
        </span>
      )}

      <p className="gq-home__footer">
        ガボール・アイ研究プロトコル準拠 ・ 本アプリは医療機器ではありません
      </p>
    </main>
  );
}

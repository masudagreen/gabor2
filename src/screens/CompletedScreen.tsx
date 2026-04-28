import { useCallback, useEffect, useMemo, useRef } from 'react';
import { BadgeUnlockToastStack } from '../ui/BadgeUnlockToast';
import { Button } from '../ui/Button';
import { ComparisonRow } from '../ui/ComparisonRow';
import { LegendaryBadgeUnlockCelebration } from '../ui/LegendaryBadgeUnlockCelebration';
import { MiniContentCard } from '../ui/MiniContentCard';
import { NewRecordBadge, type NewRecordBadgeVariant } from '../ui/NewRecordBadge';
import { NewRecordCelebration } from '../ui/NewRecordCelebration';
import { NextDifficultyHint } from '../ui/NextDifficultyHint';
import { ScoreHero } from '../ui/ScoreHero';
import { StatTile } from '../ui/StatTile';
import { StreakMilestoneCelebration } from '../ui/StreakMilestoneCelebration';
import { StreakRestartCard } from '../ui/StreakRestartCard';
import { StreakRow } from '../ui/StreakRow';
import { BoltIcon, TrophyIcon, CircleIcon } from '../ui/icons';
import { formatMmSs } from '../hooks/useTimer';
import { computeAccuracy, type JudgementResult } from '../session/difficulty';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { isFinalStoryChapter } from '../miniContent/select';
import { STORY_TOTAL_CHAPTERS, type MiniContent } from '../miniContent/master';
import type { BadgeDef } from '../badges/master';
import type { CompletedSession } from '../session/types';
import type { NewRecordFlags, NewRecordPreviousValues } from '../storage';
import { MAX_ROUNDS_FOR_FULL_CLEAR } from '../storage';
import './CompletedScreen.css';

export type CompletedScreenProps = {
  result: CompletedSession;
  /** Pre-computed difficulty change from the App-level state machine. */
  judgement: JudgementResult;
  /** Final session score (computed alongside the StoredSession write). */
  score: number;
  /** Previous completed session's score, or null when this is the first. */
  previousScore: number | null;
  /**
   * Sprint 9: which indicators were just updated AND their previous
   * values. Drives NewRecordBadge (one per non-null flag) and
   * NewRecordCelebration (representative one per §6.5). null = no
   * update happened (and no celebration plays).
   */
  newRecord: {
    flags: NewRecordFlags;
    previous: NewRecordPreviousValues;
  } | null;
  /** Sprint 8: streak transition signal captured at session-completion. */
  streakResult?: {
    branch: 'first' | 'increment' | 'sameDay' | 'restart' | 'aborted' | 'invalid';
    milestone: number | null;
    displayedCurrent: number;
    longestBefore: number;
  } | null;
  /**
   * Sprint 10: badges that just unlocked from this session, in master-data
   * order. Drives BadgeUnlockToast (inline, max 3 + aggregate) and
   * LegendaryBadgeUnlockCelebration (overlay, legendary non-streak only).
   * Empty / undefined = no badges unlocked.
   */
  newlyUnlockedBadges?: readonly BadgeDef[];
  /**
   * Sprint 11: mini content card for this Completed screen. Selected by
   * the App-level state machine so this screen stays presentational; if
   * undefined, no MiniContentCard is rendered (only happens when an
   * upstream caller hasn't been wired — Sprint 11 itself always supplies
   * a content via §5.4 fallback).
   */
  miniContent?: MiniContent;
  onRetry: () => void;
  onGoHome: () => void;
  onOpenProgress: () => void;
  /** Sprint 10: navigate to BadgesScreen (used by the +N more aggregated
   *  card and by LegendaryBadgeUnlockCelebration's optional CTA). */
  onOpenBadges?: () => void;
  onMilestoneCelebrationDone?: (milestone: number) => void;
};

const TIME_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15 14" />
  </svg>
);

const TARGET_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

const PERCENT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <line x1="6" y1="18" x2="18" y2="6" />
    <circle cx="7.5" cy="7.5" r="1.8" />
    <circle cx="16.5" cy="16.5" r="1.8" />
  </svg>
);

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="6" y1="18" x2="18" y2="6" />
  </svg>
);

const CHECK_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="5 12 10 17 19 7" />
  </svg>
);

const PAUSE_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="5" width="4" height="14" rx="1" />
    <rect x="14" y="5" width="4" height="14" rx="1" />
  </svg>
);

const ALERT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.3 4.5l-7 12a2 2 0 0 0 1.7 3h13.9a2 2 0 0 0 1.7-3l-7-12a2 2 0 0 0-3.4 0z" />
    <path d="M12 9v4" />
    <circle cx="12" cy="16.5" r="0.8" fill="currentColor" />
  </svg>
);

/** Map seconds → "1 分 8 秒" for screen-reader labels. */
function spokenDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m === 0) return `${r} 秒`;
  if (r === 0) return `${m} 分`;
  return `${m} 分 ${r} 秒`;
}

/** Translate a (variant, first?) flag pair into the NewRecordBadge variant. */
function badgeVariantFor(
  ind: 'score' | 'maxCombo' | 'fastestClear',
  status: 'updated' | 'first',
): NewRecordBadgeVariant {
  if (ind === 'score') return status === 'first' ? 'score-first' : 'score';
  if (ind === 'maxCombo') return status === 'first' ? 'combo-first' : 'combo';
  return status === 'first' ? 'fastestClear-first' : 'fastestClear';
}

type ActiveRecord = {
  indicator: 'score' | 'maxCombo' | 'fastestClear';
  status: 'updated' | 'first';
  badgeVariant: NewRecordBadgeVariant;
  /** New value (integer for score / combo, integer seconds for fastestClear). */
  newValue: number;
  /** Previous value. null for first records. */
  previousValue: number | null;
};

/**
 * Build the ordered list of active records (sprint-9/screens.md §5.4
 * priority): score → fastestClear → combo. Only entries whose flag is
 * non-null are included.
 */
function buildActiveRecords(
  newRecord: { flags: NewRecordFlags; previous: NewRecordPreviousValues } | null,
  score: number,
  maxCombo: number,
  elapsedSec: number,
): ActiveRecord[] {
  if (newRecord === null) return [];
  const out: ActiveRecord[] = [];
  if (newRecord.flags.score) {
    out.push({
      indicator: 'score',
      status: newRecord.flags.score,
      badgeVariant: badgeVariantFor('score', newRecord.flags.score),
      newValue: score,
      previousValue: newRecord.previous.scorePrev,
    });
  }
  if (newRecord.flags.fastestClear) {
    out.push({
      indicator: 'fastestClear',
      status: newRecord.flags.fastestClear,
      badgeVariant: badgeVariantFor('fastestClear', newRecord.flags.fastestClear),
      newValue: elapsedSec,
      previousValue: newRecord.previous.fastestPrev,
    });
  }
  if (newRecord.flags.maxCombo) {
    out.push({
      indicator: 'maxCombo',
      status: newRecord.flags.maxCombo,
      badgeVariant: badgeVariantFor('maxCombo', newRecord.flags.maxCombo),
      newValue: maxCombo,
      previousValue: newRecord.previous.comboPrev,
    });
  }
  return out;
}

/** Build the aggregate aria-label for the NewRecordBadge group. Always
 *  applied to the parent (the single-overlay slot OR the .gq-nr-row
 *  container) so SR users hear one announcement, not N. */
function buildBadgeGroupAriaLabel(records: ActiveRecord[]): string {
  if (records.length === 0) return '';
  if (records.length === 1) {
    const r = records[0]!;
    if (r.indicator === 'score')
      return r.status === 'first' ? '初ベスト達成' : '最高スコアを更新しました';
    if (r.indicator === 'maxCombo')
      return r.status === 'first' ? '初めてのコンボ記録です' : '最長コンボを更新しました';
    return r.status === 'first'
      ? '初めて全クリアを達成しました'
      : '最短全クリアタイムを更新しました';
  }
  // 2-3 records: comma-separated sub-labels in priority order.
  const subs = records
    .map((r) => {
      if (r.indicator === 'score') return '最高スコア';
      if (r.indicator === 'fastestClear') return '最短全クリア';
      return '最長コンボ';
    })
    .join('、');
  return `${records.length} つの新記録を達成しました：${subs}`;
}

/**
 * Sprint 4 → Sprint 9 evolution of the Completed (result summary) screen.
 *
 *  Layout (top → bottom):
 *    1. header (icon + title + subtitle "Lv N ・ M 分セッション")
 *    2. ScoreHero
 *       - 1 active record: badge overlays the hero top-right.
 *       - 2-3 active records: hero stays unchanged, badges move to
 *         an independent .gq-nr-row below.
 *    3. .gq-nr-row (only when 2-3 active records, see above)
 *    4. StatTile 3×2 grid (所要時間 / 発見数 / 正答率 / 不正解 /
 *       最長コンボ / 全クリア)
 *    5. ComparisonRow OR first-session message OR aborted-notice
 *    6. StreakRow / StreakRestartCard (per Sprint 8 branch)
 *    7. NextDifficultyHint (suppressed for aborted / fixed-mode)
 *    8. Actions
 *
 *  When at least one indicator is updated we mount a NewRecordCelebration
 *  overlay at the same time. Priority rule (Sprint 8/9):
 *    StreakMilestoneCelebration > NewRecordCelebration
 *  (the milestone fires solo; NewRecordBadge stays on the hero so the
 *   user still sees the new-record fact.)
 */
export function CompletedScreen({
  result,
  judgement,
  score,
  previousScore,
  newRecord,
  streakResult,
  newlyUnlockedBadges,
  miniContent,
  onRetry,
  onGoHome,
  onOpenProgress,
  onOpenBadges,
  onMilestoneCelebrationDone,
}: CompletedScreenProps) {
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const isAborted = result.outcome === 'aborted';
  const elapsed = formatMmSs(result.elapsedSeconds);
  const stats = result.stats;
  const accuracy = computeAccuracy(stats.found, stats.incorrect);
  const accuracyPct = accuracy === null ? null : Math.round(accuracy * 100);

  const title = isAborted ? 'セッションを中断しました' : 'お疲れさまでした';
  const minutes = Math.round(result.totalSeconds / 60);
  const subtitle = isAborted
    ? `Lv ${result.level} ・ 約 ${Math.max(1, Math.round(result.elapsedSeconds / 60))} 分`
    : `Lv ${result.level} ・ ${minutes} 分セッション`;

  // Sprint 9: combo + fullclear stats for the bottom row of tiles.
  const maxComboValue = Math.max(0, Math.floor(stats.maxCombo ?? 0));
  const fullCleared =
    !isAborted && stats.roundsEntered >= MAX_ROUNDS_FOR_FULL_CLEAR;

  // Sprint 9: surface NewRecord state.
  const activeRecords = useMemo(
    () =>
      buildActiveRecords(newRecord, score, maxComboValue, Math.floor(result.elapsedSeconds)),
    [newRecord, score, maxComboValue, result.elapsedSeconds],
  );
  const badgeGroupAria = useMemo(() => buildBadgeGroupAriaLabel(activeRecords), [activeRecords]);

  // NextDifficultyHint logic: spec §3.7 / §5.5.
  const showNextHint =
    !isAborted &&
    judgement.shouldShowToast &&
    result.mode !== 'fixed';

  // Block double-click spamming the retry button.
  const retryGuardRef = useRef(false);
  const handleRetry = () => {
    if (retryGuardRef.current) return;
    retryGuardRef.current = true;
    onRetry();
  };

  // Sprint 8: streak inline element selection (unchanged).
  let streakInline: 'row-first' | 'row-incremented' | 'restart' | null = null;
  if (streakResult && !isAborted) {
    switch (streakResult.branch) {
      case 'first':
      case 'invalid':
        streakInline = 'row-first';
        break;
      case 'increment':
        streakInline = 'row-incremented';
        break;
      case 'restart':
        streakInline = 'restart';
        break;
      case 'sameDay':
      case 'aborted':
      default:
        streakInline = null;
        break;
    }
  }

  // Sprint 8/9/10: priority rule for the at-most-one overlay slot. Order:
  //   StreakMilestoneCelebration > LegendaryBadgeUnlockCelebration > NewRecordCelebration
  // (sprint-10/screens.md §7.1). Inline elements (NewRecordBadge,
  // StreakRow, BadgeUnlockToast, NextDifficultyHint) are unaffected and
  // can co-exist freely (§7.3).
  const showMilestoneCelebration =
    streakResult !== null &&
    streakResult !== undefined &&
    streakResult.milestone !== null &&
    !isAborted;

  // Sprint 10: the representative legendary badge for the overlay. Streak-
  // category legendaries (streak-30 / streak-100) are EXCLUDED because
  // StreakMilestoneCelebration already speaks for them (§4.3 / §6.6). We
  // pick the first eligible legendary in master-data order.
  const legendaryBadge: BadgeDef | null = useMemo(() => {
    if (isAborted) return null;
    if (!newlyUnlockedBadges || newlyUnlockedBadges.length === 0) return null;
    for (const b of newlyUnlockedBadges) {
      if (b.rarity === 'legendary' && b.category !== 'streak') return b;
    }
    return null;
  }, [isAborted, newlyUnlockedBadges]);

  const showLegendaryCelebration =
    legendaryBadge !== null && !showMilestoneCelebration;
  const showNewRecordCelebration =
    !isAborted &&
    activeRecords.length > 0 &&
    !showMilestoneCelebration &&
    !showLegendaryCelebration;

  // Representative new-record (sprint-9/screens.md §6.5):
  //   score > fastestClear > combo.
  // activeRecords is already in that priority order.
  const representative = showNewRecordCelebration ? activeRecords[0] ?? null : null;

  const milestoneValue = streakResult?.milestone ?? null;
  const handleMilestoneDone = useCallback(() => {
    if (milestoneValue !== null) {
      onMilestoneCelebrationDone?.(milestoneValue);
    }
  }, [milestoneValue, onMilestoneCelebrationDone]);

  // Hero badge slot:
  //   - 0 active records → undefined (no badge slot).
  //   - 1 active record  → the single pill, parent slot carries the
  //     status/aria-label.
  //   - 2-3 active records → no badge inside hero; the row below carries them.
  const heroBadge =
    activeRecords.length === 1 ? (
      <span
        className="gq-completed__hero-badge-group"
        role="status"
        aria-live="polite"
        aria-label={badgeGroupAria}
      >
        <NewRecordBadge variant={activeRecords[0]!.badgeVariant} />
      </span>
    ) : undefined;

  // fullCleared cell: 3 visual states (達成 / 未達 / 中断).
  const fullClearAria = isAborted
    ? '全クリア 集計なし'
    : fullCleared
      ? `全クリア 達成、全 ${MAX_ROUNDS_FOR_FULL_CLEAR} ラウンド、所要時間 ${spokenDuration(result.elapsedSeconds)}`
      : `全クリア 未達成、${stats.roundsEntered} ラウンドまで`;

  return (
    <main className="gq-completed" role="main" aria-labelledby="gq-completed-title">
      <div className="gq-completed__stack">
        <div className="gq-completed__header">
          <span
            className={`gq-completed__icon ${isAborted ? 'gq-completed__icon--aborted' : ''}`}
            aria-hidden="true"
          >
            {isAborted ? PAUSE_ICON : CHECK_ICON}
          </span>
          <h1 id="gq-completed-title" className="gq-completed__title" tabIndex={-1} ref={titleRef}>
            {title}
          </h1>
          <p className="gq-completed__subtitle">{subtitle}</p>
        </div>

        <ScoreHero score={score} badge={heroBadge} />

        {/* Sprint 9: when 2-3 records are simultaneously updated, display
            them in an independent row below the hero so they can never
            collide with the score number. */}
        {activeRecords.length >= 2 ? (
          <div
            className="gq-nr-row"
            role="status"
            aria-live="polite"
            aria-label={badgeGroupAria}
          >
            {activeRecords.map((r) => (
              <NewRecordBadge key={r.indicator} variant={r.badgeVariant} staticPresentation />
            ))}
          </div>
        ) : null}

        <section className="gq-completed__stats" aria-label="セッション統計">
          <StatTile
            label="所要時間"
            icon={TIME_ICON}
            value={elapsed}
            ariaLabel={`所要時間 ${spokenDuration(result.elapsedSeconds)}`}
          />
          <StatTile
            label="発見数"
            icon={TARGET_ICON}
            value={String(stats.found)}
            unit="個"
            ariaLabel={`発見数 ${stats.found} 個`}
          />
          <StatTile
            label="正答率"
            icon={PERCENT_ICON}
            value={isAborted ? null : accuracyPct === null ? null : String(accuracyPct)}
            unit={isAborted || accuracyPct === null ? undefined : '%'}
            ariaLabel={
              isAborted
                ? '正答率 集計なし'
                : accuracyPct === null
                  ? '正答率 集計なし'
                  : `正答率 ${accuracyPct} パーセント`
            }
          />
          <StatTile
            label="不正解"
            icon={X_ICON}
            value={String(stats.incorrect)}
            unit="回"
            ariaLabel={`不正解 ${stats.incorrect} 回`}
          />
          <StatTile
            label="最長コンボ"
            icon={<BoltIcon />}
            value={isAborted ? null : String(maxComboValue)}
            unit={isAborted ? undefined : '連続'}
            ariaLabel={
              isAborted
                ? '最長コンボ 集計なし'
                : `最長コンボ ${maxComboValue} 連続`
            }
          />
          {/* fullCleared StatTile uses a custom value for the achieved
              state (icon + label + sub) since it isn't a plain number.
              We still reuse StatTile for the non-achieved / aborted
              case to keep the grid uniform. */}
          {fullCleared ? (
            <div
              className="gq-tile gq-tile--fullclear-achieved"
              role="group"
              aria-label={fullClearAria}
            >
              <div className="gq-tile__head">
                <span className="gq-tile__icon" aria-hidden="true">
                  <CircleIcon />
                </span>
                <span className="gq-tile__label">全クリア</span>
              </div>
              <div className="gq-completed__fullclear-val">
                <span className="gq-completed__fullclear-icon" aria-hidden="true">
                  <TrophyIcon />
                </span>
                <span className="gq-completed__fullclear-content">
                  <span className="gq-completed__fullclear-label">達成</span>
                  <span className="gq-completed__fullclear-sub">
                    全 {MAX_ROUNDS_FOR_FULL_CLEAR} ラウンド / {elapsed}
                  </span>
                </span>
              </div>
            </div>
          ) : (
            <StatTile
              label="全クリア"
              icon={<CircleIcon />}
              value={null}
              ariaLabel={fullClearAria}
            />
          )}
        </section>

        {isAborted ? (
          <div className="gq-completed__notice" role="status" aria-live="polite">
            <span className="gq-completed__notice-icon" aria-hidden="true">
              {ALERT_ICON}
            </span>
            <span>途中で終わったため、前回比と次回難易度の判定はスキップしました。</span>
          </div>
        ) : previousScore !== null ? (
          <ComparisonRow current={score} previous={previousScore} />
        ) : (
          <p className="gq-completed__first-msg">初回セッションお疲れさまでした</p>
        )}

        {streakInline === 'row-first' ? (
          <StreakRow variant="firstDay" current={1} />
        ) : streakInline === 'row-incremented' && streakResult ? (
          <StreakRow variant="incremented" current={streakResult.displayedCurrent} />
        ) : streakInline === 'restart' && streakResult ? (
          <StreakRestartCard longest={streakResult.longestBefore} />
        ) : null}

        {/* Sprint 10: BadgeUnlockToast row(s). Sits between the streak
            inline elements and NextDifficultyHint per screens.md §5.3. */}
        {!isAborted &&
        newlyUnlockedBadges &&
        newlyUnlockedBadges.length > 0 &&
        onOpenBadges ? (
          <BadgeUnlockToastStack
            newlyUnlocked={newlyUnlockedBadges}
            onAggregatedActivate={onOpenBadges}
          />
        ) : null}

        {showNextHint ? (
          <NextDifficultyHint
            direction={judgement.direction}
            fromLevel={judgement.fromLevel}
            toLevel={judgement.toLevel}
            accuracy={judgement.accuracy}
          />
        ) : null}

        {/* Sprint 11: MiniContentCard. Sits between NextDifficultyHint
            (or BadgeUnlockToast when NextDifficultyHint is suppressed)
            and the action group, per screens.md §5.3. Always rendered
            when a content was selected — the App-level picker guarantees
            "必ず 1 件" via the fallback path. Story Ch1 / final-chapter
            get a 240ms delayed fade-in (§6.7) to give them presentation
            weight; everything else mounts in sync with the rest of the
            inline elements. */}
        {miniContent ? (
          <MiniContentCard
            content={miniContent}
            delayedFadeIn={
              miniContent.category === 'story' &&
              miniContent.chapter !== null &&
              (miniContent.chapter === 1 ||
                isFinalStoryChapter(miniContent) ||
                miniContent.chapter === STORY_TOTAL_CHAPTERS)
            }
            reducedMotion={reducedMotion}
          />
        ) : null}

        <div className="gq-completed__actions">
          <Button
            variant="primary"
            size="lg"
            block
            onClick={handleRetry}
            aria-label="同じ難易度でもう一度"
          >
            もう一度
          </Button>
          <div className="gq-completed__actions-row">
            <Button variant="secondary" size="lg" block onClick={onGoHome}>
              ホームに戻る
            </Button>
            <Button
              variant="secondary"
              size="lg"
              block
              onClick={onOpenProgress}
              aria-label="進捗を見る"
            >
              進捗を見る
            </Button>
          </div>
        </div>
      </div>

      {showNewRecordCelebration && representative ? (
        <NewRecordCelebration
          variant={representative.badgeVariant}
          newValue={representative.newValue}
          previousValue={representative.previousValue}
        />
      ) : null}

      {showLegendaryCelebration && legendaryBadge ? (
        <LegendaryBadgeUnlockCelebration def={legendaryBadge} />
      ) : null}

      {showMilestoneCelebration && milestoneValue !== null ? (
        <StreakMilestoneCelebration
          milestone={milestoneValue}
          onDone={handleMilestoneDone}
        />
      ) : null}
    </main>
  );
}

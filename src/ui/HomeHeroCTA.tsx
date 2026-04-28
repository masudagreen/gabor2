import { useId } from 'react';
import { Button } from './Button';
import { DifficultyMiniRow } from './DifficultyMiniRow';
import { TodayStatusChip } from './TodayStatusChip';
import { BellIcon } from './icons';
import { modeMeta } from '../modes';
import type { DifficultyLevel, DifficultyMode } from '../session/difficulty';
import type { GameMode } from '../storage/schema';
import './HomeHeroCTA.css';

export type HomeHeroCTAVariant = 'fresh' | 'untrained-today' | 'completed-today';

export type HomeHeroCTAProps = {
  variant: HomeHeroCTAVariant;
  /** Current difficulty selection (forwarded into the mini row). */
  mode: DifficultyMode;
  level: DifficultyLevel;
  onChangeDifficulty: (next: { mode: DifficultyMode; level: DifficultyLevel }) => void;
  onStart: () => void;
  /** When true, run the one-shot fade+scale animation on the TodayStatusChip
   *  (used right after Completed → Home transition). */
  animateChip?: boolean;
  /** Sprint 12: current game mode (A/B/C). Drives the DifficultyMiniRow's
   *  ModeBadge and the optional sub-text "・神経衰弱モード" hint. */
  gameMode?: GameMode;
  /** Sprint 14: when true, overlay the `from-reminder` decoration (chip +
   *  pulse + MicroNote). Shown for one launch only. */
  fromReminder?: boolean;
};

/** Per-variant copy table — keeps the JSX short and the mapping discoverable. */
const COPY: Record<HomeHeroCTAVariant, { title: string; sub: string; cta: string; secondary: boolean; ctaAria: string }> = {
  fresh: {
    title: 'はじめてのトレーニングを始めよう',
    sub: '3 分で OK・はじめの一歩を踏み出しましょう。',
    cta: 'トレーニングを始める',
    secondary: false,
    ctaAria: 'トレーニングを始める',
  },
  'untrained-today': {
    title: '今日のトレーニングを始めよう',
    sub: '3 分で OK・続けることが力になります。',
    cta: 'トレーニングを始める',
    secondary: false,
    ctaAria: 'トレーニングを始める',
  },
  'completed-today': {
    title: '今日のトレーニングは完了！',
    sub: 'お疲れさまでした。明日も続けましょう。',
    cta: 'もう一度やる',
    secondary: true,
    ctaAria: 'もう一度トレーニングをやる',
  },
};

/**
 * Sprint 5: the home-screen "hero" card that bundles today-status + tagline
 * + primary CTA + a difficulty quick-row. Replaces StartCard from Sprint
 * 1/2 but reuses Button and DifficultyMiniRow.
 *
 * Variants (components.md §HomeHeroCTA):
 *   - fresh             — first launch, no streak, untrained today (Primary CTA)
 *   - untrained-today   — has a streak, but not yet today    (Primary CTA)
 *   - completed-today   — today already done                  (Secondary CTA)
 *
 * The CTA flips to Secondary on completed-today by design — we don't want
 * a glowing primary button nagging the user to over-train.
 */
export function HomeHeroCTA({
  variant,
  mode,
  level,
  onChangeDifficulty,
  onStart,
  animateChip = false,
  gameMode = 'A',
  fromReminder = false,
}: HomeHeroCTAProps) {
  const titleId = useId();
  const copy = COPY[variant];
  const chipVariant = variant === 'completed-today' ? 'completed' : 'pending';
  // Sprint 12 §9.3: append a soft "・モード B 神経衰弱" hint so the user
  // sees which mode the CTA will start. Only when the mode != A (the
  // home-screen default copy already implies mode A).
  const subText =
    gameMode === 'A' ? copy.sub : `${copy.sub.replace(/。$/, '')}・${modeMeta(gameMode).name}モード`;
  return (
    <section
      className={`gq-hero${fromReminder ? ' gq-hero--from-reminder' : ''}`}
      role="region"
      aria-labelledby={titleId}
    >
      {fromReminder ? (
        <div className="gq-hero__reminder-chip" role="status" aria-live="polite" aria-atomic="true">
          <span className="gq-hero__reminder-chip-icon" aria-hidden="true">
            <BellIcon width={14} height={14} />
          </span>
          リマインダーから来ました。今日のトレーニングを始めましょう。
        </div>
      ) : null}

      <div className="gq-hero__status">
        <TodayStatusChip
          variant={chipVariant}
          animateIn={animateChip && chipVariant === 'completed'}
        />
      </div>

      <div className="gq-hero__text">
        <h2 id={titleId} className="gq-hero__title">
          {copy.title}
        </h2>
        <p className="gq-hero__sub">{subText}</p>
        {fromReminder ? (
          <p className="gq-hero__reminder-note">
            設定したリマインダーで開きました。今日のトレーニングを始めましょう。
          </p>
        ) : null}
      </div>

      <div className={fromReminder ? 'gq-hero__cta-wrap gq-hero__cta-wrap--pulsing' : 'gq-hero__cta-wrap'}>
        {fromReminder ? <span className="gq-hero__pulse" aria-hidden="true" /> : null}
        <Button
          variant={copy.secondary ? 'secondary' : 'primary'}
          size="lg"
          block
          onClick={onStart}
          aria-label={copy.ctaAria}
        >
          {copy.cta}
        </Button>
      </div>

      <DifficultyMiniRow
        mode={mode}
        level={level}
        onChangeDifficulty={onChangeDifficulty}
        gameMode={gameMode}
      />
    </section>
  );
}

/**
 * Sprint 12 — ModesScreen (`/modes`).
 *
 * Lets the user pick which game mode to play (A: ターゲット探し / B: 神経
 * 衰弱 / C: 仲間はずれ). One ModeCard per mode, each with its own Primary
 * Button "このモードで始める" that:
 *   1. updates `state.modes.currentMode` to the chosen mode
 *   2. routes through DistanceCard (Sprint 2 contract) → Training
 *
 * The screen is read-only otherwise: difficulty / session-time UIs live
 * elsewhere (DifficultyMiniRow on Home, RecordsScreen for ベスト記録).
 *
 * Sprint 12 §2 / §10. The `firstSeenAt` timestamp is set the first time
 * the user opens this screen — we use it to suppress the optional intro
 * Banner thereafter (Sprint 12 §2.5).
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { BackHeader } from '../ui/BackHeader';
import { Banner } from '../ui/Banner';
import { ModeCard } from '../ui/ModeCard';
import { MODE_ORDER } from '../modes';
import {
  ALL_DIFFICULTY_LEVELS,
  getDisplayedBestScore,
  type BestScoresAllModes,
  type GameMode,
  type StoredDifficulties,
  type StoredModes,
} from '../storage';
import './ModesScreen.css';

export type ModesScreenProps = {
  modes: StoredModes;
  difficulties: StoredDifficulties;
  bestScores: BestScoresAllModes;
  /** Tap "このモードで始める" → set currentMode and start. App-level
   *  handler routes through DistanceCard (Sprint 2 contract). */
  onStartMode: (mode: GameMode) => void;
  /** Back arrow / Esc / Backspace return to home. */
  onBack: () => void;
  /** Persist the first-seen timestamp (so we suppress the intro Banner
   *  after the user dismisses it once). Sprint 12 §2.5. */
  onFirstSeen: () => void;
  /** Optional StorageError banner from App. */
  banner?: ReactNode;
};

export function ModesScreen({
  modes,
  difficulties,
  bestScores,
  onStartMode,
  onBack,
  onFirstSeen,
  banner,
}: ModesScreenProps) {
  // Stamp `firstSeenAt` on mount when this is genuinely the first visit.
  // Once stamped, we suppress the intro Banner via local state so the
  // dismiss interaction in this session also has effect (without waiting
  // for a re-mount).
  const stampedRef = useRef(false);
  useEffect(() => {
    if (modes.firstSeenAt !== null) return;
    if (stampedRef.current) return;
    stampedRef.current = true;
    onFirstSeen();
  }, [modes.firstSeenAt, onFirstSeen]);

  const showIntroBanner = modes.firstSeenAt === null && !stampedRef.current;

  return (
    <main className="gq-modes" role="main">
      <BackHeader title="ゲームモード" onBack={onBack} />
      <div className="gq-modes__body">
        {banner ? <div className="gq-modes__banner">{banner}</div> : null}
        <div className="gq-modes__stack">
          {showIntroBanner ? (
            <Banner variant="info" onDismiss={onFirstSeen}>
              同じ進捗・ストリーク・バッジの仲間入り。気分で選んで OK。
            </Banner>
          ) : null}

          <header className="gq-modes__intro">
            <h2 className="gq-modes__heading">どのモードで遊ぶ？</h2>
            <p className="gq-modes__sub">どれを選んでも、進捗とストリークは共通です。</p>
          </header>

          {MODE_ORDER.map((m) => {
            const isCurrent = modes.currentMode === m;
            const perMode = bestScores[m];
            const best = getDisplayedBestScore(perMode);
            const allEmpty = ALL_DIFFICULTY_LEVELS.every(
              (lvl) =>
                perMode[lvl].score.value === null &&
                perMode[lvl].maxCombo.value === null &&
                perMode[lvl].fastestClear.seconds === null,
            );
            return (
              <ModeCard
                key={m}
                mode={m}
                difficulty={difficulties[m]}
                bestScore={best}
                allEmpty={allEmpty}
                isCurrent={isCurrent}
                onStart={() => onStartMode(m)}
              />
            );
          })}

          <p className="gq-modes__footer">
            どのモードでも 1 日 1 回で連続記録は伸びます。気分でどうぞ。
          </p>
        </div>
      </div>
    </main>
  );
}

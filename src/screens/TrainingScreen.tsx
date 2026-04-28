import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmModal } from '../ui/ConfirmModal';
import { GaborGrid } from '../ui/GaborGrid';
import { MemoryGrid } from '../ui/MemoryGrid';
import { OddOneOutGrid } from '../ui/OddOneOutGrid';
import { MicroContentInline } from '../ui/MicroContentInline';
import { ProgressBar } from '../ui/ProgressBar';
import { SessionHeader } from '../ui/SessionHeader';
import { TargetPreview } from '../ui/TargetPreview';
import { Toast, type ToastMessage } from '../ui/Toast';
import { useTimer } from '../hooks/useTimer';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  VIBE_CORRECT,
  VIBE_INCORRECT,
  VIBE_ROUND_CLEAR,
  VIBE_TIMER_END,
  vibrate,
} from '../hooks/useVibrate';
import {
  applyTargetTap,
  defaultRng,
  DEFAULT_SESSION_SECONDS,
  initialRound,
  nextRound,
} from '../session/session';
import {
  paramsForLevel,
  type DifficultyLevel,
  type DifficultyMode,
} from '../session/difficulty';
import type { CompletedSession, Patch, Round, SessionStats } from '../session/types';
import { pickForTraining, type StoredMiniContent } from '../miniContent/select';
import type { MiniContent } from '../miniContent/master';
import {
  buildModeBRound,
  computeModeBScore,
  flipBackPending,
  tapModeBCard,
  type ModeBRound,
} from '../modes/modeB';
import {
  buildModeCRound,
  computeModeCScore,
  tapModeCPatch,
  type ModeCRound,
} from '../modes/modeC';
import type { GameMode } from '../storage/schema';
import './TrainingScreen.css';

export type TrainingScreenProps = {
  /** Locked-in difficulty for this session (Sprint 2). */
  level: DifficultyLevel;
  /** The mode at the time the session started (echoed back in CompletedSession). */
  mode: DifficultyMode;
  /** Sprint 12: which game mode (A / B / C) to render. Defaults to 'A' so
   *  pre-Sprint-12 callers continue to get the original behaviour. */
  gameMode?: GameMode;
  onComplete: (result: CompletedSession) => void;
  totalSeconds?: number;
  /** Sprint 11: persisted miniContent slice. */
  miniContent?: StoredMiniContent;
};

/**
 * Training dispatcher. Sprint 12 introduces game-mode variants; mode A
 * keeps the original Sprint 1〜11 implementation unchanged.
 */
export function TrainingScreen(props: TrainingScreenProps) {
  const gameMode: GameMode = props.gameMode ?? 'A';
  if (gameMode === 'B') return <TrainingScreenModeB {...props} />;
  if (gameMode === 'C') return <TrainingScreenModeC {...props} />;
  return <TrainingScreenModeA {...props} />;
}

// ─── Round-transition timing (Sprint 11 §3.3, shared across modes) ──────────
const ROUND_CLEAR_DELAY_MS_PLAIN = 900;
const ROUND_CLEAR_DELAY_MS_WITH_MICRO = 2000;
const MICRO_FADE_IN_AT_MS = 600;
const MICRO_FADE_OUT_AT_MS = 1800;

function shouldShowMicroOnTransition(args: {
  fromRound: number;
  remainingSec: number;
  shownInSessionCount: number;
}): boolean {
  if (args.fromRound < 2) return false;
  if (args.remainingSec < 30) return false;
  if (args.shownInSessionCount >= 2) return false;
  return true;
}

// ═══════════════════════════════════════════════════════════════════════════
// Mode A — ターゲット探し (Sprint 1〜11 unchanged)
// ═══════════════════════════════════════════════════════════════════════════

function TrainingScreenModeA({
  level,
  mode,
  onComplete,
  totalSeconds = DEFAULT_SESSION_SECONDS,
  miniContent,
}: TrainingScreenProps) {
  const reducedMotion = useReducedMotion();

  const sessionLevelRef = useRef<DifficultyLevel>(level);
  const sessionModeRef = useRef<DifficultyMode>(mode);
  const params = useMemo(() => paramsForLevel(sessionLevelRef.current), []);
  const gaborOptions = useMemo(
    () => ({ cycles: params.cycles, contrast: params.contrast, sigma: params.sigma }),
    [params],
  );

  const rngRef = useRef(defaultRng());
  const [round, setRound] = useState<Round>(() => initialRound(rngRef.current));
  const [stats, setStats] = useState<SessionStats>({
    found: 0,
    incorrect: 0,
    roundsEntered: 1,
    roundsCleared: 0,
    maxCombo: 0,
  });
  const [incorrectFlashIds, setIncorrectFlashIds] = useState<ReadonlySet<number>>(new Set());
  const [gridEnabled, setGridEnabled] = useState(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const sessionFinishedRef = useRef(false);

  const currentComboRef = useRef(0);
  const shownContentIdsRef = useRef<string[]>([]);
  const [microContent, setMicroContent] = useState<MiniContent | null>(null);
  const [slotMode, setSlotMode] = useState<'preview' | 'transition'>('preview');

  const handleTimeUp = useCallback(() => {
    if (sessionFinishedRef.current) return;
    sessionFinishedRef.current = true;
    vibrate(VIBE_TIMER_END);
    onComplete({
      outcome: 'time-up',
      elapsedSeconds: totalSeconds,
      totalSeconds,
      stats: statsRef.current,
      level: sessionLevelRef.current,
      mode: sessionModeRef.current,
      gameMode: 'A',
      shownContentIds: shownContentIdsRef.current.slice(),
    });
  }, [onComplete, totalSeconds]);

  const timer = useTimer(totalSeconds, { autoStart: true, onExpire: handleTimeUp });

  const statsRef = useRef(stats);
  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  const toastIdRef = useRef(0);
  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'info', durationMs?: number) => {
      toastIdRef.current += 1;
      setToast({ id: toastIdRef.current, text, variant, durationMs });
    },
    [],
  );

  const warned30Ref = useRef(false);
  const warned10Ref = useRef(false);
  useEffect(() => {
    if (timer.remaining <= 30 && timer.remaining > 10 && !warned30Ref.current) {
      warned30Ref.current = true;
      showToast('残り 30 秒', 'warning', 1400);
    }
    if (timer.remaining <= 10 && !warned10Ref.current && timer.remaining > 0) {
      warned10Ref.current = true;
      showToast('あと 10 秒', 'warning', 1000);
    }
  }, [timer.remaining, showToast]);

  const roundTimersRef = useRef<number[]>([]);
  const clearRoundTimers = useCallback(() => {
    for (const t of roundTimersRef.current) {
      window.clearTimeout(t);
    }
    roundTimersRef.current = [];
  }, []);

  const handleTap = useCallback(
    (patch: Patch) => {
      if (!gridEnabled || sessionFinishedRef.current) return;
      if (patch.found) return;
      if (patch.isTarget) {
        const next = applyTargetTap(round, patch.id);
        setRound(next);
        currentComboRef.current += 1;
        const peak = currentComboRef.current;
        setStats((s) => ({
          ...s,
          found: s.found + 1,
          maxCombo: Math.max(s.maxCombo ?? 0, peak),
        }));
        vibrate(VIBE_CORRECT);
        if (next.remaining === 0) {
          setGridEnabled(false);
          setStats((s) => ({ ...s, roundsCleared: s.roundsCleared + 1 }));
          showToast('ラウンドクリア！', 'success', 1600);
          vibrate(VIBE_ROUND_CLEAR);

          const fromRound = round.index;
          const remainingSec = timer.remaining;
          const shownInSessionCount = shownContentIdsRef.current.length;
          const wantMicro = shouldShowMicroOnTransition({
            fromRound,
            remainingSec,
            shownInSessionCount,
          });
          let pickedMicro: MiniContent | null = null;
          if (wantMicro) {
            pickedMicro = pickForTraining({
              miniContent: miniContent ?? {
                recent: [],
                storyChapter: 0,
                lastShownAt: null,
              },
              sessionShown: shownContentIdsRef.current,
            });
            if (pickedMicro !== null) {
              shownContentIdsRef.current = shownContentIdsRef.current.concat(pickedMicro.id);
            }
          }

          setSlotMode('transition');

          if (pickedMicro !== null) {
            const t1 = window.setTimeout(() => {
              if (sessionFinishedRef.current) return;
              setMicroContent(pickedMicro);
            }, MICRO_FADE_IN_AT_MS);
            const t2 = window.setTimeout(() => {
              if (sessionFinishedRef.current) return;
              setMicroContent(null);
            }, MICRO_FADE_OUT_AT_MS);
            const t3 = window.setTimeout(() => {
              if (sessionFinishedRef.current) return;
              const newRound = nextRound(next, rngRef.current);
              setRound(newRound);
              setStats((s) => ({ ...s, roundsEntered: s.roundsEntered + 1 }));
              setGridEnabled(true);
              setSlotMode('preview');
            }, ROUND_CLEAR_DELAY_MS_WITH_MICRO);
            roundTimersRef.current.push(t1, t2, t3);
          } else {
            const delay = reducedMotion ? 400 : ROUND_CLEAR_DELAY_MS_PLAIN;
            const t = window.setTimeout(() => {
              if (sessionFinishedRef.current) return;
              const newRound = nextRound(next, rngRef.current);
              setRound(newRound);
              setStats((s) => ({ ...s, roundsEntered: s.roundsEntered + 1 }));
              setGridEnabled(true);
              setSlotMode('preview');
            }, delay);
            roundTimersRef.current.push(t);
          }
        }
      } else {
        currentComboRef.current = 0;
        setStats((s) => ({ ...s, incorrect: s.incorrect + 1 }));
        vibrate(VIBE_INCORRECT);
        setIncorrectFlashIds((prev) => {
          const nextSet = new Set(prev);
          nextSet.add(patch.id);
          return nextSet;
        });
        window.setTimeout(() => {
          setIncorrectFlashIds((prev) => {
            if (!prev.has(patch.id)) return prev;
            const nextSet = new Set(prev);
            nextSet.delete(patch.id);
            return nextSet;
          });
        }, 220);
      }
    },
    [gridEnabled, round, reducedMotion, showToast, timer.remaining, miniContent],
  );

  const handleAbortRequest = useCallback(() => {
    if (sessionFinishedRef.current) return;
    setConfirmOpen(true);
  }, []);
  const handleAbortCancel = useCallback(() => setConfirmOpen(false), []);
  const handleAbortConfirm = useCallback(() => {
    if (sessionFinishedRef.current) return;
    sessionFinishedRef.current = true;
    timer.stop();
    clearRoundTimers();
    setConfirmOpen(false);
    const elapsed = Math.max(0, totalSeconds - timer.remaining);
    onComplete({
      outcome: 'aborted',
      elapsedSeconds: elapsed,
      totalSeconds,
      stats: statsRef.current,
      level: sessionLevelRef.current,
      mode: sessionModeRef.current,
      gameMode: 'A',
      shownContentIds: shownContentIdsRef.current.slice(),
    });
  }, [timer, onComplete, totalSeconds, clearRoundTimers]);

  useEffect(() => {
    return () => clearRoundTimers();
  }, [clearRoundTimers]);

  useEffect(() => {
    const STATE_KEY = 'gq-training';
    window.history.pushState({ [STATE_KEY]: true }, '');
    const onPop = () => {
      if (sessionFinishedRef.current) return;
      window.history.pushState({ [STATE_KEY]: true }, '');
      setConfirmOpen(true);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const progressTone = useMemo<'accent' | 'warning' | 'danger'>(() => {
    if (timer.remaining <= 10) return 'danger';
    if (timer.remaining <= 30) return 'warning';
    return 'accent';
  }, [timer.remaining]);

  const showPreview = slotMode === 'preview';
  const showMicro = slotMode === 'transition' && microContent !== null;

  return (
    <div className="gq-training">
      <SessionHeader
        round={round.index}
        remainingSeconds={timer.remaining}
        remainingTargets={round.remaining}
        level={sessionLevelRef.current}
        mode={sessionModeRef.current}
        gameMode="A"
        onAbort={handleAbortRequest}
      />
      <ProgressBar
        value={timer.remaining}
        max={totalSeconds}
        tone={progressTone}
        ariaLabel="残り時間ゲージ"
      />
      <div className="gq-training__slot">
        {showPreview ? (
          <TargetPreview
            targetAngle={round.targetAngle}
            remaining={round.remaining}
            gaborOptions={gaborOptions}
          />
        ) : null}
        {showMicro && microContent ? (
          <MicroContentInline content={microContent} reducedMotion={reducedMotion} />
        ) : null}
      </div>
      <GaborGrid
        patches={round.patches}
        onTapPatch={handleTap}
        incorrectFlashIds={incorrectFlashIds}
        enabled={gridEnabled}
        gaborOptions={gaborOptions}
      />
      <Toast message={toast} />
      <ConfirmModal
        open={confirmOpen}
        title="セッションを中断しますか？"
        body="いま中断すると、このセッションは「未完了」として記録されます。"
        cancelLabel="続ける"
        confirmLabel="中断する"
        confirmTone="danger"
        onCancel={handleAbortCancel}
        onConfirm={handleAbortConfirm}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Mode B — 神経衰弱 (4×4 memory match)
// Score = pairsMatched * 10 + maxCombo * 5
// ═══════════════════════════════════════════════════════════════════════════

const MODE_B_FLIP_BACK_MS = 800;
const MODE_B_FLIP_BACK_REDUCED_MS = 200;

function TrainingScreenModeB({
  level,
  mode,
  onComplete,
  totalSeconds = DEFAULT_SESSION_SECONDS,
}: TrainingScreenProps) {
  const reducedMotion = useReducedMotion();
  const sessionLevelRef = useRef<DifficultyLevel>(level);
  const sessionModeRef = useRef<DifficultyMode>(mode);
  const params = useMemo(() => paramsForLevel(sessionLevelRef.current), []);
  const gaborOptions = useMemo(
    () => ({ cycles: params.cycles, contrast: params.contrast, sigma: params.sigma }),
    [params],
  );

  const rngRef = useRef(defaultRng());
  const [round, setRound] = useState<ModeBRound>(() => buildModeBRound(1, rngRef.current));
  const [stats, setStats] = useState<SessionStats>({
    found: 0,
    incorrect: 0,
    roundsEntered: 1,
    roundsCleared: 0,
    maxCombo: 0,
  });
  const [mismatchIds, setMismatchIds] = useState<ReadonlySet<number>>(new Set());
  const [gridEnabled, setGridEnabled] = useState(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const sessionFinishedRef = useRef(false);
  const currentComboRef = useRef(0);

  const handleTimeUp = useCallback(() => {
    if (sessionFinishedRef.current) return;
    sessionFinishedRef.current = true;
    vibrate(VIBE_TIMER_END);
    const score = computeModeBScore({
      pairsMatched: statsRef.current.found,
      maxCombo: statsRef.current.maxCombo ?? 0,
    });
    onComplete({
      outcome: 'time-up',
      elapsedSeconds: totalSeconds,
      totalSeconds,
      stats: { ...statsRef.current, score },
      level: sessionLevelRef.current,
      mode: sessionModeRef.current,
      gameMode: 'B',
      shownContentIds: [],
    });
  }, [onComplete, totalSeconds]);

  const timer = useTimer(totalSeconds, { autoStart: true, onExpire: handleTimeUp });
  const statsRef = useRef(stats);
  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  const toastIdRef = useRef(0);
  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'info', durationMs?: number) => {
      toastIdRef.current += 1;
      setToast({ id: toastIdRef.current, text, variant, durationMs });
    },
    [],
  );

  const warned30Ref = useRef(false);
  const warned10Ref = useRef(false);
  useEffect(() => {
    if (timer.remaining <= 30 && timer.remaining > 10 && !warned30Ref.current) {
      warned30Ref.current = true;
      showToast('残り 30 秒', 'warning', 1400);
    }
    if (timer.remaining <= 10 && !warned10Ref.current && timer.remaining > 0) {
      warned10Ref.current = true;
      showToast('あと 10 秒', 'warning', 1000);
    }
  }, [timer.remaining, showToast]);

  const roundTimersRef = useRef<number[]>([]);
  const clearRoundTimers = useCallback(() => {
    for (const t of roundTimersRef.current) {
      window.clearTimeout(t);
    }
    roundTimersRef.current = [];
  }, []);

  const pendingIds = useMemo(() => new Set(round.pending), [round.pending]);

  const handleTapCard = useCallback(
    (cardId: number) => {
      if (!gridEnabled || sessionFinishedRef.current) return;
      const r = tapModeBCard(round, cardId);
      if (r.outcome === 'noop') return;
      setRound(r.next);

      if (r.outcome === 'reveal') {
        return;
      }

      if (r.outcome === 'matched') {
        currentComboRef.current += 1;
        const peak = currentComboRef.current;
        vibrate(VIBE_CORRECT);
        setStats((s) => ({
          ...s,
          found: s.found + 1,
          maxCombo: Math.max(s.maxCombo ?? 0, peak),
        }));

        if (r.next.remainingPairs === 0) {
          setStats((s) => ({ ...s, roundsCleared: s.roundsCleared + 1 }));
          showToast('ラウンドクリア！', 'success', 1600);
          vibrate(VIBE_ROUND_CLEAR);
          setGridEnabled(false);
          const delay = reducedMotion ? 400 : ROUND_CLEAR_DELAY_MS_PLAIN;
          const t = window.setTimeout(() => {
            if (sessionFinishedRef.current) return;
            const nextIdx = r.next.index + 1;
            setRound(buildModeBRound(nextIdx, rngRef.current));
            setStats((s) => ({ ...s, roundsEntered: s.roundsEntered + 1 }));
            setGridEnabled(true);
          }, delay);
          roundTimersRef.current.push(t);
        }
        return;
      }

      // mismatch
      currentComboRef.current = 0;
      vibrate(VIBE_INCORRECT);
      setStats((s) => ({ ...s, incorrect: s.incorrect + 1 }));
      const flashSet = new Set(r.next.pending);
      setMismatchIds(flashSet);
      setGridEnabled(false);
      const delay = reducedMotion ? MODE_B_FLIP_BACK_REDUCED_MS : MODE_B_FLIP_BACK_MS;
      const t = window.setTimeout(() => {
        if (sessionFinishedRef.current) return;
        setRound((cur) => flipBackPending(cur));
        setMismatchIds(new Set());
        setGridEnabled(true);
      }, delay);
      roundTimersRef.current.push(t);
    },
    [gridEnabled, round, reducedMotion, showToast],
  );

  const handleAbortRequest = useCallback(() => {
    if (sessionFinishedRef.current) return;
    setConfirmOpen(true);
  }, []);
  const handleAbortCancel = useCallback(() => setConfirmOpen(false), []);
  const handleAbortConfirm = useCallback(() => {
    if (sessionFinishedRef.current) return;
    sessionFinishedRef.current = true;
    timer.stop();
    clearRoundTimers();
    setConfirmOpen(false);
    const elapsed = Math.max(0, totalSeconds - timer.remaining);
    const score = computeModeBScore({
      pairsMatched: statsRef.current.found,
      maxCombo: statsRef.current.maxCombo ?? 0,
    });
    onComplete({
      outcome: 'aborted',
      elapsedSeconds: elapsed,
      totalSeconds,
      stats: { ...statsRef.current, score },
      level: sessionLevelRef.current,
      mode: sessionModeRef.current,
      gameMode: 'B',
      shownContentIds: [],
    });
  }, [timer, onComplete, totalSeconds, clearRoundTimers]);

  useEffect(() => {
    return () => clearRoundTimers();
  }, [clearRoundTimers]);

  useEffect(() => {
    const STATE_KEY = 'gq-training';
    window.history.pushState({ [STATE_KEY]: true }, '');
    const onPop = () => {
      if (sessionFinishedRef.current) return;
      window.history.pushState({ [STATE_KEY]: true }, '');
      setConfirmOpen(true);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const progressTone = useMemo<'accent' | 'warning' | 'danger'>(() => {
    if (timer.remaining <= 10) return 'danger';
    if (timer.remaining <= 30) return 'warning';
    return 'accent';
  }, [timer.remaining]);

  return (
    <div className="gq-training">
      <SessionHeader
        round={round.index}
        remainingSeconds={timer.remaining}
        remainingTargets={round.remainingPairs}
        level={sessionLevelRef.current}
        mode={sessionModeRef.current}
        gameMode="B"
        onAbort={handleAbortRequest}
      />
      <ProgressBar
        value={timer.remaining}
        max={totalSeconds}
        tone={progressTone}
        ariaLabel="残り時間ゲージ"
      />
      <div className="gq-training__slot">
        <div className="gq-training__hint" role="status" aria-live="polite">
          神経衰弱：同じ向きのペアを揃えよう（残り {round.remainingPairs} ペア）
        </div>
      </div>
      <MemoryGrid
        cards={round.cards}
        onTapCard={handleTapCard}
        enabled={gridEnabled}
        pendingIds={pendingIds}
        mismatchIds={mismatchIds}
        gaborOptions={gaborOptions}
      />
      <Toast message={toast} />
      <ConfirmModal
        open={confirmOpen}
        title="セッションを中断しますか？"
        body="いま中断すると、このセッションは「未完了」として記録されます。"
        cancelLabel="続ける"
        confirmLabel="中断する"
        confirmTone="danger"
        onCancel={handleAbortCancel}
        onConfirm={handleAbortConfirm}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Mode C — 仲間はずれ (3×3 odd-one-out)
// Score = roundsCleared * 20 + maxCombo * 5
// ═══════════════════════════════════════════════════════════════════════════

function TrainingScreenModeC({
  level,
  mode,
  onComplete,
  totalSeconds = DEFAULT_SESSION_SECONDS,
}: TrainingScreenProps) {
  const reducedMotion = useReducedMotion();
  const sessionLevelRef = useRef<DifficultyLevel>(level);
  const sessionModeRef = useRef<DifficultyMode>(mode);
  const params = useMemo(() => paramsForLevel(sessionLevelRef.current), []);
  const gaborOptions = useMemo(
    () => ({ cycles: params.cycles, contrast: params.contrast, sigma: params.sigma }),
    [params],
  );

  const rngRef = useRef(defaultRng());
  const [round, setRound] = useState<ModeCRound>(() =>
    buildModeCRound(1, sessionLevelRef.current, rngRef.current),
  );
  const [stats, setStats] = useState<SessionStats>({
    found: 0,
    incorrect: 0,
    roundsEntered: 1,
    roundsCleared: 0,
    maxCombo: 0,
  });
  const [incorrectFlashIds, setIncorrectFlashIds] = useState<ReadonlySet<number>>(new Set());
  const [gridEnabled, setGridEnabled] = useState(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const sessionFinishedRef = useRef(false);
  const currentComboRef = useRef(0);

  const handleTimeUp = useCallback(() => {
    if (sessionFinishedRef.current) return;
    sessionFinishedRef.current = true;
    vibrate(VIBE_TIMER_END);
    const score = computeModeCScore({
      roundsCleared: statsRef.current.roundsCleared,
      maxCombo: statsRef.current.maxCombo ?? 0,
    });
    onComplete({
      outcome: 'time-up',
      elapsedSeconds: totalSeconds,
      totalSeconds,
      stats: { ...statsRef.current, score },
      level: sessionLevelRef.current,
      mode: sessionModeRef.current,
      gameMode: 'C',
      shownContentIds: [],
    });
  }, [onComplete, totalSeconds]);

  const timer = useTimer(totalSeconds, { autoStart: true, onExpire: handleTimeUp });
  const statsRef = useRef(stats);
  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  const toastIdRef = useRef(0);
  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'info', durationMs?: number) => {
      toastIdRef.current += 1;
      setToast({ id: toastIdRef.current, text, variant, durationMs });
    },
    [],
  );

  const warned30Ref = useRef(false);
  const warned10Ref = useRef(false);
  useEffect(() => {
    if (timer.remaining <= 30 && timer.remaining > 10 && !warned30Ref.current) {
      warned30Ref.current = true;
      showToast('残り 30 秒', 'warning', 1400);
    }
    if (timer.remaining <= 10 && !warned10Ref.current && timer.remaining > 0) {
      warned10Ref.current = true;
      showToast('あと 10 秒', 'warning', 1000);
    }
  }, [timer.remaining, showToast]);

  const roundTimersRef = useRef<number[]>([]);
  const clearRoundTimers = useCallback(() => {
    for (const t of roundTimersRef.current) {
      window.clearTimeout(t);
    }
    roundTimersRef.current = [];
  }, []);

  const handleTapPatch = useCallback(
    (patchId: number) => {
      if (!gridEnabled || sessionFinishedRef.current) return;
      const result = tapModeCPatch(round, patchId);
      if (result === 'noop') return;
      if (result === 'correct') {
        currentComboRef.current += 1;
        const peak = currentComboRef.current;
        vibrate(VIBE_CORRECT);
        setStats((s) => ({
          ...s,
          found: s.found + 1,
          roundsCleared: s.roundsCleared + 1,
          maxCombo: Math.max(s.maxCombo ?? 0, peak),
        }));
        showToast('正解！', 'success', 900);
        vibrate(VIBE_ROUND_CLEAR);
        setGridEnabled(false);
        const delay = reducedMotion ? 400 : ROUND_CLEAR_DELAY_MS_PLAIN;
        const t = window.setTimeout(() => {
          if (sessionFinishedRef.current) return;
          const nextIdx = round.index + 1;
          setRound(buildModeCRound(nextIdx, sessionLevelRef.current, rngRef.current));
          setStats((s) => ({ ...s, roundsEntered: s.roundsEntered + 1 }));
          setGridEnabled(true);
        }, delay);
        roundTimersRef.current.push(t);
        return;
      }
      // incorrect
      currentComboRef.current = 0;
      vibrate(VIBE_INCORRECT);
      setStats((s) => ({ ...s, incorrect: s.incorrect + 1 }));
      setIncorrectFlashIds((prev) => {
        const nextSet = new Set(prev);
        nextSet.add(patchId);
        return nextSet;
      });
      window.setTimeout(() => {
        setIncorrectFlashIds((prev) => {
          if (!prev.has(patchId)) return prev;
          const nextSet = new Set(prev);
          nextSet.delete(patchId);
          return nextSet;
        });
      }, 220);
    },
    [gridEnabled, round, reducedMotion, showToast],
  );

  const handleAbortRequest = useCallback(() => {
    if (sessionFinishedRef.current) return;
    setConfirmOpen(true);
  }, []);
  const handleAbortCancel = useCallback(() => setConfirmOpen(false), []);
  const handleAbortConfirm = useCallback(() => {
    if (sessionFinishedRef.current) return;
    sessionFinishedRef.current = true;
    timer.stop();
    clearRoundTimers();
    setConfirmOpen(false);
    const elapsed = Math.max(0, totalSeconds - timer.remaining);
    const score = computeModeCScore({
      roundsCleared: statsRef.current.roundsCleared,
      maxCombo: statsRef.current.maxCombo ?? 0,
    });
    onComplete({
      outcome: 'aborted',
      elapsedSeconds: elapsed,
      totalSeconds,
      stats: { ...statsRef.current, score },
      level: sessionLevelRef.current,
      mode: sessionModeRef.current,
      gameMode: 'C',
      shownContentIds: [],
    });
  }, [timer, onComplete, totalSeconds, clearRoundTimers]);

  useEffect(() => {
    return () => clearRoundTimers();
  }, [clearRoundTimers]);

  useEffect(() => {
    const STATE_KEY = 'gq-training';
    window.history.pushState({ [STATE_KEY]: true }, '');
    const onPop = () => {
      if (sessionFinishedRef.current) return;
      window.history.pushState({ [STATE_KEY]: true }, '');
      setConfirmOpen(true);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const progressTone = useMemo<'accent' | 'warning' | 'danger'>(() => {
    if (timer.remaining <= 10) return 'danger';
    if (timer.remaining <= 30) return 'warning';
    return 'accent';
  }, [timer.remaining]);

  return (
    <div className="gq-training">
      <SessionHeader
        round={round.index}
        remainingSeconds={timer.remaining}
        remainingTargets={1}
        level={sessionLevelRef.current}
        mode={sessionModeRef.current}
        gameMode="C"
        onAbort={handleAbortRequest}
      />
      <ProgressBar
        value={timer.remaining}
        max={totalSeconds}
        tone={progressTone}
        ariaLabel="残り時間ゲージ"
      />
      <div className="gq-training__slot">
        <div className="gq-training__hint" role="status" aria-live="polite">
          仲間はずれ：1 つだけ違うパッチを見つけてタップ（{stats.roundsCleared} ラウンド達成）
        </div>
      </div>
      <OddOneOutGrid
        patches={round.patches}
        onTapPatch={handleTapPatch}
        enabled={gridEnabled}
        incorrectFlashIds={incorrectFlashIds}
        gaborOptions={gaborOptions}
      />
      <Toast message={toast} />
      <ConfirmModal
        open={confirmOpen}
        title="セッションを中断しますか？"
        body="いま中断すると、このセッションは「未完了」として記録されます。"
        cancelLabel="続ける"
        confirmLabel="中断する"
        confirmTone="danger"
        onCancel={handleAbortCancel}
        onConfirm={handleAbortConfirm}
      />
    </div>
  );
}

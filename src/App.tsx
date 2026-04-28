import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AdScreen, type AdResolution } from './screens/AdScreen';
import { getAdProvider } from './ad/getAdProvider';
import type { AdProvider } from './ad/AdProvider';
import { BadgesScreen } from './screens/BadgesScreen';
import { CompletedScreen } from './screens/CompletedScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ModesScreen } from './screens/ModesScreen';
import {
  OnboardingScreen,
  type OnboardingExitReason,
} from './screens/OnboardingScreen';
import { PolicyContent } from './screens/PolicyContent';
import { ProgressScreen } from './screens/ProgressScreen';
import { RecordsScreen } from './screens/RecordsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TrainingScreen } from './screens/TrainingScreen';
import { Banner } from './ui/Banner';
import { DataResetConfirmModal } from './ui/DataResetConfirmModal';
import { DisclaimerCard } from './ui/DisclaimerCard';
import { DistanceCard } from './ui/DistanceCard';
import { InfoSheet } from './ui/InfoSheet';
import { NotificationPermissionPromptModal } from './ui/NotificationPermissionPromptModal';
import { Toast, type ToastMessage } from './ui/Toast';
import { AlertCircleIcon } from './ui/icons';
import { clear as storageClear, buildDefaultState } from './storage';
import type { StoredNotifications } from './storage';
import { usePersistentState } from './hooks/usePersistentState';
import { useNotificationPermission } from './hooks/useNotificationPermission';
import { useReminderScheduler } from './hooks/useReminderScheduler';
import { evaluateBadges } from './badges/evaluate';
import { BADGES_TOTAL, type BadgeDef } from './badges/master';
import {
  buildStoredSession,
  bumpAdTimer,
  consumeAdFlag,
  getDisplayedBestScore,
  isSameLocalDay,
  recordAdResult,
  updateBestScoresForLevel,
  type GameMode,
  type NewRecordFlags,
  type NewRecordPreviousValues,
} from './storage';
import {
  judgeNextDifficulty,
  type DifficultyLevel,
  type DifficultyMode,
  type DifficultyState,
  type JudgementResult,
} from './session/difficulty';
import {
  computeNextStreak,
  getDisplayedStreak,
  getZeroStreakSubText,
  selectStreakVariant,
  toLocalDateKey,
} from './session/streak';
import type { CompletedSession } from './session/types';
import {
  pickForCompletedTopLevel,
  pushRecent,
} from './miniContent/select';
import type { MiniContent } from './miniContent/master';

type Screen =
  | 'home'
  | 'training'
  | 'completed'
  | 'progress'
  | 'records'
  | 'badges'
  | 'modes'
  | 'settings'
  /** Sprint 15 — 起動時のフラグ消費フロー専用画面。Onboarding 完了後・
   *  Home 到達前に挟まれる。consumeAdFlag が走った瞬間に 'home' へ抜ける。 */
  | 'ad-placeholder';
type DistanceMode = 'intro' | 'preview' | null;
/** Sprint 13 — Settings から開く二次シート / 確認モーダル。
 *  null = 何も開いていない。Settings 画面の上に重なる。 */
type SettingsOverlay =
  | 'reset-confirm'
  | 'disclaimer'
  | 'policy'
  | null;

/**
 * Sprint 6 — onboarding overlay state.
 *
 * `null`               : not showing the onboarding (Home / Training / Completed visible).
 * `'first-launch'`     : initial mount detected `completedAt === null`. On exit
 *                        we WRITE `completedAt` (so the user is never asked
 *                        again on a fresh launch).
 * `'settings'`         : Sprint 13 re-display path (from settings). On exit we
 *                        only update `lastShownAt`; `completedAt` stays
 *                        whatever it already was. Sprint 6 ships this branch
 *                        as a callable-but-unused API per screens.md §5.3.
 */
type OnboardingMode = 'first-launch' | 'settings' | null;

/**
 * Top-level state machine.
 *
 * Sprint 5 changes (vs. Sprint 4):
 *   - 'entry' → 'home'. The new HomeScreen replaces EntryScreen +
 *     StartCard as the app's start surface. Same URL, same routing
 *     responsibilities — the screen state machine just renames the
 *     "before-training" state.
 *   - We carry an extra one-shot `chipAnimateIn` flag so HomeScreen can
 *     run the TodayStatusChip(completed) entrance animation exactly once
 *     after a successful Completed → Home transition (it doesn't fire on
 *     a fresh launch where today was already trained — that's by design,
 *     per components.md §HomeHeroCTA "completed-today バリアントの軽い演出").
 *
 * Sprint 4 logic preserved verbatim:
 *   - score capture, ベスト判定, lastPlayedRef-driven retry path,
 *     adTimer accumulation, lastDistanceShownAt suppression.
 */
export default function App() {
  const { state, setState, loadError, storageAvailable } = usePersistentState();

  // Sprint 12: the active per-mode difficulty drives the home / training
  // surfaces. We read `state.difficulties[currentMode]` rather than the
  // legacy single `difficulty`. `hasCompletedSession` stays mode-agnostic
  // (Sprint 8 / 12 §8 — streak / progress are mode-independent), but the
  // judgement (level promotion / accuracy) operates per-mode.
  const currentMode: GameMode = state.modes.currentMode;
  const currentDifficulty = state.difficulties[currentMode];
  const difficulty: DifficultyState = useMemo(
    () => ({
      mode: currentDifficulty.mode,
      level: currentDifficulty.level,
      hasCompletedSession: state.sessions.some(
        (s) => s.completed && s.gameMode === currentMode,
      ),
    }),
    [currentDifficulty.mode, currentDifficulty.level, state.sessions, currentMode],
  );

  /**
   * Sprint 15 — 起動時にフラグを検知して AdPlaceholder へ飛ばす（Home FCP 前）。
   * lazy initialiser で初回レンダリング前に評価することで、
   * Home → AdPlaceholder のフラッシュを防ぐ。
   *
   * Onboarding が必要な初回起動では Onboarding が画面を OWN するため、
   * ここでの `screen` 値はそもそも使われない（onboardingMode !== null の
   * とき早期 return）。Onboarding 完了後の再評価は handleOnboardingComplete
   * で行う。screens.md §4.5。
   */
  const [screen, setScreen] = useState<Screen>(() =>
    state.onboarding.completedAt !== null && state.adTimer.showAdOnNextLaunch
      ? 'ad-placeholder'
      : 'home',
  );

  /* ----- Sprint 6: onboarding overlay state ----- */
  // Initialised lazily from persisted state. If `completedAt === null` on
  // mount, we surface the OnboardingScreen BEFORE the Home FCP per
  // sprint-6/screens.md §1.1 ("ホームを一瞬出してから飛ばさない"). We use
  // useState's lazy initialiser so this runs before the first paint.
  const [onboardingMode, setOnboardingMode] = useState<OnboardingMode>(() =>
    state.onboarding.completedAt === null ? 'first-launch' : null,
  );

  // Side-effect on every mount of the OnboardingScreen: stamp lastShownAt.
  // (mount = onboardingMode flips from null → non-null.) Doing this in
  // App.tsx keeps OnboardingScreen pure — testable without storage.
  useEffect(() => {
    if (onboardingMode === null) return;
    setState((prev) => ({
      ...prev,
      onboarding: {
        ...prev.onboarding,
        lastShownAt: new Date().toISOString(),
      },
    }));
    // We deliberately omit setState from deps: it's stable from useCallback
    // and including it would re-fire on every state mutation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onboardingMode]);

  const handleOnboardingComplete = useCallback(
    (reason: OnboardingExitReason) => {
      // 'first-launch' path → write completedAt (and lastShownAt for symmetry).
      // 'settings' path (Sprint 13) → leave completedAt alone; lastShownAt
      // was already updated on mount above.
      const wasFromSettings = onboardingMode === 'settings';
      if (onboardingMode === 'first-launch') {
        const nowIso = new Date().toISOString();
        setState((prev) => ({
          ...prev,
          onboarding: {
            completedAt: prev.onboarding.completedAt ?? nowIso,
            lastShownAt: nowIso,
          },
        }));
      }
      // Suppress unused-arg lint: `reason` is currently informational only.
      // Future sprints (analytics) may distinguish 'start' vs 'skip'.
      void reason;
      setOnboardingMode(null);
      // Sprint 13: re-displaying from settings should land back on the
      // settings screen, not home. screens.md §3.6.1.
      if (wasFromSettings) {
        setScreen('settings');
        return;
      }
      // Sprint 15: first-launch / Onboarding 完了後に ad flag を再評価する
      // （screens.md §4.5：理論上 fresh start でフラグは立たないが、データ
      //  移行 / hand-edit などで立っている可能性に備えた防衛策）。
      if (state.adTimer.showAdOnNextLaunch) {
        setScreen('ad-placeholder');
      }
    },
    [onboardingMode, setState, state.adTimer.showAdOnNextLaunch],
  );

  /* ----- Sprint 13 — apply colorScheme to <html data-theme> ----- */
  // screens.md §3.5 / §7.2: カラーテーマだけは「次セッション待ち」の例外で
  // 即時反映する。CSS は global.css / tokens.css の prefers-color-scheme
  // 規約をベースに、`html[data-theme="…"]` で上書きできるよう拡張済み
  // （tokens.css に dark / light の手動上書きブロックを追加）。
  // "system" のときは属性自体を外して @media に従う。
  useEffect(() => {
    const root = document.documentElement;
    const v = state.settings.colorScheme;
    if (v === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', v);
    }
  }, [state.settings.colorScheme]);

  // Sprint 13 entry point: reopen the onboarding from the settings screen.
  // Exported on `window.__gaborquest` so Sprint 13 can call it without a
  // refactor; documented in docs/run.md. Sprint 6 itself never invokes this
  // (settings screen does not exist yet).
  const requestOnboardingReplay = useCallback(() => {
    setOnboardingMode('settings');
  }, []);
  useEffect(() => {
    type ApiHost = Window & {
      __gaborquest?: { replayOnboarding?: () => void };
    };
    const w = window as ApiHost;
    w.__gaborquest = w.__gaborquest ?? {};
    w.__gaborquest.replayOnboarding = requestOnboardingReplay;
    return () => {
      if (w.__gaborquest) {
        delete w.__gaborquest.replayOnboarding;
      }
    };
  }, [requestOnboardingReplay]);
  /* ----- Sprint 13 — settings screen overlays + toast ----- */
  const [settingsOverlay, setSettingsOverlay] = useState<SettingsOverlay>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  /* ----- Sprint 14 — notifications: permission, prompt, scheduler ----- */
  const { permission, requestPermission, refresh: refreshPermission } = useNotificationPermission();
  const [permissionModalOpen, setPermissionModalOpen] = useState(false);
  // Pending reminder kind to ON after a successful permission grant. Set
  // when SettingsScreen requests the prompt; consumed by handleAllow.
  const pendingReminderRef = useRef<'morning' | 'evening' | 'streakReminder' | null>(null);

  // URL `?from=reminder` detection. Read once at mount and on a custom
  // event dispatched by the Notification.onclick handler. We DON'T watch
  // popstate — the decoration is a one-shot per launch.
  const [fromReminder, setFromReminder] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const u = new URL(window.location.href);
      return u.searchParams.get('from') === 'reminder';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onFromReminder = () => {
      try {
        const u = new URL(window.location.href);
        if (u.searchParams.get('from') === 'reminder') {
          setFromReminder(true);
        }
      } catch {
        /* noop */
      }
    };
    window.addEventListener('gq-from-reminder', onFromReminder);
    window.addEventListener('popstate', onFromReminder);
    return () => {
      window.removeEventListener('gq-from-reminder', onFromReminder);
      window.removeEventListener('popstate', onFromReminder);
    };
  }, []);

  // Persist the live permission cache into state (UI flash suppression
  // hint). screens.md §6.2 / Evaluator Minor #3.
  useEffect(() => {
    setState((prev) => {
      if (prev.settings.notifications.permissionState === permission) return prev;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          notifications: {
            ...prev.settings.notifications,
            permissionState: permission,
          },
        },
      };
    });
  }, [permission, setState]);

  // Side-effect: if permission flips away from "granted" while any
  // reminder is enabled, force-disable them in state. The scheduler hook
  // also bails out, but disabling state is the user-facing source of
  // truth.
  useEffect(() => {
    if (permission === 'granted') return;
    setState((prev) => {
      const n = prev.settings.notifications;
      const anyOn =
        n.morning.enabled || n.evening.enabled || n.streakReminder.enabled;
      if (!anyOn) return prev;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          notifications: {
            ...n,
            morning: { ...n.morning, enabled: false },
            evening: { ...n.evening, enabled: false },
            streakReminder: { ...n.streakReminder, enabled: false },
          },
        },
      };
    });
  }, [permission, setState]);

  const handleChangeNotifications = useCallback(
    (next: StoredNotifications) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          notifications: next,
        },
      }));
    },
    [setState],
  );

  const handleRequestNotificationPrompt = useCallback(() => {
    if (permission === 'unsupported') return;
    if (permission === 'granted') return; // SettingsScreen handles directly
    if (permission === 'denied') return; // SettingsScreen handles via Banner
    setPermissionModalOpen(true);
  }, [permission]);

  const handlePermissionAllow = useCallback(async () => {
    const result = await requestPermission();
    setPermissionModalOpen(false);
    refreshPermission();
    if (result === 'granted') {
      // No automatic toggle ON: the user will tap the Toggle again. This
      // matches screens.md §10.1 "granted → モーダル閉じる、time-picker active 化"
      // — we just unblock; the next Toggle ON click immediately turns it on.
      // (SettingsScreen reads permission and routes the next tap directly.)
    }
    // denied / default → SettingsScreen reactively shows the Banner /
    // leaves the Toggle OFF. No additional state change needed here.
  }, [requestPermission, refreshPermission]);

  const handlePermissionCancel = useCallback(() => {
    setPermissionModalOpen(false);
    pendingReminderRef.current = null;
  }, []);

  // Mount the scheduler. It re-arms whenever any of the relevant inputs
  // change; clears all timers on unmount or when permission != granted.
  useReminderScheduler({
    notifications: state.settings.notifications,
    streakLastTrainedDate: state.streak.lastTrainedDate,
    permission,
  });

  const [activeSession, setActiveSession] = useState<{
    level: DifficultyLevel;
    mode: DifficultyMode;
  } | null>(null);
  const [lastResult, setLastResult] = useState<CompletedSession | null>(null);
  const [lastJudgement, setLastJudgement] = useState<JudgementResult | null>(null);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [lastPreviousScore, setLastPreviousScore] = useState<number | null>(null);
  /**
   * Sprint 9: replaces lastBestUpdate. Captures the per-indicator new
   * record flags + previous values produced by updateBestScoresForLevel.
   * Drives NewRecordBadge / NewRecordCelebration on CompletedScreen.
   * null = no indicator was updated (no badges, no overlay).
   */
  const [lastNewRecord, setLastNewRecord] = useState<{
    flags: NewRecordFlags;
    previous: NewRecordPreviousValues;
  } | null>(null);
  // Sprint 8: streak side-effect signals captured at session-completion time
  // and consumed by CompletedScreen.
  //   - branch: which transition was taken (used to pick StreakRow vs
  //             StreakRestartCard vs nothing)
  //   - milestone: the just-hit milestone (7/14/30/50/100/365), drives
  //                StreakMilestoneCelebration
  //   - displayedCurrent: the post-update streak value for StreakRow
  //   - longestBefore: the previous longest, used by StreakRestartCard for
  //                    its "B" wording variant
  const [lastStreakResult, setLastStreakResult] = useState<{
    branch: 'first' | 'increment' | 'sameDay' | 'restart' | 'aborted' | 'invalid';
    milestone: number | null;
    displayedCurrent: number;
    longestBefore: number;
  } | null>(null);
  // Sprint 10: list of badges that just unlocked from the last session, in
  // master-data order. Drives BadgeUnlockToast (inline, max 3 + aggregate)
  // and LegendaryBadgeUnlockCelebration (overlay, legendary non-streak only).
  const [lastNewlyUnlockedBadges, setLastNewlyUnlockedBadges] = useState<
    readonly BadgeDef[]
  >([]);
  // Sprint 11: mini content picked for the just-finished session's
  // Completed screen. null between sessions / before any session has
  // ended.
  const [lastMiniContent, setLastMiniContent] = useState<MiniContent | null>(
    null,
  );
  const [distanceMode, setDistanceMode] = useState<DistanceMode>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [trainingKey, setTrainingKey] = useState(0);

  // Sprint 5: a transient flag set right after the user returns from
  // CompletedScreen, so HomeScreen can run the chip's one-shot animation.
  // Cleared after the first paint via a key bump on HomeScreen, but the
  // simpler approach is to clear on the next non-trivial state change.
  const [chipAnimateIn, setChipAnimateIn] = useState(false);

  // Sprint 4: when the user taps "もう一度", we want to re-run the
  // session at the level they JUST played, not the post-judgement level.
  const lastPlayedRef = useRef<{ level: DifficultyLevel; mode: DifficultyMode } | null>(null);

  // Sprint 5: derived state for the home screen.
  const trainedToday = useMemo(() => {
    // "Today" = local-day. We re-use the Sprint 3 helper so the rule
    // matches lastDistanceShownAt and the future Sprint 8 streak logic.
    return state.sessions.some(
      (s) => s.completed && isSameLocalDay(s.endedAt),
    );
  }, [state.sessions]);

  // Sprint 12 §5.3: the home-side DifficultyMiniRow always edits the
  // CURRENT mode's difficulty. Other modes are untouched (per-mode storage).
  const handleChangeDifficulty = useCallback(
    (next: { mode: DifficultyMode; level: DifficultyLevel }) => {
      setState((prev) => {
        const m = prev.modes.currentMode;
        return {
          ...prev,
          difficulties: {
            ...prev.difficulties,
            [m]: {
              ...prev.difficulties[m],
              mode: next.mode,
              level: next.level,
              lastChangeAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [setState],
  );

  const beginTrainingAt = useCallback(
    (level: DifficultyLevel, mode: DifficultyMode) => {
      setLastResult(null);
      setLastJudgement(null);
      setLastScore(null);
      setLastPreviousScore(null);
      setLastNewRecord(null);
      setLastStreakResult(null);
      setLastNewlyUnlockedBadges([]);
      setLastMiniContent(null);
      setActiveSession({ level, mode });
      setTrainingKey((k) => k + 1);
      setScreen('training');
      setDistanceMode(null);
      setChipAnimateIn(false);
    },
    [],
  );

  const handleStartFromHome = useCallback(() => {
    if (!isSameLocalDay(state.settings.lastDistanceShownAt)) {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          lastDistanceShownAt: new Date().toISOString(),
        },
      }));
      setDistanceMode('intro');
      return;
    }
    beginTrainingAt(difficulty.level, difficulty.mode);
  }, [state.settings.lastDistanceShownAt, setState, beginTrainingAt, difficulty.level, difficulty.mode]);

  const handleDistanceCancel = useCallback(() => {
    setDistanceMode(null);
  }, []);

  const handleDistanceProceed = useCallback(() => {
    if (distanceMode === 'intro') {
      beginTrainingAt(difficulty.level, difficulty.mode);
    } else {
      setDistanceMode(null);
    }
  }, [distanceMode, beginTrainingAt, difficulty.level, difficulty.mode]);

  const handleSessionEnd = useCallback(
    (result: CompletedSession) => {
      const judgement = judgeNextDifficulty({
        state: { ...difficulty, level: result.level, mode: result.mode },
        outcome: result.outcome,
        found: result.stats.found,
        incorrect: result.stats.incorrect,
      });

      const now = new Date();
      const stored = buildStoredSession(result, now);
      const computedScore = stored.stats.score ?? 0;

      // Previous score: walk sessions[] from the end, find the most recent
      // *completed* session that has a score. screens.md §1.4 (Sprint 4):
      // up to 3 entries back, else "no previous".
      let previous: number | null = null;
      const sessions = state.sessions;
      let walked = 0;
      for (let i = sessions.length - 1; i >= 0 && walked < 3; i--) {
        const s = sessions[i];
        if (!s) continue;
        walked++;
        if (s.completed && typeof s.stats.score === 'number') {
          previous = s.stats.score;
          break;
        }
      }

      // Sprint 9: evaluate all 3 indicators against the per-level
      // bestScores hash. updateBestScoresForLevel returns the patched hash
      // (null if nothing changed) plus per-indicator flags + previous
      // values. The flags flow into CompletedScreen's NewRecordBadge /
      // NewRecordCelebration; the patch is folded into the persisted
      // state below.
      // Sprint 12: scope the comparison to the session's gameMode (A/B/C).
      // The patch returned by updateBestScoresForLevel is the FULL
      // BestScoresAllModes structure with only the (mode, level) cell
      // changed.
      const bestUpdate = updateBestScoresForLevel(
        state.bestScores,
        {
          gameMode: result.gameMode ?? 'A',
          level: result.level,
          score: computedScore,
          maxCombo: stored.stats.maxCombo ?? 0,
          fullCleared: stored.stats.fullCleared ?? false,
          elapsedSec: stored.stats.elapsedSec ?? stored.durationSec,
          completed: stored.completed,
          sessionId: stored.id,
        },
        now,
      );
      const newRecord =
        bestUpdate.flags.score !== null ||
        bestUpdate.flags.maxCombo !== null ||
        bestUpdate.flags.fastestClear !== null
          ? { flags: bestUpdate.flags, previous: bestUpdate.previous }
          : null;

      // Sprint 8: streak transition. computeNextStreak is pure — we capture
      // its result here so the Completed screen can render StreakRow /
      // StreakRestartCard / StreakMilestoneCelebration accordingly. The
      // `next` shape replaces state.streak below in the same setState batch
      // so persistence and UI hints stay in sync. Note we read longest from
      // the pre-update slice because StreakRestartCard needs the prior
      // record to surface in its "B" wording variant.
      const longestBefore = state.streak.longest;
      const streakResult = computeNextStreak({
        prev: state.streak,
        todayLocal: toLocalDateKey(now),
        completed: stored.completed,
      });

      setLastResult(result);
      setLastJudgement(judgement);
      setLastScore(computedScore);
      setLastPreviousScore(previous);
      setLastNewRecord(newRecord);
      setLastStreakResult({
        branch: streakResult.branch,
        milestone: streakResult.milestone,
        displayedCurrent: streakResult.next.current,
        longestBefore,
      });
      lastPlayedRef.current = { level: result.level, mode: result.mode };

      // Sprint 10: build the post-completion state and evaluate badges
      // against it. Predicates need to see the new session, the patched
      // best-scores, and the new streak — otherwise an unlock that fires
      // on streak-7 wouldn't trigger on the very session that hit day 7.
      const nextSessions = state.sessions.concat(stored);
      const nextBestScores = bestUpdate.patch !== null ? bestUpdate.patch : state.bestScores;
      const projectedState = {
        ...state,
        sessions: nextSessions,
        bestScores: nextBestScores,
        streak: streakResult.next,
      };
      const badgeEval = evaluateBadges(projectedState, stored);
      setLastNewlyUnlockedBadges(badgeEval.newlyUnlocked);

      // Sprint 11: pick the Completed-side mini content. The Training
      // side has already populated `result.shownContentIds` with anything
      // it displayed during round transitions. We seed the picker with
      // those ids so Completed never repeats them within the same
      // session (screens.md §4.3). For story progression we count the
      // number of ALREADY-completed sessions before this one (i.e. don't
      // include the current `stored` session — see §6.2 "3 セッション完走後").
      const completedSessionsBefore = state.sessions.filter(
        (s) => s.completed,
      ).length;
      const sessionShownForPick = result.shownContentIds ?? [];
      const completedPick = pickForCompletedTopLevel({
        miniContent: state.miniContent,
        sessionShown: sessionShownForPick,
        completedSessionsBefore,
        isAborted: !stored.completed,
      });
      setLastMiniContent(completedPick.content);

      setState((prev) => {
        const nextSessionsLocal = prev.sessions.concat(stored);
        const nextAd = bumpAdTimer(prev.adTimer, result.elapsedSeconds, now);

        // Sprint 12: judgement only updates the difficulty for the mode
        // the session was just played in. Other modes' difficulties are
        // untouched.
        const sessionMode: GameMode = result.gameMode ?? 'A';
        const prevPerMode = prev.difficulties[sessionMode];
        const advancingLevel = judgement.nextState.level !== prevPerMode.level;
        const accuracyToStore =
          result.outcome === 'time-up' ? judgement.accuracy : prevPerMode.lastSessionAccuracy;

        // Sprint 11: persist the mini content display history.
        //   - recent: push the picked content's id (FIFO, max 8).
        //   - storyChapter: +1 iff a story chapter was just shown.
        //   - lastShownAt: ISO of "now" so future sprints can throttle.
        const nextRecent = pushRecent(
          prev.miniContent.recent,
          completedPick.content.id,
        );
        const nextStoryChapter = completedPick.storyAdvanced
          ? prev.miniContent.storyChapter + 1
          : prev.miniContent.storyChapter;
        return {
          ...prev,
          sessions: nextSessionsLocal,
          difficulties: {
            ...prev.difficulties,
            [sessionMode]: {
              ...prevPerMode,
              mode: judgement.nextState.mode,
              level: judgement.nextState.level,
              lastSessionAccuracy: accuracyToStore,
              lastChangeAt: advancingLevel
                ? now.toISOString()
                : prevPerMode.lastChangeAt,
            },
          },
          adTimer: nextAd,
          bestScores: bestUpdate.patch !== null ? bestUpdate.patch : prev.bestScores,
          streak: streakResult.next,
          badges: {
            ...prev.badges,
            unlocked: badgeEval.unlocked,
          },
          miniContent: {
            recent: nextRecent,
            storyChapter: nextStoryChapter,
            lastShownAt: now.toISOString(),
          },
        };
      });

      setActiveSession(null);
      setScreen('completed');
    },
    [difficulty, state, setState],
  );

  /* ===================== Sprint 16 — AdScreen resolution ===================== */

  /**
   * AdScreen exit handler. Per sprint-16 screens.md §3 / §13.2:
   *
   *  - 'completed' (playing → completed): consumeAdFlag is invoked AND
   *    adLastResult is recorded. accumulatedSec / lastResetAt are
   *    preserved by consumeAdFlag for residue carry-over.
   *  - 'failed'   (load-failed)   : adLastResult only. The flag stays
   *    on so the next launch retries the ad. spec §機能13 直接対応.
   *  - 'timeout'  (load-timeout)  : same as 'failed'.
   *
   * No Toast / Banner — sprint-15 §7 silent-policy is preserved.
   * Section G's AdResultStatusRow is the single visible audit trail.
   */
  const handleAdResolve = useCallback(
    (result: AdResolution) => {
      const occurredAt = new Date();
      setState((prev) => {
        const adLastResult = recordAdResult(result, occurredAt);
        if (result === 'completed') {
          return {
            ...prev,
            adTimer: consumeAdFlag(prev.adTimer),
            adLastResult,
          };
        }
        return {
          ...prev,
          adLastResult,
        };
      });
      setScreen('home');
    },
    [setState],
  );

  /**
   * Sprint 16: a stable AdProvider instance per AdScreen mount. We
   * recreate the provider every time we re-enter the 'ad-placeholder'
   * screen so that a previous cancelled instance doesn't leak event
   * subscribers into the new mount. The useMemo dependency on
   * `screen === 'ad-placeholder'` keeps it stable for the duration of
   * one mount; exiting and re-entering produces a fresh provider.
   */
  const adProviderRef = useRef<AdProvider | null>(null);
  if (screen === 'ad-placeholder' && adProviderRef.current === null) {
    adProviderRef.current = getAdProvider();
  } else if (screen !== 'ad-placeholder' && adProviderRef.current !== null) {
    // Drop the reference once we leave so a future entry constructs
    // a fresh provider. The provider's own cancel() was already
    // invoked by AdScreen's useEffect cleanup on unmount.
    adProviderRef.current = null;
  }

  // Sprint 15 — Section G「テスト用：今すぐフラグを立てる」
  // ConfirmModal 経由でユーザーが確認後、フラグを立てる。screens.md §6.4.2。
  const handleSetAdFlagForTest = useCallback(() => {
    const now = new Date();
    setState((prev) => ({
      ...prev,
      adTimer: {
        ...prev.adTimer,
        showAdOnNextLaunch: true,
        lastResetAt: now.toISOString(),
      },
    }));
    setToast({
      id: Date.now(),
      text: '次回起動時に広告 placeholder が表示されます。',
      variant: 'info',
      durationMs: 5000,
    });
  }, [setState]);

  // Sprint 15 — Section G「テスト用：累積をリセット」
  // ConfirmModal 経由でユーザーが確認後、累積秒・フラグ・最終リセットを
  // 完全に初期化する。screens.md §6.4.3。
  const handleResetAdTimerForTest = useCallback(() => {
    setState((prev) => ({
      ...prev,
      adTimer: {
        accumulatedSec: 0,
        showAdOnNextLaunch: false,
        lastResetAt: null,
      },
    }));
    setToast({
      id: Date.now(),
      text: '広告タイマーをリセットしました。',
      variant: 'info',
      durationMs: 5000,
    });
  }, [setState]);

  /* ----- Sprint 16 — Section G ad-sim test actions (extension) ----- */

  /**
   * Test action: force the next AdScreen mount to take the load-failed
   * path. Persisted via localStorage so it survives a reload (the
   * canonical e2e path: set → restart → AdScreen reads localStorage at
   * construction time). Cleared by the dedicated "クリア" action below.
   *
   * The implementation is gated on `typeof window !== 'undefined'` so a
   * (hypothetical) SSR build doesn't blow up; production callers are
   * always client-side.
   */
  const handleSetAdSimFail = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('gaborquest:adsim', 'fail');
      } catch {
        /* swallow */
      }
    }
    setToast({
      id: Date.now(),
      text: '次回ロードを失敗に設定しました。',
      variant: 'info',
      durationMs: 5000,
    });
  }, []);

  const handleSetAdSimTimeout = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('gaborquest:adsim', 'timeout');
      } catch {
        /* swallow */
      }
    }
    setToast({
      id: Date.now(),
      text: '次回ロードをタイムアウトに設定しました。',
      variant: 'info',
      durationMs: 5000,
    });
  }, []);

  const handleSetAdSimSlow = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('gaborquest:adsim', 'slow');
      } catch {
        /* swallow */
      }
    }
    setToast({
      id: Date.now(),
      text: '次回ロードを低速に設定しました。',
      variant: 'info',
      durationMs: 5000,
    });
  }, []);

  /** No ConfirmModal — sprint-16 §7.5.4: clearing is non-destructive. */
  const handleClearAdSim = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem('gaborquest:adsim');
      } catch {
        /* swallow */
      }
    }
    setToast({
      id: Date.now(),
      text: 'シミュレーション設定をクリアしました。',
      variant: 'info',
      durationMs: 3000,
    });
  }, []);

  // Sprint 15 — Section G「開発者モード OFF」
  // localStorage と URL クエリ両方を片付けて、Section G を非表示にする。
  // ConfirmModal は出さない（破壊的でない、screens.md §6.4.4）。
  // 実体（localStorage / URL 操作）は SettingsScreen 内で disableDevMode() を呼んだ後に
  // この toast だけを設定する形にしてもよいが、副作用を一箇所にまとめるため
  // 親側で toast だけ担当する。disableDevMode は SettingsScreen が呼ぶ。
  const handleDevModeOffToast = useCallback(() => {
    setToast({
      id: Date.now(),
      text: '開発者モードをオフにしました。',
      variant: 'info',
      durationMs: 3000,
    });
  }, []);

  /* =============================================================================== */

  // Sprint 5: returning to Home from Completed. If today is now considered
  // "trained", we want HomeScreen to play the TodayStatusChip animation
  // exactly once. We do NOT re-trigger this on a fresh launch.
  const handleGoHome = useCallback(() => {
    setLastResult(null);
    setLastJudgement(null);
    setLastScore(null);
    setLastPreviousScore(null);
    setLastNewRecord(null);
    setLastStreakResult(null);
    setLastNewlyUnlockedBadges([]);
    setLastMiniContent(null);
    lastPlayedRef.current = null;
    setChipAnimateIn(true);
    setScreen('home');
  }, []);

  const handleRetry = useCallback(() => {
    const played = lastPlayedRef.current;
    if (!played) {
      beginTrainingAt(difficulty.level, difficulty.mode);
      return;
    }
    beginTrainingAt(played.level, played.mode);
  }, [beginTrainingAt, difficulty.level, difficulty.mode]);

  // Sprint 7: open / leave the progress dashboard.
  const handleOpenProgress = useCallback(() => {
    setScreen('progress');
  }, []);

  // Sprint 9: open / leave the records list. Symmetric with progress —
  // both are read-only side trips that BackHeader returns to Home.
  const handleOpenRecords = useCallback(() => {
    setScreen('records');
  }, []);
  const handleRecordsBack = useCallback(() => {
    setScreen('home');
  }, []);

  // Sprint 12: modes screen navigation. Selecting a card sets the
  // currentMode and routes through the existing DistanceCard path
  // (Sprint 2 contract) before landing on Training.
  const handleOpenModes = useCallback(() => {
    setScreen('modes');
  }, []);
  const handleModesBack = useCallback(() => {
    setScreen('home');
  }, []);
  const handleModesFirstSeen = useCallback(() => {
    setState((prev) => {
      if (prev.modes.firstSeenAt !== null) return prev;
      return {
        ...prev,
        modes: {
          ...prev.modes,
          firstSeenAt: new Date().toISOString(),
        },
      };
    });
  }, [setState]);
  const handleStartMode = useCallback(
    (m: GameMode) => {
      setState((prev) =>
        prev.modes.currentMode === m
          ? prev
          : {
              ...prev,
              modes: { ...prev.modes, currentMode: m },
            },
      );
      setScreen('home');
      // Defer so HomeScreen mounts before DistanceCard takes over (matches
      // ProgressScreen → handleProgressStartTraining handoff pattern).
      queueMicrotask(() => {
        handleStartFromHome();
      });
    },
    [setState, handleStartFromHome],
  );

  // Sprint 10: badges screen navigation (read-only side trip from Home).
  const handleOpenBadges = useCallback(() => {
    setScreen('badges');
  }, []);
  const handleBadgesBack = useCallback(() => {
    setScreen('home');
  }, []);
  // Mark BadgesScreen as "seen" — writes lastSeenAt = now and persists.
  // BadgesScreen invokes this exactly once on mount per screens.md §8.8.
  const handleMarkBadgesSeen = useCallback(() => {
    setState((prev) => ({
      ...prev,
      badges: {
        ...prev.badges,
        lastSeenAt: new Date().toISOString(),
      },
    }));
  }, [setState]);
  // Aggregated-card "+N more" handler from CompletedScreen → BadgeUnlockToast.
  // Closes the Completed screen and lands on BadgesScreen so the user can
  // see all newly-unlocked badges. The Completed-screen state stays in
  // memory; if the user comes back via Home, they get a fresh Home (not
  // the Completed they left).
  const handleViewBadgesFromCompleted = useCallback(() => {
    setLastNewlyUnlockedBadges([]);
    setLastMiniContent(null);
    lastPlayedRef.current = null;
    setChipAnimateIn(true);
    setScreen('badges');
  }, []);

  // Sprint 7: BackHeader returns to Home. We don't reset session-related
  // refs here because progress is a read-only side trip; if the user came
  // from Completed → Progress, we still want to send them back to Home
  // (matching the BackHeader "ホームに戻る" aria-label).
  const handleProgressBack = useCallback(() => {
    setScreen('home');
  }, []);

  // Sprint 7: EmptyState CTA from ProgressScreen. Same as the Home CTA —
  // we route through the DistanceCard intro on the first session of the
  // day so the recommended-distance message is honoured.
  const handleProgressStartTraining = useCallback(() => {
    setScreen('home');
    // Defer the Home-side start so the screen mount has a chance to land
    // its initial focus before DistanceCard takes over.
    queueMicrotask(() => {
      handleStartFromHome();
    });
  }, [handleStartFromHome]);

  /* ===================== Sprint 13 — Settings ===================== */

  const handleOpenSettings = useCallback(() => {
    setSettingsOverlay(null);
    setScreen('settings');
  }, []);

  const handleSettingsBack = useCallback(() => {
    setSettingsOverlay(null);
    setScreen('home');
  }, []);

  // Section B: SegmentedControl の選択値（180 / 300 / 600）を
  // `state.modes.durationsSec[currentMode]` に反映。screens.md §3.3.1
  // 通り、`state.settings.sessionDurationSec` ではなくモード A 経由。
  const handleChangeSessionDuration = useCallback(
    (sec: number) => {
      setState((prev) => {
        const m = prev.modes.currentMode;
        if (prev.modes.durationsSec[m] === sec) return prev;
        return {
          ...prev,
          modes: {
            ...prev.modes,
            durationsSec: {
              ...prev.modes.durationsSec,
              [m]: sec,
            },
          },
        };
      });
    },
    [setState],
  );

  // Section C / D：効果音 / 触覚 / カラーテーマの即時保存。Toggle と
  // SegmentedControl の onChange からそのまま渡る。
  const handleChangeSettings = useCallback(
    (patch: Partial<typeof state.settings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
    },
    [setState, state.settings],
  );

  // Section E：使い方を見直す → /onboarding?from=settings 相当。
  // Sprint 6 の OnboardingScreen を再利用、completedAt は上書きしない。
  const handleOpenOnboardingFromSettings = useCallback(() => {
    setOnboardingMode('settings');
  }, []);

  // Section E：医療免責 / プライバシーポリシーのシート開閉。
  const handleOpenDisclaimer = useCallback(() => setSettingsOverlay('disclaimer'), []);
  const handleOpenPolicy = useCallback(() => setSettingsOverlay('policy'), []);
  const handleCloseOverlay = useCallback(() => {
    setSettingsOverlay(null);
    setResetError(null);
  }, []);

  // Section F：データリセット二段（押下 → 確認 → 実行）。
  const handleOpenResetConfirm = useCallback(() => {
    setResetError(null);
    setSettingsOverlay('reset-confirm');
  }, []);

  // 確認後の実行：storage.clear() → mergeWithDefaults → Home へ → Toast。
  // 失敗時はモーダル内にエラー表示し、再試行可能（screens.md §5.3）。
  const handleConfirmReset = useCallback(() => {
    const ok = storageClear();
    if (!ok) {
      setResetError('リセットに失敗しました。再度お試しください。');
      return;
    }
    // 全 state を defaults に戻す。usePersistentState は state の変化で
    // 自動的に save() が走るため、すぐに新しい defaults が永続化される。
    const fresh = buildDefaultState();
    setState(fresh);
    setSettingsOverlay(null);
    setResetError(null);
    setBannerDismissed(false);
    // Home に遷移し、5 秒トースト。screens.md §5.3。
    setScreen('home');
    setToast({
      id: Date.now(),
      text: 'すべての記録をリセットしました。',
      variant: 'info',
      durationMs: 5000,
    });
    // セッション関連の派生 state もクリア（Completed 残骸の混入防止）。
    setLastResult(null);
    setLastJudgement(null);
    setLastScore(null);
    setLastPreviousScore(null);
    setLastNewRecord(null);
    setLastStreakResult(null);
    setLastNewlyUnlockedBadges([]);
    setLastMiniContent(null);
    setActiveSession(null);
    setDistanceMode(null);
    lastPlayedRef.current = null;
    setChipAnimateIn(false);
    // リセット後は completedAt = null になっているため、次回起動時に
    // オンボーディングが再表示される。ただし**今この瞬間**は再表示しない
    // （ユーザーは設定画面から戻ったばかりで、オンボーディングに飛ばすのは
    // 過剰）。screens.md §7.4 の趣旨は「次回起動時に再表示」。
  }, [setState]);

  // Section F の削除リスト（動的）— 実数を本文に表示する（screens.md §6.1）。
  const resetItems = useMemo<readonly ReactNode[]>(() => {
    const completedSessions = state.sessions.filter((s) => s.completed).length;
    const totalSessions = state.sessions.length;
    const sessionLabel =
      totalSessions === 0
        ? 'セッション履歴'
        : `セッション履歴（${totalSessions} セッション${
            completedSessions !== totalSessions ? `／うち完走 ${completedSessions}` : ''
          }）`;
    const streakLabel =
      state.streak.current > 0
        ? `連続記録（現在 ${state.streak.current} 日）`
        : '連続記録';
    const badgesUnlockedCnt = Object.keys(state.badges.unlocked).length;
    const badgeLabel =
      badgesUnlockedCnt > 0
        ? `取得済みバッジ（${badgesUnlockedCnt} 個）`
        : '取得済みバッジ';
    const diff = state.difficulties[state.modes.currentMode];
    const diffLabel = `難易度設定（モード ${state.modes.currentMode}：Lv ${diff.level} ${
      diff.mode === 'auto' ? '自動' : '固定'
    }）`;
    return [
      sessionLabel,
      streakLabel,
      'ベスト記録（全モード × 全難易度）',
      badgeLabel,
      diffLabel,
      '設定値（カラーテーマ・効果音・触覚・セッション時間）',
      'オンボーディング完了状態（次回起動時に再表示されます）',
    ];
  }, [
    state.sessions,
    state.streak.current,
    state.badges.unlocked,
    state.difficulties,
    state.modes.currentMode,
  ]);

  /* ===================== /Sprint 13 ===================== */

  const showBanner = screen === 'home' && loadError !== null && !bannerDismissed;
  const bannerCopy =
    loadError === 'unavailable'
      ? {
          title: 'この環境では記録を保存できません',
          body: 'プライベートブラウジングをオフにすると保存できます。今回の記録は端末を閉じると失われます。',
        }
      : {
          title: '保存データを読み込めませんでした',
          body: 'これまでの記録は復元できません。新しい記録は保存されます。',
        };
  const effectiveCopy = !storageAvailable
    ? {
        title: 'この環境では記録を保存できません',
        body: 'プライベートブラウジングをオフにすると保存できます。今回の記録は端末を閉じると失われます。',
      }
    : bannerCopy;

  // Sprint 8: home-side display value. We re-derive it on every render
  // rather than storing a "current display" in state — the value depends
  // on `now` (when the user opens the app two days after their last
  // session, the displayed streak should be 0 even though state.streak
  // still records 7). useMemo just nips redundant work; correctness
  // doesn't depend on it.
  // Note: we DO NOT memoise on `new Date()` directly — we rely on the
  // fact that React renders synchronously when the user navigates back
  // to Home, which is the only time the value matters. A cross-day
  // background tick would still leave the page showing the old value
  // until the user interacted; we accept that since the home screen is
  // re-rendered when the user opens the app from background (visibility
  // change in browsers refires the render cycle).
  const homeNow = useMemo(() => new Date(), [
    // Re-evaluate when the user transitions back to home (chipAnimateIn
    // flips on after Completed → Home) or when the persisted streak
    // mutates. Both cover the relevant cases without polling.
    chipAnimateIn,
    state.streak.lastTrainedDate,
    state.streak.current,
    state.streak.lastMilestoneSeenAt,
  ]);
  const streakDisplayed = useMemo(
    () => getDisplayedStreak(state, homeNow),
    [state, homeNow],
  );
  const streakHomeVariant = useMemo(
    () => selectStreakVariant(state, homeNow),
    [state, homeNow],
  );
  const streakZeroSubText = useMemo(
    () => getZeroStreakSubText(state),
    [state],
  );
  const totalSessions = state.sessions.length;
  // Sprint 9 / 12: HomeMicroStat shows the highest score across all 5
  // difficulty levels for the CURRENT mode (Sprint 12 §9.2). Other modes'
  // bests live in the RecordsScreen tabs.
  const bestScoreValue = useMemo(
    () => getDisplayedBestScore(state.bestScores[currentMode]),
    [state.bestScores, currentMode],
  );
  // Sprint 10: count of unlocked badges, used by Home's "実績" tile aria-label.
  const badgesUnlockedCount = useMemo(
    () => Object.keys(state.badges.unlocked).length,
    [state.badges.unlocked],
  );

  // Sprint 8: persist `lastMilestoneSeenAt` once StreakMilestoneCelebration
  // finishes its animation. Done as a stable callback so the celebration
  // component's useEffect doesn't re-fire on every render.
  const handleMilestoneCelebrationDone = useCallback(
    (milestone: number) => {
      setState((prev) => {
        // Defensive: if the user has already trained on a later day (so
        // lastMilestoneSeenAt was reset by computeNextStreak), don't put
        // this stale value back.
        if (prev.streak.lastMilestoneSeenAt === milestone) return prev;
        return {
          ...prev,
          streak: {
            ...prev.streak,
            lastMilestoneSeenAt: milestone,
          },
        };
      });
    },
    [setState],
  );

  // Sprint 6: when onboarding is active, it OWNS the viewport. We stop
  // rendering Home / Training / Completed underneath because (a) there is
  // no value in painting them and (b) DistanceCard etc. share the same
  // overlay z-stack and we don't want them flashing during the
  // onboarding flow.
  if (onboardingMode !== null) {
    return (
      <div className="app-frame">
        <OnboardingScreen
          from={onboardingMode}
          onComplete={handleOnboardingComplete}
        />
      </div>
    );
  }

  // Sprint 16 — AdScreen は「ホーム到達前のゲート」として
  // フルスクリーン表示する。Home / Banner / DistanceCard 等を裏で
  // レンダリングしないことで、フラッシュや z-stack 競合を避ける。
  // 6 状態（pre-roll / loading / loading-slow / playing / completed /
  // load-failed / load-timeout）の状態機械は AdScreen 内で完結し、
  // 結果は handleAdResolve で受け取って consumeAdFlag / 記録を分岐する。
  if (screen === 'ad-placeholder' && adProviderRef.current !== null) {
    return (
      <div className="app-frame">
        <AdScreen
          provider={adProviderRef.current}
          onResolve={handleAdResolve}
        />
      </div>
    );
  }

  return (
    <div className="app-frame">
      {screen === 'home' && (
        <HomeScreen
          trainedToday={trainedToday}
          streakCurrent={streakDisplayed}
          streakVariant={streakHomeVariant}
          streakZeroSubText={streakZeroSubText}
          bestScore={bestScoreValue}
          totalSessions={totalSessions}
          mode={difficulty.mode}
          level={difficulty.level}
          onChangeDifficulty={handleChangeDifficulty}
          onStart={handleStartFromHome}
          onOpenProgress={handleOpenProgress}
          onOpenRecords={handleOpenRecords}
          onOpenBadges={handleOpenBadges}
          onOpenModes={handleOpenModes}
          onOpenSettings={handleOpenSettings}
          gameMode={currentMode}
          badgesUnlockedCount={badgesUnlockedCount}
          badgesTotalCount={BADGES_TOTAL}
          animateChipIn={chipAnimateIn}
          fromReminder={fromReminder}
          banner={
            showBanner ? (
              <Banner
                variant="warning"
                title={effectiveCopy.title}
                onDismiss={() => setBannerDismissed(true)}
              >
                {effectiveCopy.body}
              </Banner>
            ) : null
          }
        />
      )}
      {screen === 'training' && activeSession && (
        <TrainingScreen
          key={trainingKey}
          level={activeSession.level}
          mode={activeSession.mode}
          gameMode={currentMode}
          onComplete={handleSessionEnd}
          miniContent={state.miniContent}
        />
      )}
      {screen === 'completed' && lastResult && lastJudgement && lastScore !== null && (
        <CompletedScreen
          result={lastResult}
          judgement={lastJudgement}
          score={lastScore}
          previousScore={lastPreviousScore}
          newRecord={lastNewRecord}
          streakResult={lastStreakResult}
          newlyUnlockedBadges={lastNewlyUnlockedBadges}
          miniContent={lastMiniContent ?? undefined}
          onRetry={handleRetry}
          onGoHome={handleGoHome}
          onOpenProgress={handleOpenProgress}
          onOpenBadges={handleViewBadgesFromCompleted}
          onMilestoneCelebrationDone={handleMilestoneCelebrationDone}
        />
      )}
      {screen === 'progress' && (
        <ProgressScreen
          sessions={state.sessions}
          onBackToHome={handleProgressBack}
          onStartTraining={handleProgressStartTraining}
          banner={
            showBanner ? (
              <Banner
                variant="warning"
                title={effectiveCopy.title}
                onDismiss={() => setBannerDismissed(true)}
              >
                {effectiveCopy.body}
              </Banner>
            ) : null
          }
        />
      )}
      {screen === 'records' && (
        <RecordsScreen
          bestScores={state.bestScores[currentMode]}
          onBackToHome={handleRecordsBack}
          banner={
            showBanner ? (
              <Banner
                variant="warning"
                title={effectiveCopy.title}
                onDismiss={() => setBannerDismissed(true)}
              >
                {effectiveCopy.body}
              </Banner>
            ) : null
          }
        />
      )}
      {screen === 'modes' && (
        <ModesScreen
          modes={state.modes}
          difficulties={state.difficulties}
          bestScores={state.bestScores}
          onStartMode={handleStartMode}
          onBack={handleModesBack}
          onFirstSeen={handleModesFirstSeen}
          banner={
            showBanner ? (
              <Banner
                variant="warning"
                title={effectiveCopy.title}
                onDismiss={() => setBannerDismissed(true)}
              >
                {effectiveCopy.body}
              </Banner>
            ) : null
          }
        />
      )}
      {screen === 'badges' && (
        <BadgesScreen
          badges={state.badges}
          onMarkSeen={handleMarkBadgesSeen}
          onBackToHome={handleBadgesBack}
          banner={
            showBanner ? (
              <Banner
                variant="warning"
                title={effectiveCopy.title}
                onDismiss={() => setBannerDismissed(true)}
              >
                {effectiveCopy.body}
              </Banner>
            ) : null
          }
        />
      )}
      {screen === 'settings' && (
        <SettingsScreen
          state={state}
          onChangeSettings={handleChangeSettings}
          onChangeDifficulty={handleChangeDifficulty}
          onChangeSessionDuration={handleChangeSessionDuration}
          onBack={handleSettingsBack}
          onOpenOnboarding={handleOpenOnboardingFromSettings}
          onOpenDisclaimer={handleOpenDisclaimer}
          onOpenPolicy={handleOpenPolicy}
          onOpenResetConfirm={handleOpenResetConfirm}
          notificationPermission={permission}
          onRequestNotificationPrompt={handleRequestNotificationPrompt}
          onChangeNotifications={handleChangeNotifications}
          onSetAdFlagForTest={handleSetAdFlagForTest}
          onResetAdTimerForTest={handleResetAdTimerForTest}
          onDevModeOffToast={handleDevModeOffToast}
          onSetAdSimFail={handleSetAdSimFail}
          onSetAdSimTimeout={handleSetAdSimTimeout}
          onSetAdSimSlow={handleSetAdSimSlow}
          onClearAdSim={handleClearAdSim}
          banner={
            showBanner ? (
              <Banner
                variant="warning"
                title={effectiveCopy.title}
                onDismiss={() => setBannerDismissed(true)}
              >
                {effectiveCopy.body}
              </Banner>
            ) : null
          }
        />
      )}
      <DistanceCard
        open={distanceMode !== null}
        mode={distanceMode === 'preview' ? 'preview' : 'intro'}
        onProceed={handleDistanceProceed}
        onCancel={handleDistanceCancel}
      />
      {/* Sprint 13 — Settings overlays (Sheets / Reset Confirm) */}
      <InfoSheet
        open={settingsOverlay === 'disclaimer'}
        title="医療免責"
        onClose={handleCloseOverlay}
        ariaLabelledBy="gq-disclaimer-title"
      >
        <DisclaimerCard
          title="本アプリは医療機器ではありません"
          icon={<AlertCircleIcon />}
          titleId="gq-disclaimer-title"
        >
          視力の改善を保証するものではなく、眼科受診の代わりにはなりません。違和感や痛みがあるときは、利用を中止して眼科専門医にご相談ください。
        </DisclaimerCard>
        <p>
          本アプリは、ガボール図形を用いた視覚刺激トレーニングを提供します。Polat
          et al. (2012) などの知覚学習プロトコルに基づいた設計ですが、すべての方に効果を保証するものではありません。
        </p>
        <p>
          視力に関する不安や急な視野の変化、眼の痛みがある場合は、自己判断せず眼科専門医を受診してください。
        </p>
      </InfoSheet>
      <InfoSheet
        open={settingsOverlay === 'policy'}
        title="プライバシーポリシー"
        onClose={handleCloseOverlay}
        ariaLabelledBy="gq-policy-title"
      >
        <PolicyContent />
      </InfoSheet>
      <DataResetConfirmModal
        open={settingsOverlay === 'reset-confirm'}
        items={resetItems}
        errorMessage={resetError}
        onCancel={handleCloseOverlay}
        onConfirm={handleConfirmReset}
      />
      <NotificationPermissionPromptModal
        open={permissionModalOpen}
        onAllow={handlePermissionAllow}
        onCancel={handlePermissionCancel}
      />
      <Toast message={toast} />
    </div>
  );
}

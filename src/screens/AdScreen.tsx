import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  type CSSProperties,
} from 'react';
import { AdLoadingSpinner } from '../ui/AdLoadingSpinner';
import { AdProgressTrack } from '../ui/AdProgressTrack';
import { AdSkipButton } from '../ui/AdSkipButton';
import { Button } from '../ui/Button';
import { MicroAdNoticeRow } from '../ui/MicroAdNoticeRow';
import { AlertTriangleIcon, CheckIcon, MegaphoneIcon } from '../ui/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { AdProvider, AdProviderEvent } from '../ad/AdProvider';
import './AdScreen.css';

/**
 * Sprint 16 — AdScreen (full replacement of Sprint-15 AdPlaceholderScreen).
 *
 * The 30-second ad-experience screen, encoding the 6-state machine of
 * sprint-16 screens.md §5:
 *
 *    pre-roll(1.5s) → loading → loading-slow(spinner)
 *                            → playing(30s ± skip) → completed(300ms)
 *                            → load-failed(1.5s)
 *                            → load-timeout(1.5s)
 *
 *  - `provider` is the abstract AdProvider (sprint-16 §4). The screen
 *    is decoupled from the concrete DummyAdProvider / RealAdProvider.
 *  - `onResolve(result)` is the single exit point. App.tsx decides on
 *    `result === 'completed'` whether to call `consumeAdFlag`. Failure
 *    paths (`'failed'` / `'timeout'`) intentionally leave the flag
 *    intact so the next launch retries — sprint-16 §3 invariant.
 *
 * Implementation notes:
 *   - State lives in a useReducer for clarity (the transitions form a
 *     small DAG and the reducer makes them trivially auditable).
 *   - All timers are owned by useEffects keyed on the relevant phase
 *     state. The cleanup paths clear timers AND `provider.cancel()`
 *     so unmount cannot leak.
 *   - We use a ref for the mounted h1 so we can take programmatic
 *     focus on every phase change (required for SR users to hear the
 *     state transition).
 *   - Esc-key behaviour follows sprint-16 §5.5: only valid in playing
 *     after the skip-unlock window AND in load-failed / load-timeout.
 */

export type AdResolution = 'completed' | 'failed' | 'timeout';

export type AdScreenProps = {
  provider: AdProvider;
  onResolve: (result: AdResolution) => void;
};

type Phase =
  | 'pre-roll'
  | 'loading'
  | 'loading-slow'
  | 'playing'
  | 'completed'
  | 'load-failed'
  | 'load-timeout';

type State = {
  phase: Phase;
  /** Elapsed seconds during playing. Driven by AdProvider 'progress'. */
  elapsedSec: number;
  /** True once the provider emitted 'loaded' — even before pre-roll
   *  ends. The pre-roll → next transition uses this to skip 'loading'
   *  when load is already done. */
  isLoaded: boolean;
  /** True once the provider emitted 'error'. Pre-roll defers the
   *  transition to load-failed until pre-roll's 1.5s wall clock so the
   *  user has time to read "次は広告です" (sprint-16 §5.2). */
  isErrored: boolean;
};

type Action =
  | { type: 'pre-roll-end' }
  | { type: 'event'; event: AdProviderEvent }
  | { type: 'loading-slow' }
  | { type: 'load-timeout' }
  | { type: 'skip' };

const PRE_ROLL_MS = 1500;
const LOADING_SLOW_AT_MS = 5000;
const LOAD_TIMEOUT_TOTAL_MS = 10000;
const COMPLETED_LINGER_MS = 300;
const FAILURE_LINGER_MS = 1500;

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'pre-roll-end': {
      // pre-roll finished. If we already have an error → go straight
      // to load-failed (we waited the full pre-roll window so the
      // user has time to read the heading). If loaded → start playing.
      // Otherwise → go to loading.
      if (state.isErrored) return { ...state, phase: 'load-failed' };
      if (state.isLoaded) return { ...state, phase: 'playing', elapsedSec: 0 };
      return { ...state, phase: 'loading' };
    }
    case 'loading-slow': {
      // Only meaningful while still in 'loading'. If we left to playing
      // / load-failed in the meantime, drop the action.
      if (state.phase !== 'loading') return state;
      return { ...state, phase: 'loading-slow' };
    }
    case 'load-timeout': {
      if (state.phase !== 'loading' && state.phase !== 'loading-slow') return state;
      return { ...state, phase: 'load-timeout' };
    }
    case 'skip': {
      // Treat skip as completion (sprint-16 §5.5: business standard —
      // "5+ seconds watched" counts as a viewing).
      if (state.phase !== 'playing') return state;
      return { ...state, phase: 'completed' };
    }
    case 'event': {
      const ev = action.event;
      if (ev.type === 'loaded') {
        // If we are already in pre-roll, just record isLoaded. The
        // pre-roll-end action will pick the right next phase.
        if (state.phase === 'pre-roll') {
          return { ...state, isLoaded: true };
        }
        // If loading / loading-slow → transition to playing. start()
        // is invoked by the effect that observes the phase change.
        if (state.phase === 'loading' || state.phase === 'loading-slow') {
          return { ...state, phase: 'playing', isLoaded: true, elapsedSec: 0 };
        }
        // Stale event (e.g. arrived after we already transitioned to
        // load-failed). Ignore.
        return state;
      }
      if (ev.type === 'progress') {
        // Only record progress while we are actually playing.
        if (state.phase !== 'playing') return state;
        return { ...state, elapsedSec: ev.elapsedSec };
      }
      if (ev.type === 'completed') {
        if (state.phase !== 'playing') return state;
        return { ...state, phase: 'completed' };
      }
      // 'error'
      if (state.phase === 'pre-roll') {
        // Hold off the visible transition until pre-roll's wall clock
        // fires (sprint-16 §5.2 — minimum 1.5s of "次は広告です" so
        // the user can register what's happening).
        return { ...state, isErrored: true };
      }
      if (state.phase === 'loading' || state.phase === 'loading-slow') {
        return { ...state, phase: 'load-failed' };
      }
      return state;
    }
    default:
      return state;
  }
}

const INITIAL_STATE: State = {
  phase: 'pre-roll',
  elapsedSec: 0,
  isLoaded: false,
  isErrored: false,
};

export function AdScreen({ provider, onResolve }: AdScreenProps) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const reducedMotion = useReducedMotion();
  // Programmatic-focus target. Re-focused on every phase change so SR
  // users hear the new heading (sprint-16 §5.2 / §5.5 / §5.6 / §5.7).
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  // The Skip button receives focus the moment it becomes enabled (5s
  // mark) so keyboard users land on the active control. Tracked via
  // ref so we can imperative .focus() it.
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);
  // The "ホームに戻る" button on failure paths receives focus on mount.
  const failureBtnRef = useRef<HTMLButtonElement | null>(null);
  // Keep the latest phase in a ref so async callbacks (provider events,
  // setTimeout) can branch on the current value without retriggering
  // effects.
  const phaseRef = useRef<Phase>(state.phase);
  phaseRef.current = state.phase;
  // Track whether we already programmatically focused the Skip button
  // when it enabled — avoids stealing focus on every subsequent render.
  const didFocusSkipRef = useRef(false);

  /* =========================================================
   * 1) Subscribe to provider events + start load on mount.
   * ========================================================= */
  useEffect(() => {
    const unsub = provider.onEvent((event) => {
      dispatch({ type: 'event', event });
    });
    void provider.load({ timeoutMs: LOAD_TIMEOUT_TOTAL_MS });
    return () => {
      unsub();
      provider.cancel();
    };
    // provider is captured once at mount (App.tsx never swaps the
    // instance mid-flight). No need to depend on dispatch (stable).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider]);

  /* =========================================================
   * 2) pre-roll → next phase after 1.5s.
   * ========================================================= */
  useEffect(() => {
    if (state.phase !== 'pre-roll') return;
    const t = window.setTimeout(() => {
      dispatch({ type: 'pre-roll-end' });
    }, PRE_ROLL_MS);
    return () => window.clearTimeout(t);
  }, [state.phase]);

  /* =========================================================
   * 3) loading → loading-slow at 5s.
   * ========================================================= */
  useEffect(() => {
    if (state.phase !== 'loading') return;
    const t = window.setTimeout(() => {
      dispatch({ type: 'loading-slow' });
    }, LOADING_SLOW_AT_MS);
    return () => window.clearTimeout(t);
  }, [state.phase]);

  /* =========================================================
   * 4) loading-slow → load-timeout after another 5s
   *    (= 10s total since loading entered).
   * ========================================================= */
  useEffect(() => {
    if (state.phase !== 'loading-slow') return;
    const t = window.setTimeout(() => {
      dispatch({ type: 'load-timeout' });
    }, LOAD_TIMEOUT_TOTAL_MS - LOADING_SLOW_AT_MS);
    return () => window.clearTimeout(t);
  }, [state.phase]);

  /* =========================================================
   * 5) playing-side: kick provider.start() once we land in playing
   *    AND no progress event has yet arrived. Also: if an 'error'
   *    sneaks in pre-roll-end and we are still in pre-roll, the
   *    reducer will route us to load-failed via the pre-roll-end
   *    action — handled there.
   * ========================================================= */
  useEffect(() => {
    if (state.phase !== 'playing') return;
    if (state.elapsedSec > 0) return; // already started — provider tick incoming
    provider.start();
    // We deliberately depend on phase only; calling start a second
    // time on a phase oscillation is guarded by elapsedSec > 0 above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  /* =========================================================
   * 6) completed → resolve('completed') after 300ms linger.
   * ========================================================= */
  useEffect(() => {
    if (state.phase !== 'completed') return;
    const t = window.setTimeout(() => {
      onResolve('completed');
    }, COMPLETED_LINGER_MS);
    return () => window.clearTimeout(t);
  }, [state.phase, onResolve]);

  /* =========================================================
   * 7) load-failed / load-timeout → resolve(...) after 1.5s.
   *    The user can press "ホームに戻る" to fast-path this; that
   *    button shares the same onResolve via a click handler below.
   * ========================================================= */
  useEffect(() => {
    if (state.phase !== 'load-failed' && state.phase !== 'load-timeout') return;
    const t = window.setTimeout(() => {
      onResolve(state.phase === 'load-failed' ? 'failed' : 'timeout');
    }, FAILURE_LINGER_MS);
    return () => window.clearTimeout(t);
  }, [state.phase, onResolve]);

  /* =========================================================
   * 8) Programmatic focus on phase change.
   *    h1 is the focus target for pre-roll / loading / loading-slow /
   *    completed; for playing we keep focus off-screen until skip
   *    enables; for failure paths we focus the "ホームに戻る" button
   *    (sprint-16 §5.7 + Evaluator Minor #1).
   * ========================================================= */
  useEffect(() => {
    didFocusSkipRef.current = false;
    if (
      state.phase === 'pre-roll' ||
      state.phase === 'loading' ||
      state.phase === 'loading-slow' ||
      state.phase === 'completed'
    ) {
      // Defer to next tick so the heading is mounted in the new phase
      // before we focus it.
      const t = window.setTimeout(() => {
        headingRef.current?.focus();
      }, 0);
      return () => window.clearTimeout(t);
    }
    if (state.phase === 'load-failed' || state.phase === 'load-timeout') {
      // Focus the "ホームに戻る" button (it's the active operable
      // element; SR users hear the heading text via aria-labelledby).
      const t = window.setTimeout(() => {
        failureBtnRef.current?.focus();
      }, 0);
      return () => window.clearTimeout(t);
    }
    // playing — leave focus management to the skip-enable effect.
    return undefined;
  }, [state.phase]);

  /* =========================================================
   * 9) Focus skip button the first time it becomes enabled.
   * ========================================================= */
  useEffect(() => {
    if (state.phase !== 'playing') return;
    if (didFocusSkipRef.current) return;
    if (state.elapsedSec < provider.skipUnlockSec) return;
    didFocusSkipRef.current = true;
    skipBtnRef.current?.focus();
  }, [state.phase, state.elapsedSec, provider.skipUnlockSec]);

  /* =========================================================
   * 10) Esc key handling.
   *  - pre-roll / loading / loading-slow / completed : ignored.
   *  - playing (after skip unlock) : equivalent to Skip.
   *  - load-failed / load-timeout : equivalent to "ホームに戻る".
   * ========================================================= */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const phase = phaseRef.current;
      if (phase === 'load-failed' || phase === 'load-timeout') {
        e.preventDefault();
        onResolve(phase === 'load-failed' ? 'failed' : 'timeout');
        return;
      }
      // For playing we read the current elapsed via state ref to make
      // the lockout decision.
      if (phase === 'playing') {
        if (state.elapsedSec >= provider.skipUnlockSec) {
          e.preventDefault();
          dispatch({ type: 'skip' });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onResolve, provider.skipUnlockSec, state.elapsedSec]);

  const handleSkip = useCallback(() => {
    dispatch({ type: 'skip' });
  }, []);

  const handleFailureGoHome = useCallback(() => {
    onResolve(state.phase === 'load-failed' ? 'failed' : 'timeout');
  }, [onResolve, state.phase]);

  /* ===================== Render ===================== */

  // For mode-aware heading text:
  const headingText = headingFor(state.phase);

  return (
    <main
      className="gq-ad"
      role="main"
      aria-labelledby="gq-ad-title"
      data-phase={state.phase}
      data-reduced-motion={reducedMotion ? '1' : '0'}
    >
      {/* topNotice region — pre-roll / loading / loading-slow /
          load-failed / load-timeout. Hidden during playing /
          completed. Always renders an h1 so SR users hear the
          phase title; visually the h1 is hidden during playing. */}
      <section
        className="gq-ad__top"
        // Polite live region so the SR user hears phase changes
        // without us reannouncing on every elapsed tick.
        aria-live="polite"
      >
        {(state.phase === 'pre-roll' ||
          state.phase === 'loading' ||
          state.phase === 'loading-slow') && (
          <MicroAdNoticeRow
            primary={
              <h1
                id="gq-ad-title"
                ref={headingRef}
                className="gq-ad__h1"
                tabIndex={-1}
              >
                {headingText.primary}
              </h1>
            }
            secondary={headingText.secondary}
            variant="default"
          />
        )}
        {(state.phase === 'load-failed' || state.phase === 'load-timeout') && (
          <MicroAdNoticeRow
            primary={
              <h1
                id="gq-ad-title"
                ref={headingRef}
                className="gq-ad__h1"
                tabIndex={-1}
              >
                {headingText.primary}
              </h1>
            }
            secondary={headingText.secondary}
            variant="alert"
          />
        )}
        {state.phase === 'playing' && (
          // SR-only h1 during playing — we don't want a visible heading
          // overlapping with the ad creative.
          <h1
            id="gq-ad-title"
            ref={headingRef}
            className="gq-ad__h1 gq-ad__h1--vh"
            tabIndex={-1}
          >
            {headingText.primary}
          </h1>
        )}
        {state.phase === 'completed' && (
          <h1
            id="gq-ad-title"
            ref={headingRef}
            className="gq-ad__h1 gq-ad__h1--vh"
            tabIndex={-1}
          >
            {headingText.primary}
          </h1>
        )}
      </section>

      {/* adSlot — always rendered; visual changes by data-phase */}
      <section
        className={`gq-ad__slot gq-ad__slot--${slotBorderFor(state.phase)}`}
        aria-label={slotAriaLabelFor(state.phase)}
      >
        {(state.phase === 'pre-roll' || state.phase === 'loading') && (
          <div className="gq-ad__slot-inner gq-ad__slot-inner--placeholder">
            <span className="gq-ad__slot-icon" aria-hidden="true">
              <MegaphoneIcon width={24} height={24} />
            </span>
            <span className="gq-ad__slot-label">広告</span>
          </div>
        )}
        {state.phase === 'loading-slow' && (
          <div className="gq-ad__slot-inner gq-ad__slot-inner--spinner">
            <AdLoadingSpinner />
          </div>
        )}
        {state.phase === 'playing' && (
          <div
            className="gq-ad__slot-inner gq-ad__slot-inner--playing"
            aria-hidden="true"
          >
            <DummyAdRender />
          </div>
        )}
        {state.phase === 'completed' && (
          <div className="gq-ad__slot-inner gq-ad__slot-inner--completed">
            <span
              className="gq-ad__slot-large-icon gq-ad__slot-large-icon--success"
              aria-hidden="true"
            >
              <CheckIcon width={48} height={48} />
            </span>
            <p className="gq-ad__slot-message">視聴ありがとうございました</p>
          </div>
        )}
        {(state.phase === 'load-failed' || state.phase === 'load-timeout') && (
          <div className="gq-ad__slot-inner gq-ad__slot-inner--alert">
            <span
              className="gq-ad__slot-large-icon gq-ad__slot-large-icon--warning"
              aria-hidden="true"
            >
              <AlertTriangleIcon width={48} height={48} />
            </span>
            <p className="gq-ad__slot-message">{headingText.primary}</p>
          </div>
        )}
      </section>

      {/* progressTrack — playing only */}
      {state.phase === 'playing' && (
        <div className="gq-ad__progress">
          <AdProgressTrack
            elapsedSec={state.elapsedSec}
            totalSec={provider.totalDurationSec}
          />
        </div>
      )}

      {/* bottomAction */}
      {state.phase === 'playing' && (
        <div className="gq-ad__action">
          <AdSkipButton
            ref={skipBtnRef}
            elapsedSec={state.elapsedSec}
            unlockSec={provider.skipUnlockSec}
            onSkip={handleSkip}
          />
          {/* Polite live region — fired once when skip enables. The
              text is empty before unlock, populated after, so SRs
              read "スキップできます" exactly once. */}
          <div
            className="gq-ad__sr-only"
            role="status"
            aria-live="polite"
          >
            {state.elapsedSec >= provider.skipUnlockSec
              ? 'スキップできます'
              : ''}
          </div>
        </div>
      )}
      {(state.phase === 'load-failed' || state.phase === 'load-timeout') && (
        <div className="gq-ad__action">
          <Button
            ref={failureBtnRef}
            variant="secondary"
            size="lg"
            block
            onClick={handleFailureGoHome}
            aria-label="ホームに戻る"
          >
            ホームに戻る
          </Button>
        </div>
      )}
    </main>
  );
}

/* -------- internal helpers -------- */

function headingFor(phase: Phase): { primary: string; secondary?: string } {
  switch (phase) {
    case 'pre-roll':
      return {
        primary: '次は広告です（30 秒）',
        secondary: 'このあと広告を表示します',
      };
    case 'loading':
      return { primary: '広告を読み込んでいます…' };
    case 'loading-slow':
      return {
        primary: '読み込みに時間がかかっています…',
        secondary: 'もうしばらくお待ちください',
      };
    case 'playing':
      // SR-only — sprint-16 §5.5 (the visible heading is suppressed so
      // the ad creative gets the full slot).
      return { primary: '広告を再生中（30 秒）' };
    case 'completed':
      return { primary: '視聴ありがとうございました' };
    case 'load-failed':
      return {
        primary: '広告を表示できませんでした',
        secondary: 'ホームに戻ります',
      };
    case 'load-timeout':
      return {
        primary: '読み込みがタイムアウトしました',
        secondary: 'ホームに戻ります',
      };
  }
}

function slotBorderFor(phase: Phase): 'dashed' | 'solid' {
  // dashed for the placeholder phases, solid for everything that has
  // real content (sprint-16 §3.2 / §5.x).
  if (phase === 'pre-roll' || phase === 'loading' || phase === 'loading-slow') {
    return 'dashed';
  }
  return 'solid';
}

function slotAriaLabelFor(phase: Phase): string | undefined {
  switch (phase) {
    case 'playing':
      return '広告を再生中（30 秒）';
    case 'completed':
      return '広告の視聴が完了しました';
    case 'load-failed':
      return '広告を表示できませんでした';
    case 'load-timeout':
      return '広告の読み込みがタイムアウトしました';
    default:
      return undefined;
  }
}

/* The dummy ad creative — gentle gradient + label. Mirrors the mock
 * (mockups/ad-playing.html) exactly. The animated gradient is paused
 * by the CSS @media reduced-motion rule. */
function DummyAdRender() {
  const style: CSSProperties = {
    background:
      'linear-gradient(135deg, var(--accent-soft), var(--bg-surface-2) 60%, var(--accent-soft))',
    backgroundSize: '200% 200%',
  };
  return (
    <div className="gq-ad__dummy" style={style}>
      <div className="gq-ad__dummy-h">ダミー広告再生中</div>
      <div className="gq-ad__dummy-sub">DummyAdProvider</div>
    </div>
  );
}

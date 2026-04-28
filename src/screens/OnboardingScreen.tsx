import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { DisclaimerCard } from '../ui/DisclaimerCard';
import { OnboardingFooter } from '../ui/OnboardingFooter';
import { OnboardingSlide } from '../ui/OnboardingSlide';
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  FaceScreenDistanceIcon,
} from '../ui/icons';
import { drawGabor } from '../gabor/gabor';
import './OnboardingScreen.css';

export type OnboardingExitReason =
  /** Step total の「はじめる」CTA を押した。 */
  | 'start'
  /** Step 1 の「スキップ」または Esc キー / 端末戻るで離脱。 */
  | 'skip';

export type OnboardingScreenProps = {
  /**
   * Source of this display. 'first-launch' = `onboarding.completedAt === null`
   * trigger; 'settings' = Sprint 13 reuse via `?from=settings` (does NOT
   * overwrite completedAt — see `onComplete` reason handling).
   *
   * Sprint 6 only ever gets 'first-launch'; the prop is kept so Sprint 13
   * can flip the value without touching this component.
   */
  from?: 'first-launch' | 'settings';
  /**
   * Fires once when the user reaches an exit branch (はじめる / スキップ /
   * Esc). The parent (App.tsx) is responsible for persisting
   * `onboarding.completedAt` and routing back to Home.
   *
   * Note: when `from === 'settings'`, the parent should NOT overwrite an
   * existing `completedAt` (screens.md §1.2). Sprint 6 only exercises the
   * 'first-launch' path; the rule is documented here for Sprint 13.
   */
  onComplete: (reason: OnboardingExitReason) => void;
};

const TOTAL_STEPS = 4;

const STEP_TITLES: Record<number, string> = {
  1: 'ガボール図形とは',
  2: '続けやすい時間で',
  3: '画面との距離は 30〜40cm',
  4: '大切なお知らせ',
};

/**
 * Sprint 6 — Onboarding screen (機能 11).
 *
 * Hosts a small state machine that walks the user through 4 slides
 * (per screens.md §3). Responsibilities:
 *
 *   - Render the current slide with a fade-in transition (no horizontal
 *     slide — system.md §5.4 prohibits view-shifting motion).
 *   - Move keyboard focus on every step change:
 *       a) the right footer button (Next / はじめる) is the default
 *          focus per screens.md §6.3 — improves CVR.
 *       b) the slide title is also focusable (tabIndex=-1) and is read
 *          via aria-live="polite" announcement, so SRs say
 *          "ステップ 3／4 — 画面との距離は 30〜40cm".
 *   - Bind global keyboard shortcuts (←, →, Enter, Esc) at the screen
 *     root (screens.md §6.1 — not on individual buttons).
 *   - Update document.title on each step (SR + tab-bar UX).
 *   - Drive the Step 1 Gabor preview canvas exactly once on mount.
 *
 * Persistence (`onboarding.completedAt` / `lastShownAt`) lives in
 * App.tsx, which subscribes to `onComplete` + a `useEffect` for
 * `lastShownAt`. Keeping that in App.tsx keeps this component testable
 * in isolation.
 */
export function OnboardingScreen({
  from = 'first-launch',
  onComplete,
}: OnboardingScreenProps) {
  // Sprint 13: when re-displayed from settings, the Step 4 right button
  // says 「閉じる」 instead of 「はじめる」 and dismisses back to settings
  // rather than starting training. We pass that down to OnboardingFooter.
  const lastButtonLabel = from === 'settings' ? '閉じる' : 'はじめる';

  const [step, setStep] = useState<number>(1);
  const [fadeKey, setFadeKey] = useState<number>(0);

  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const rightBtnRef = useRef<HTMLButtonElement | null>(null);
  const liveRef = useRef<HTMLDivElement | null>(null);
  const gaborCanvasRef = useRef<HTMLCanvasElement | null>(null);

  /* ----- Step navigation -----
   *
   * State-updater callbacks are kept pure: they ONLY return the new value
   * for their slice. Side effects (other state updates, calling
   * `onComplete`) are fired with refs we read just-in-time, so we never
   * trigger a parent setState mid-render. The previous version called
   * `setFadeKey` / `onComplete` from inside the `setStep` updater, which
   * tripped React's "Cannot update a component while rendering a
   * different component" warning under StrictMode. */

  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const goNext = useCallback(() => {
    const cur = stepRef.current;
    if (cur < TOTAL_STEPS) {
      setStep(cur + 1);
      setFadeKey((k) => k + 1);
    } else {
      onComplete('start');
    }
  }, [onComplete]);

  const goBack = useCallback(() => {
    const cur = stepRef.current;
    if (cur > 1) {
      setStep(cur - 1);
      setFadeKey((k) => k + 1);
    }
  }, []);

  const goSkip = useCallback(() => {
    onComplete('skip');
  }, [onComplete]);

  /* ----- Default focus + SR live region update on every step change ----- */

  useEffect(() => {
    // Keyboard focus → right CTA (default forward affordance).
    rightBtnRef.current?.focus({ preventScroll: true });
    // Document title for the browser tab + SR.
    const t = STEP_TITLES[step] ?? '';
    document.title = `使い方ガイド ステップ ${step}／${TOTAL_STEPS} ${t} — GaborQuest`;
    // Live-region announcement (polite). Re-render the same DOM with a
    // microtask delay so SRs reliably re-announce on every step change.
    const live = liveRef.current;
    if (live) {
      live.textContent = '';
      const handle = window.setTimeout(() => {
        if (liveRef.current) {
          liveRef.current.textContent = `ステップ ${step}／${TOTAL_STEPS} ${t}`;
        }
      }, 30);
      return () => window.clearTimeout(handle);
    }
    return undefined;
  }, [step]);

  /* ----- Global keyboard shortcuts (screens.md §6.1) ----- */

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't hijack typing in inputs / textareas (none in Sprint 6, but
      // future-proofing is cheap).
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        goSkip();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goBack();
        return;
      }
      if (e.key === 'Enter') {
        // Enter on a button already triggers click via the browser; we
        // only want to forward when focus is OUTSIDE the footer (e.g.
        // the slide title or the document body) so users don't have to
        // tab to the footer. Buttons handle their own Enter naturally.
        const inButton = target?.closest('button') !== null;
        if (!inButton) {
          e.preventDefault();
          goNext();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [goNext, goBack, goSkip]);

  /* ----- Step 1 Gabor preview (drawn once when Step 1 is shown) ----- */

  useEffect(() => {
    if (step !== 1) return;
    const canvas = gaborCanvasRef.current;
    if (!canvas) return;
    // Force the CSS box → backing-store sync. The canvas is 160×160 CSS
    // pixels; drawGabor handles devicePixelRatio internally.
    drawGabor(canvas, {
      angleDeg: 45,
      cycles: 4,
      sigma: 0.22,
      contrast: 0.7,
    });
  }, [step]);

  /* ----- Step content registry ----- */

  type StepContent = {
    title: ReactNode;
    body: ReactNode;
    media: ReactNode;
    extra?: ReactNode;
  };

  const stepContent = useMemo<Record<number, StepContent>>(() => {
    return {
      1: {
        title: STEP_TITLES[1],
        body: (
          <>
            ぼやけた縞模様の絵です。これを<strong>集中して見ること</strong>で、
            脳の<strong>「見る力」を鍛える</strong>トレーニングを行います。
          </>
        ),
        media: (
          <div
            className="gq-onb-gabor-preview"
            role="img"
            aria-label="ガボール図形のサンプル：斜めの縞模様"
          >
            <canvas
              ref={gaborCanvasRef}
              width={160}
              height={160}
              className="gq-onb-gabor-preview__canvas"
            />
          </div>
        ),
      },
      2: {
        title: STEP_TITLES[2],
        body: (
          <>
            短い時間でも、<strong>定期的に続けること</strong>が大切です。
            書籍『ガボール・アイ』や知覚学習の研究では、これくらいのペースが推奨されています。
          </>
        ),
        media: (
          <>
            <div
              className="gq-onb-num-hero"
              aria-label="1日 3〜10分"
            >
              1日 3〜10分
            </div>
            <div className="gq-onb-num-hero__sub">
              週 3〜5 回・最低 2〜4 週間
            </div>
          </>
        ),
      },
      3: {
        title: STEP_TITLES[3],
        body: (
          <>
            肘を軽く曲げてスマホを持つと、ちょうどよい距離になります。
            普段メガネ・コンタクトを使っている方は、
            <strong>いつも通り着けたまま</strong>で大丈夫です。
          </>
        ),
        media: (
          <>
            <FaceScreenDistanceIcon className="gq-onb-distance-icon" />
            <div
              className="gq-onb-num-hero"
              aria-label="30から40センチメートル"
            >
              30〜40cm
            </div>
          </>
        ),
      },
      4: {
        title: STEP_TITLES[4],
        body: null,
        media: (
          <div className="gq-onb-disclaimer-hero" aria-hidden="true">
            <AlertTriangleIcon className="gq-onb-disclaimer-hero__icon" />
          </div>
        ),
        extra: (
          <DisclaimerCard
            title="本アプリは医療機器ではありません"
            icon={<AlertCircleIcon />}
          >
            視力の改善を保証するものではなく、眼科受診の代わりにはなりません。
            違和感や痛みがあるときは、利用を中止して眼科専門医にご相談ください。
          </DisclaimerCard>
        ),
      },
    };
  }, []);

  const current = stepContent[step]!;
  const titleId = `gq-onb-title-${step}`;

  return (
    <main className="gq-onb" aria-labelledby="gq-onb-screen-label">
      <span id="gq-onb-screen-label" className="sr-only">
        使い方ガイド
      </span>

      {/* Polite live region. Re-rendered on every step change so SRs
          announce "ステップ N／M タイトル" without stealing focus. */}
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        ref={liveRef}
      />

      <div className="gq-onb__slide-wrap" key={fadeKey}>
        <OnboardingSlide
          ref={titleRef}
          step={step}
          total={TOTAL_STEPS}
          title={current.title}
          body={current.body}
          media={current.media}
          extra={current.extra}
          titleId={titleId}
        />
      </div>

      <OnboardingFooter
        ref={rightBtnRef}
        current={step}
        total={TOTAL_STEPS}
        onSkip={goSkip}
        onBack={goBack}
        onNext={goNext}
        lastButtonLabel={lastButtonLabel}
      />
    </main>
  );
}

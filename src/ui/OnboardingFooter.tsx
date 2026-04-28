import { forwardRef, type ForwardedRef } from 'react';
import { Button } from './Button';
import { StepIndicator } from './StepIndicator';
import { ArrowLeftIcon, ArrowRightIcon } from './icons';
import './OnboardingFooter.css';

export type OnboardingFooterProps = {
  /** 1-indexed current step. */
  current: number;
  /** Total number of steps (Sprint 6: 4). */
  total: number;
  /** Step 1: shows "スキップ" left button. Step >1: shows "← 戻る". */
  onSkip: () => void;
  onBack: () => void;
  /** "次へ →" for steps 1..total-1, "はじめる" on the last step. */
  onNext: () => void;
  /**
   * Sprint 13: when the user opens onboarding from the settings screen
   * (`from='settings'`), the last-step right button label switches from
   * 「はじめる」 to 「閉じる」(see screens.md §3.6.1). Default 「はじめる」.
   */
  lastButtonLabel?: string;
  /** Override the aria-label of the last-step button. Defaults to a phrase
   *  consistent with the visible label. */
  lastButtonAriaLabel?: string;
};

/**
 * Sprint 6 onboarding footer (components.md §OnboardingFooter).
 *
 * Layout (top → bottom):
 *   1. StepIndicator (centered, fixed at top of footer area)
 *   2. action row: left = "スキップ" (Step 1) or "← 戻る" (Step 2+),
 *                  right = "次へ →" (Step <total) or "はじめる" (Step total)
 *
 * - The right button (next / start) is rendered with a forwarded ref so
 *   OnboardingScreen can move keyboard focus to it on every step change
 *   (screens.md §6.3 "デフォルトフォーカスを右ボタンに置く").
 * - Step 1 has no "戻る"; Step total has no "スキップ" (skip becomes
 *   redundant when the user has already walked through all 4 slides).
 * - Esc / 端末戻る / arrow keys are handled by OnboardingScreen at the
 *   page level — this component is rendering only.
 */
export const OnboardingFooter = forwardRef(function OnboardingFooter(
  {
    current,
    total,
    onSkip,
    onBack,
    onNext,
    lastButtonLabel = 'はじめる',
    lastButtonAriaLabel,
  }: OnboardingFooterProps,
  rightBtnRef: ForwardedRef<HTMLButtonElement>,
) {
  const isFirst = current <= 1;
  const isLast = current >= total;

  return (
    <nav
      className="gq-onb-footer"
      role="navigation"
      aria-label="使い方ガイドの操作"
    >
      <StepIndicator total={total} current={current} />
      <div className="gq-onb-footer__row">
        {isFirst ? (
          <Button
            variant="ghost"
            size="md"
            onClick={onSkip}
            aria-label="使い方ガイドをスキップしてはじめる"
          >
            スキップ
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="md"
            onClick={onBack}
            aria-label="前のステップに戻る"
          >
            <ArrowLeftIcon className="gq-onb-footer__icon" />
            戻る
          </Button>
        )}
        {isLast ? (
          <Button
            ref={rightBtnRef}
            variant="primary"
            size="lg"
            onClick={onNext}
            className="gq-onb-footer__cta"
            aria-label={
              lastButtonAriaLabel ??
              (lastButtonLabel === '閉じる'
                ? '閉じる、設定画面に戻る'
                : 'はじめる、トレーニングを開始する')
            }
          >
            {lastButtonLabel}
          </Button>
        ) : (
          <Button
            ref={rightBtnRef}
            variant="secondary"
            size="md"
            onClick={onNext}
            aria-label="次のステップへ進む"
          >
            次へ
            <ArrowRightIcon className="gq-onb-footer__icon" />
          </Button>
        )}
      </div>
    </nav>
  );
});

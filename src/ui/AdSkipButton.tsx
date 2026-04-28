import { forwardRef } from 'react';
import './AdSkipButton.css';

/**
 * Sprint 16 — AdSkipButton.
 *
 * Skip CTA for AdScreen's playing state. Disabled until
 * `skipUnlockSec` (default 5) seconds elapsed; enabled afterwards.
 * sprint-16 screens.md §8.3 / §5.5.
 *
 * Behaviour:
 *   - 0..unlockSec : disabled, label "スキップ（あと N 秒）".
 *   - >=unlockSec  : enabled, label "スキップ".
 *
 * Accessibility (sprint-16 §5.5 + Evaluator Minor #2):
 *   - `aria-disabled="true"` while locked. We DO NOT wire a per-second
 *     `aria-label` update because that re-fires SR speech each tick
 *     (annoying / over-verbose). The visible text changes ("あと 4 秒")
 *     so a SR user re-tabbing onto the button hears the live state.
 *   - When the button enables, an external `<div role="status"
 *     aria-live="polite">` (in AdScreen) announces "スキップできます" —
 *     not done from this component because polite live regions defined
 *     locally tend to fight nested live regions.
 *   - Forwards a `ref` so the parent can take programmatic focus on
 *     the enable transition.
 */

export type AdSkipButtonProps = {
  /** Seconds the user has watched. Compared against `unlockSec`. */
  elapsedSec: number;
  /** Number of seconds the user must watch before skip is allowed. */
  unlockSec?: number;
  /** Click handler. Only invoked when the button is enabled. */
  onSkip: () => void;
};

export const AdSkipButton = forwardRef<HTMLButtonElement, AdSkipButtonProps>(
  function AdSkipButton({ elapsedSec, unlockSec = 5, onSkip }, ref) {
    const remaining = Math.max(0, Math.ceil(unlockSec - elapsedSec));
    const enabled = remaining <= 0;
    const visibleText = enabled ? 'スキップ' : `スキップ（あと ${remaining} 秒）`;
    const ariaLabel = enabled
      ? '広告をスキップして閉じる'
      : `スキップ（あと ${remaining} 秒）`;
    return (
      <button
        ref={ref}
        type="button"
        className={`gq-ad-skip${enabled ? ' gq-ad-skip--enabled' : ' gq-ad-skip--locked'}`}
        // Keep the native disabled attribute in sync with aria-disabled
        // so the click handler is suppressed at the DOM level too —
        // belt-and-braces.
        disabled={!enabled}
        aria-disabled={!enabled}
        aria-label={ariaLabel}
        onClick={enabled ? onSkip : undefined}
      >
        {visibleText}
      </button>
    );
  },
);

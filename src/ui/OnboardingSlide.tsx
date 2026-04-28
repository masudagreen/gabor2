import { forwardRef, type ForwardedRef, type ReactNode } from 'react';
import './OnboardingSlide.css';

export type OnboardingSlideProps = {
  /** 1-indexed step number, only used for the textual "ステップ N／M" label. */
  step: number;
  total: number;
  /** Slide title. Rendered as <h1> with tabIndex=-1 so OnboardingScreen
   *  can move SR focus on every step change (screens.md §6.2 / §6.3). */
  title: ReactNode;
  /** Body copy. Allowed: <strong>, <br>, plain text. Centered. */
  body: ReactNode;
  /** Visual hero (gabor preview, number hero, distance icon, alert icon). */
  media: ReactNode;
  /** Optional content rendered below the body copy — used by Step 4 for
   *  the DisclaimerCard. */
  extra?: ReactNode;
  /** Stable id for the title element so the parent can wire aria-labelledby. */
  titleId: string;
};

/**
 * One step of the onboarding sequence (components.md §OnboardingSlide).
 *
 * Layout (top → bottom, all centered):
 *   - "ステップ N／M" caption (--text-caption)
 *   - media area (≥240px tall on standard sizes)
 *   - <h1> title (focusable for SR)
 *   - body copy
 *   - optional `extra` (DisclaimerCard for Step 4)
 *
 * Animation: fade-in (opacity) on every step change. The fade is driven
 * by the `fade-in` class which OnboardingScreen toggles on each step
 * transition. `prefers-reduced-motion: reduce` zeroes animations
 * globally (styles/global.css) so we don't need to branch in JS.
 */
export const OnboardingSlide = forwardRef(function OnboardingSlide(
  { step, total, title, body, media, extra, titleId }: OnboardingSlideProps,
  titleRef: ForwardedRef<HTMLHeadingElement>,
) {
  return (
    <section
      className="gq-onb-slide"
      aria-labelledby={titleId}
    >
      <div className="gq-onb-slide__step" aria-hidden="true">
        ステップ {step}／{total}
      </div>
      <div className="gq-onb-slide__media">{media}</div>
      <h1
        id={titleId}
        ref={titleRef}
        tabIndex={-1}
        className="gq-onb-slide__title"
      >
        {title}
      </h1>
      <div className="gq-onb-slide__body">{body}</div>
      {extra ? <div className="gq-onb-slide__extra">{extra}</div> : null}
    </section>
  );
});

import { useId, type ReactNode } from 'react';
import { Button } from './Button';
import './EmptyState.css';

export type EmptyStateProps = {
  /** Decorative icon (40-48px). The component wraps it in an 80px round
   *  --accent-soft halo. */
  icon: ReactNode;
  /** Heading rendered as an `<h2>` ("まだトレーニング記録がありません"). */
  title: string;
  /** One-paragraph explanation. Use `\n` to break lines if needed. */
  description: string;
  /** Optional Primary CTA. The component renders the Button itself. */
  cta?: {
    label: string;
    onClick: () => void;
    /** SR-only suffix for the button. Defaults to label. */
    ariaLabel?: string;
  };
};

/**
 * Sprint 7 EmptyState (components.md §EmptyState).
 *
 * Variant agnostic — the caller passes the icon / title / description, the
 * component owns the surface, the round icon halo, and the CTA Button.
 *
 * Behaviour notes:
 *  - Title is the labelled-by anchor (so SRs read it before the CTA).
 *  - Icon halo is decorative; the description carries the meaning.
 *  - Reduced-motion: nothing animates here, so no special branch is needed.
 */
export function EmptyState({ icon, title, description, cta }: EmptyStateProps) {
  const titleId = useId();
  return (
    <section
      className="gq-empty"
      role="region"
      aria-labelledby={titleId}
    >
      <span className="gq-empty__icon" aria-hidden="true">
        {icon}
      </span>
      <h2 id={titleId} className="gq-empty__title">
        {title}
      </h2>
      <p className="gq-empty__desc">{description}</p>
      {cta ? (
        <Button
          variant="primary"
          size="lg"
          onClick={cta.onClick}
          aria-label={cta.ariaLabel ?? cta.label}
          className="gq-empty__cta"
        >
          {cta.label}
        </Button>
      ) : null}
    </section>
  );
}

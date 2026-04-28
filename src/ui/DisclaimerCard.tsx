import type { ReactNode } from 'react';
import { AlertCircleIcon } from './icons';
import './DisclaimerCard.css';

export type DisclaimerCardVariant = 'info' | 'warning';

export type DisclaimerCardProps = {
  /** Title rendered in <strong>; SR reads it as part of the note. */
  title: ReactNode;
  /** Body text. */
  children: ReactNode;
  /** Visual variant. Sprint 6 only uses 'info'. */
  variant?: DisclaimerCardVariant;
  /** Override the default icon (AlertCircleIcon for both variants). */
  icon?: ReactNode;
  /** Optional id for the title — useful when the card is also referenced
   *  by aria-labelledby from a parent (Sprint 13 reuse). */
  titleId?: string;
};

/**
 * Disclaimer card per components.md §DisclaimerCard.
 *
 * - Background: --info-soft (info) / --warning-soft (warning).
 * - 4px left bar (::before) in the matching variant colour.
 * - Title row (icon + bold text) above body copy.
 * - role="note" — informational, does not steal focus.
 *
 * Sprint 6 uses this once, in OnboardingScreen Step 4, with the required
 * spec phrase 「本アプリは医療機器ではありません」 as the title (rendered
 * inside <strong> for visual + semantic emphasis).
 */
export function DisclaimerCard({
  title,
  children,
  variant = 'info',
  icon,
  titleId,
}: DisclaimerCardProps) {
  return (
    <aside
      className={`gq-disclaimer gq-disclaimer--${variant}`}
      role="note"
    >
      <div className="gq-disclaimer__head">
        <span className="gq-disclaimer__icon" aria-hidden="true">
          {icon ?? <AlertCircleIcon />}
        </span>
        <strong className="gq-disclaimer__title" id={titleId}>
          {title}
        </strong>
      </div>
      <p className="gq-disclaimer__body">{children}</p>
    </aside>
  );
}

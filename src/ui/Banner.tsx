import type { ReactNode } from 'react';
import { CloseIcon } from './icons';
import './Banner.css';

export type BannerVariant = 'warning' | 'info' | 'danger';

export type BannerProps = {
  variant?: BannerVariant;
  /** Short title (1 line, optional). Renders bold above the body text. */
  title?: ReactNode;
  /** Body copy. Always required — the banner is only useful with text. */
  children: ReactNode;
  /** If provided, an "×" close button is rendered. */
  onDismiss?: () => void;
  /** ARIA label for the close button. Defaults to a Japanese label. */
  dismissAriaLabel?: string;
  /** Override the icon. Defaults match the variant (alert-triangle for
   *  warning, info circle for info, alert-octagon for danger). */
  icon?: ReactNode;
};

function AlertTriangleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="11" x2="12" y2="17" />
      <line x1="12" y1="7.5" x2="12.01" y2="7.5" />
    </svg>
  );
}

function AlertOctagonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

const ICON_FOR: Record<BannerVariant, () => JSX.Element> = {
  warning: AlertTriangleIcon,
  info: InfoIcon,
  danger: AlertOctagonIcon,
};

/**
 * Non-modal banner pinned to the top of a screen.
 *
 * Used in Sprint 3 as the StorageErrorBanner — but the component itself
 * is variant-agnostic so future sprints (Sprint 16's "ad load failed",
 * potentially "オフライン中" in Sprint 11) can reuse it.
 *
 * Accessibility:
 *   - role="status" + aria-live="polite": announces without stealing focus.
 *   - The close button has an explicit aria-label (default Japanese,
 *     overridable for other variants).
 *   - Icon is decorative; meaning is carried by the title + body text.
 */
export function Banner({
  variant = 'info',
  title,
  children,
  onDismiss,
  dismissAriaLabel = 'このバナーを閉じる',
  icon,
}: BannerProps) {
  const IconComponent = ICON_FOR[variant];
  return (
    <div className={`gq-banner gq-banner--${variant}`} role="status" aria-live="polite">
      <span className="gq-banner__icon">{icon ?? <IconComponent />}</span>
      <div className="gq-banner__body">
        {title ? <p className="gq-banner__title">{title}</p> : null}
        <p className="gq-banner__text">{children}</p>
      </div>
      {onDismiss ? (
        <button
          type="button"
          className="gq-banner__close"
          aria-label={dismissAriaLabel}
          onClick={onDismiss}
        >
          <CloseIcon />
        </button>
      ) : null}
    </div>
  );
}

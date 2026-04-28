import type { HTMLAttributes, ReactNode } from 'react';
import './Chip.css';

type Variant = 'neutral' | 'accent' | 'warning' | 'success' | 'info';
type Size = 'md' | 'sm';

export type ChipProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: Variant;
  size?: Size;
  /** Optional small icon shown before the label. */
  icon?: ReactNode;
};

/** Status pill used for timer / round / remaining-target counters. */
export function Chip({
  variant = 'neutral',
  size = 'md',
  icon,
  children,
  className = '',
  ...rest
}: ChipProps) {
  const cls = [
    'gq-chip',
    `gq-chip--${variant}`,
    size === 'sm' ? 'gq-chip--sm' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <span className={cls} {...rest}>
      {icon ? (
        <span className="gq-chip__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="gq-chip__body">{children}</span>
    </span>
  );
}

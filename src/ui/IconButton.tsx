import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './IconButton.css';

type Variant = 'subtle' | 'danger-subtle';

export type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Required for accessibility — icon-only buttons must announce their purpose. */
  'aria-label': string;
  variant?: Variant;
  children: ReactNode;
};

/**
 * 40px circular button used for the "abort" control and similar low-density
 * icon actions. The hit-area is extended to 48px via padding on the inner
 * span (see IconButton.css) to satisfy the 44×44 minimum from system.md §5.2.
 */
export function IconButton({
  variant = 'subtle',
  className = '',
  type = 'button',
  children,
  ...rest
}: IconButtonProps) {
  const cls = ['gq-iconbtn', `gq-iconbtn--${variant}`, className].filter(Boolean).join(' ');
  return (
    <button type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}

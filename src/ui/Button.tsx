import { forwardRef, type ButtonHTMLAttributes } from 'react';
import './Button.css';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'lg' | 'md';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  /** Make the button stretch to its container's width (used for stacked CTAs). */
  block?: boolean;
};

/**
 * Primary/secondary/danger/ghost button per components.md §Button. Uses CSS
 * variables for all colours so light/dark theming Just Works.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'lg', block = false, className = '', type = 'button', ...rest },
  ref,
) {
  const cls = ['gq-btn', `gq-btn--${variant}`, `gq-btn--${size}`, block ? 'gq-btn--block' : '', className]
    .filter(Boolean)
    .join(' ');
  return <button ref={ref} type={type} className={cls} {...rest} />;
});

/**
 * Sprint 10 — BadgeGrid.
 *
 * Thin wrapper that lays children (BadgeCard) out in a 3-column grid. Per
 * components.md §BadgeGrid, this component is "ほぼ CSS のみで成立する薄
 * いラッパー", so the JSX is intentionally tiny — most of the work lives in
 * the CSS.
 *
 * Accessibility: role="list" / role="listitem" pairing. Caller is
 * responsible for the parent section heading; the grid itself has no label.
 */

import type { ReactNode } from 'react';
import './BadgeGrid.css';

export type BadgeGridProps = {
  children: ReactNode;
  ariaLabel?: string;
};

export function BadgeGrid({ children, ariaLabel }: BadgeGridProps) {
  return (
    <div className="gq-badge-grid" role="list" aria-label={ariaLabel}>
      {children}
    </div>
  );
}

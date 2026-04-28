import './AdLoadingSpinner.css';

/**
 * Sprint 16 — AdLoadingSpinner.
 *
 * Subtle 24px ring spinner shown in the AdScreen `adSlot` while the
 * provider has been loading for >= 5 seconds (loading-slow state).
 * sprint-16 screens.md §8.4 / §5.4.
 *
 * Animation:
 *   - Default: 1.2s rotate (CSS @keyframes spin).
 *   - prefers-reduced-motion: reduce: rotation halted; the static
 *     stroked arc is left in place as a non-animated marker. The
 *     visible "読み込み中…" caption carries the meaning regardless.
 *
 * Accessibility:
 *   - The wrapping div carries `role="status"` + `aria-live="polite"`
 *     + `aria-label="広告を読み込み中"` so SRs receive a single polite
 *     announcement on mount. The visual ring is `aria-hidden="true"`
 *     (decorative).
 *
 * Note on system.md §5.4: that rule (no multi-second spinner in the
 * gabor field) targets the gabor canvas. AdScreen's `adSlot` is not a
 * gabor field, so this spinner is permitted (sprint-16 §10.2 confirms).
 */
export function AdLoadingSpinner() {
  return (
    <div
      className="gq-ad-spinner"
      role="status"
      aria-live="polite"
      aria-label="広告を読み込み中"
    >
      <div className="gq-ad-spinner__ring" aria-hidden="true" />
      <div className="gq-ad-spinner__caption">読み込み中…</div>
    </div>
  );
}

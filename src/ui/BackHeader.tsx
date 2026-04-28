import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowLeftIcon } from './icons';
import './BackHeader.css';

export type BackHeaderProps = {
  /** Visible heading shown next to the back arrow. */
  title: string;
  /** Called when the back IconButton (or Esc / Backspace) is activated. */
  onBack: () => void;
  /** When true (default), focus the <h1> on mount so SR announces the page.
   *  Set to false if a parent screen needs to manage initial focus itself. */
  focusOnMount?: boolean;
  /** Optional decorative content rendered between the title and the right
   *  edge (Sprint 7: unused; reserved for future right-aligned actions). */
  rightSlot?: ReactNode;
};

/**
 * Sprint 7 BackHeader (components.md §BackHeader).
 *
 * - Height 56px, sits flush with --bg-app (NO card / shadow / border).
 * - Left: subtle 40px IconButton with the arrow-left glyph.
 * - Title: <h1>, focused programmatically on mount via tabindex=-1.
 * - Esc / Backspace also fire onBack so keyboard users have a fast exit.
 *
 * Design intent: "二次画面に閉じ込められたと感じさせない" — the back
 * affordance is the most important pixel on the page, hence the dedicated
 * 40px circular surface and the explicit aria-label "ホームに戻る".
 */
export function BackHeader({
  title,
  onBack,
  focusOnMount = true,
  rightSlot,
}: BackHeaderProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (!focusOnMount) return;
    headingRef.current?.focus({ preventScroll: true });
  }, [focusOnMount]);

  // Bind Esc / Backspace to onBack at the document level. Backspace is only
  // hijacked when the focus is NOT inside an editable element, so typing in
  // a future <input> elsewhere on the page still works.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onBack();
        return;
      }
      if (e.key === 'Backspace') {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
          return;
        }
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onBack]);

  return (
    <header className="gq-back-header" role="banner">
      <button
        type="button"
        className="gq-back-header__btn"
        aria-label="ホームに戻る"
        onClick={onBack}
      >
        <ArrowLeftIcon />
      </button>
      <h1 ref={headingRef} className="gq-back-header__title" tabIndex={-1}>
        {title}
      </h1>
      {rightSlot ? <div className="gq-back-header__right">{rightSlot}</div> : null}
    </header>
  );
}

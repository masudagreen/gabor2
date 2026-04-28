import { useEffect, useRef, type ReactNode } from 'react';
import { BackHeader } from './BackHeader';
import { Button } from './Button';
import './InfoSheet.css';

export type InfoSheetProps = {
  open: boolean;
  /** Title shown in the BackHeader. */
  title: string;
  /** Sheet body. */
  children: ReactNode;
  onClose: () => void;
  /** aria-labelledby target id for the dialog. */
  ariaLabelledBy?: string;
};

/**
 * Sprint 13 InfoSheet — DisclaimerSheet / PolicySheet 共通の薄い土台。
 * screens.md §8.1 / §8.2.
 *
 * - 全画面被せ（モバイル：フルスクリーン、デスクトップ：app-frame 内）。
 * - BackHeader を流用してタイトル + 戻るボタンを置く。
 * - スクロール領域 + 下部に「閉じる」Button (lg, secondary)。
 * - role="dialog" + aria-modal="true"。Esc / 戻るは BackHeader が拾う。
 */
export function InfoSheet({
  open,
  title,
  children,
  onClose,
  ariaLabelledBy,
}: InfoSheetProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  // Focus trap-lite: cycle focus inside the dialog.
  useEffect(() => {
    if (!open) return;
    const root = dialogRef.current;
    if (!root) return;
    const trapHandler = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusables = root.querySelectorAll<HTMLElement>(
        'button, [href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', trapHandler);
    return () => window.removeEventListener('keydown', trapHandler);
  }, [open]);

  if (!open) return null;
  return (
    <div className="gq-sheet" role="presentation">
      <div
        ref={dialogRef}
        className="gq-sheet__inner"
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabelledBy}
      >
        <BackHeader title={title} onBack={onClose} />
        <div className="gq-sheet__body">{children}</div>
        <div className="gq-sheet__foot">
          <Button variant="secondary" size="lg" block onClick={onClose}>
            閉じる
          </Button>
        </div>
      </div>
    </div>
  );
}

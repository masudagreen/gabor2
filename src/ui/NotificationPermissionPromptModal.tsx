import { useEffect, useId, useRef, useState } from 'react';
import { Button } from './Button';
import { BellIcon } from './icons';
import './NotificationPermissionPromptModal.css';

export type NotificationPermissionPromptModalProps = {
  open: boolean;
  /** Called when the user clicks "通知を許可". The implementation should
   *  call `Notification.requestPermission()`; the modal renders an
   *  awaiting-os-dialog state during this promise. */
  onAllow: () => Promise<void> | void;
  /** Called when the user cancels (Esc / scrim / left button). */
  onCancel: () => void;
};

/**
 * Sprint 14 — NotificationPermissionPromptModal (components.md §9.5).
 *
 * Double opt-in pattern: shown BEFORE we call
 * `Notification.requestPermission()` so the user understands why the
 * native dialog is about to appear. screens.md §7.
 *
 * States:
 *   - default: both buttons enabled, cancel focused on open.
 *   - awaiting-os-dialog: after clicking "通知を許可", both buttons are
 *     disabled + aria-busy while the OS dialog is pending. Visual
 *     spinner is shown inside the primary button (Evaluator Minor #2).
 */
export function NotificationPermissionPromptModal({
  open,
  onAllow,
  onCancel,
}: NotificationPermissionPromptModalProps) {
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const descId = useId();
  const [awaiting, setAwaiting] = useState(false);

  useEffect(() => {
    if (!open) {
      // Reset the awaiting flag whenever the modal closes so a re-open
      // starts fresh.
      setAwaiting(false);
      return;
    }
    const t = window.setTimeout(() => cancelRef.current?.focus(), 0);
    const handleKey = (e: KeyboardEvent) => {
      if (awaiting) return; // ignore Esc while OS dialog is up
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onCancel, awaiting]);

  if (!open) return null;

  const handleAllow = async () => {
    if (awaiting) return;
    setAwaiting(true);
    try {
      await onAllow();
    } finally {
      // Caller decides whether to close the modal. We just clear the
      // flag so the user could retry if the modal stays open for any
      // reason.
      setAwaiting(false);
    }
  };

  const handleScrim = () => {
    if (awaiting) return;
    onCancel();
  };

  return (
    <div className="gq-perm-modal" role="presentation">
      <div
        className="gq-perm-modal__scrim"
        onClick={handleScrim}
        aria-hidden="true"
      />
      <div
        className="gq-perm-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        aria-busy={awaiting || undefined}
      >
        <h2 id={titleId} className="gq-perm-modal__title">
          <span className="gq-perm-modal__icon" aria-hidden="true">
            <BellIcon width={24} height={24} />
          </span>
          通知を許可しますか？
        </h2>
        <div id={descId} className="gq-perm-modal__body">
          <p>毎日の同じ時間に「トレーニングしよう」という通知をお届けします。</p>
          <ul className="gq-perm-modal__list">
            <li>お知らせは設定した時刻のみ</li>
            <li>いつでも設定からオフにできます</li>
            <li>GaborQuest 以外のことには使いません</li>
          </ul>
        </div>
        <div className="gq-perm-modal__actions">
          <Button
            ref={cancelRef}
            variant="secondary"
            size="md"
            onClick={onCancel}
            disabled={awaiting}
            aria-busy={awaiting || undefined}
          >
            キャンセル
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleAllow}
            disabled={awaiting}
            aria-busy={awaiting || undefined}
          >
            {awaiting ? (
              <span className="gq-perm-modal__btn-busy">
                <span
                  className="gq-perm-modal__spinner"
                  aria-hidden="true"
                />
                許可を待機中…
              </span>
            ) : (
              '通知を許可'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

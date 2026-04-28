import { useEffect, useRef } from 'react';
import { Button } from './Button';
import './ConfirmModal.css';

export type ConfirmModalProps = {
  open: boolean;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  /** Visual treatment for the confirm action. */
  confirmTone?: 'danger' | 'primary';
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * Accessible confirmation dialog (system.md §ConfirmModal). The cancel button
 * receives initial focus so a stray "Enter" press cannot trigger destructive
 * action. The Esc key closes via cancel as well.
 */
export function ConfirmModal({
  open,
  title,
  body,
  cancelLabel,
  confirmLabel,
  confirmTone = 'danger',
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useRef(`gq-modal-title-${Math.random().toString(36).slice(2, 8)}`);
  const descId = useRef(`gq-modal-desc-${Math.random().toString(36).slice(2, 8)}`);

  useEffect(() => {
    if (!open) return;
    // Focus the cancel button on open so destructive action requires deliberate input.
    const t = window.setTimeout(() => cancelRef.current?.focus(), 0);
    const handleKey = (e: KeyboardEvent) => {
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
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="gq-modal" role="presentation">
      <div className="gq-modal__scrim" onClick={onCancel} aria-hidden="true" />
      <div
        className="gq-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId.current}
        aria-describedby={descId.current}
      >
        <h2 id={titleId.current} className="gq-modal__title">
          {title}
        </h2>
        <p id={descId.current} className="gq-modal__body">
          {body}
        </p>
        <div className="gq-modal__actions">
          <Button ref={cancelRef} variant="secondary" size="md" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={confirmTone === 'danger' ? 'danger' : 'primary'} size="md" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

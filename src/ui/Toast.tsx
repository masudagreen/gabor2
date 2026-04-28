import { useEffect, useState } from 'react';
import './Toast.css';

type Variant = 'info' | 'success' | 'warning';

export type ToastMessage = {
  /** Stable key — change it to retrigger the toast even with the same text. */
  id: number;
  text: string;
  variant?: Variant;
  /** Visible duration in ms. Defaults to 1600ms (system.md §Toast). */
  durationMs?: number;
};

export type ToastProps = {
  message: ToastMessage | null;
};

/**
 * Bottom-anchored, single-slot toast. The parent drives appearance by
 * passing a new `message` (with a fresh `id`); we animate in for ~200ms,
 * stay for `durationMs`, then fade out.
 *
 * The component is purely presentational — no queue, no stacking — which
 * matches the Sprint 1 needs (round-clear + time-warning notices).
 */
export function Toast({ message }: ToastProps) {
  const [visible, setVisible] = useState(false);
  const [shown, setShown] = useState<ToastMessage | null>(null);

  useEffect(() => {
    if (!message) {
      setVisible(false);
      return;
    }
    setShown(message);
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), message.durationMs ?? 1600);
    return () => window.clearTimeout(t);
  }, [message]);

  if (!shown) return null;
  const variant = shown.variant ?? 'info';
  return (
    <div
      className={`gq-toast gq-toast--${variant}${visible ? ' gq-toast--show' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="gq-toast__dot" aria-hidden="true" />
      <span className="gq-toast__text">{shown.text}</span>
    </div>
  );
}

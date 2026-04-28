import { useEffect, useId, useRef, useState } from 'react';
import { Button } from './Button';
import { useReducedMotion } from '../hooks/useReducedMotion';
import './DistanceCard.css';

export type DistanceCardMode = 'intro' | 'preview';

export type DistanceCardProps = {
  open: boolean;
  /**
   * "intro" — primary action proceeds into the training session.
   * "preview" — primary action just closes the dialog and returns to Entry
   *             (used when the user re-opens the card from the entry link).
   */
  mode?: DistanceCardMode;
  /** Auto-close timer in seconds. Default 3. Disabled if reduced-motion is on. */
  autoCloseSeconds?: number;
  /** Called when the user proceeds (Primary CTA / auto-close in intro mode,
   *  Primary CTA in preview mode). */
  onProceed: () => void;
  /** Called on Esc / "あとで" / scrim is NOT clickable per screens.md §3. */
  onCancel: () => void;
};

/**
 * Recommended-viewing-distance interstitial. Shown:
 *   - automatically before the first session of a launch (intro mode)
 *   - on demand from the Entry "視距離を確認" link (preview mode)
 *
 * The dialog auto-closes after `autoCloseSeconds` in intro mode, unless the
 * user prefers reduced motion. "あとで" + Esc both cancel and stop the timer
 * so a screen-reader user has an explicit way out without waiting for the
 * countdown to elapse (Sprint 2 evaluation requirement).
 */
export function DistanceCard({
  open,
  mode = 'intro',
  autoCloseSeconds = 3,
  onProceed,
  onCancel,
}: DistanceCardProps) {
  const reducedMotion = useReducedMotion();
  const titleId = useId();
  const descId = useId();
  const primaryRef = useRef<HTMLButtonElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const cancelledRef = useRef(false);

  // Drive the auto-close countdown only in intro mode. We mirror "cancelled"
  // through a ref so the user pressing "あとで" or Esc reliably stops it
  // even if state updates are batched.
  useEffect(() => {
    if (!open) {
      cancelledRef.current = false;
      setSecondsLeft(null);
      return;
    }
    if (mode !== 'intro' || reducedMotion) {
      setSecondsLeft(null);
      return;
    }
    setSecondsLeft(autoCloseSeconds);
    cancelledRef.current = false;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null || cancelledRef.current) return prev;
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!cancelledRef.current) {
            // Auto-proceed — defer one tick so we don't unmount mid-update.
            window.setTimeout(() => {
              if (!cancelledRef.current) onProceed();
            }, 0);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [open, mode, reducedMotion, autoCloseSeconds, onProceed]);

  const stopCountdown = () => {
    cancelledRef.current = true;
    setSecondsLeft(null);
  };

  // Focus management: move focus to the primary action on open.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => primaryRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  // Esc handler & lightweight focus trap.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        stopCountdown();
        onCancel();
        return;
      }
      if (e.key === 'Tab' && cardRef.current) {
        const focusables = cardRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const handleProceed = () => {
    stopCountdown();
    onProceed();
  };
  const handleCancel = () => {
    stopCountdown();
    onCancel();
  };

  // Primary CTA label depends on mode: in preview the dialog is informational.
  const proceedLabel = mode === 'intro' ? 'はじめる' : '閉じる';
  const cancelLabel = mode === 'intro' ? 'あとで' : '閉じる';

  return (
    <div className="gq-distance" role="presentation">
      {/*
       * Per screens.md §3, scrim is NOT closable on tap (誤タップ防止).
       * `aria-hidden` is fine because the dialog itself is reachable.
       */}
      <div className="gq-distance__scrim" aria-hidden="true" />
      <section
        ref={cardRef}
        className="gq-distance__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <div className="gq-distance__big" aria-hidden="true">
          30〜40cm
        </div>
        <div className="gq-distance__illustration" aria-hidden="true">
          <svg
            width="280"
            height="120"
            viewBox="0 0 280 120"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="40" cy="60" r="24" />
            <path d="M40 84 v18 M28 102 h24" />
            <path d="M64 56 q4 4 0 8" />
            <line x1="80" y1="60" x2="200" y2="60" stroke="var(--accent)" strokeWidth={2} />
            <polyline points="92,52 80,60 92,68" stroke="var(--accent)" strokeWidth={2} />
            <polyline points="188,52 200,60 188,68" stroke="var(--accent)" strokeWidth={2} />
            <rect x="216" y="28" width="46" height="76" rx="6" />
            <line x1="226" y1="36" x2="252" y2="36" />
            <circle cx="239" cy="96" r="2.5" />
          </svg>
        </div>
        <h2 id={titleId} className="gq-distance__title">
          目との距離は 30〜40cm
        </h2>
        <p id={descId} className="gq-distance__desc">
          肘を曲げて画面を持つと、ちょうどよい距離です。
          <br />
          メガネ・コンタクトはふだん通りで OK。
        </p>
        <div className="gq-distance__actions">
          <Button ref={primaryRef} variant="primary" size="md" block onClick={handleProceed}>
            {proceedLabel}
          </Button>
          {mode === 'intro' ? (
            <Button variant="ghost" size="md" block onClick={handleCancel} aria-label="あとでにする、エントリーに戻る">
              {cancelLabel}
            </Button>
          ) : null}
        </div>
        {secondsLeft !== null && secondsLeft > 0 ? (
          <div className="gq-distance__countdown" aria-live="polite">
            <span className="num">{secondsLeft}</span> 秒後に自動で開始します
          </div>
        ) : null}
      </section>
    </div>
  );
}

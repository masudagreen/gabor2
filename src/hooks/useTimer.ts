import { useEffect, useRef, useState } from 'react';

export type TimerState = {
  /** Seconds remaining, integer. Reaches 0 exactly once when the timer expires. */
  remaining: number;
  /** Whether the ticker is currently running. */
  running: boolean;
};

export type TimerControls = {
  pause: () => void;
  resume: () => void;
  /** Stop the timer permanently and freeze its current `remaining` value. */
  stop: () => void;
};

/**
 * Drift-resistant 1-second countdown.
 *
 * Implemented with an absolute deadline + setInterval(250ms) so that even if
 * the tab is throttled (mobile background, debugger) we still report the
 * correct remaining seconds the moment focus returns.
 *
 * `onExpire` fires exactly once and only if the timer ran out naturally
 * (i.e. it was not stopped manually first).
 */
export function useTimer(
  totalSeconds: number,
  options: { autoStart?: boolean; onExpire?: () => void } = {},
): TimerState & TimerControls {
  const { autoStart = true, onExpire } = options;
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(autoStart);

  // Wall-clock deadline (ms) when running; null when paused/stopped. We carry
  // the residual seconds in `pausedRemainingRef` so resuming preserves the
  // exact fractional progress.
  const deadlineRef = useRef<number | null>(null);
  const pausedRemainingRef = useRef<number>(totalSeconds);
  const expiredRef = useRef<boolean>(false);
  const onExpireRef = useRef<typeof onExpire>(onExpire);
  // Keep the latest callback in a ref so we never re-run the effect just
  // because the parent re-rendered with a new function identity.
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (autoStart) {
      deadlineRef.current = Date.now() + totalSeconds * 1000;
    } else {
      pausedRemainingRef.current = totalSeconds;
    }
    // intentionally only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const deadline = deadlineRef.current;
      if (deadline == null) return;
      const msLeft = deadline - Date.now();
      const secLeft = Math.max(0, Math.ceil(msLeft / 1000));
      setRemaining((prev) => (prev === secLeft ? prev : secLeft));
      if (msLeft <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        setRunning(false);
        deadlineRef.current = null;
        onExpireRef.current?.();
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [running]);

  const pause = () => {
    if (!running || expiredRef.current) return;
    const deadline = deadlineRef.current;
    if (deadline != null) {
      pausedRemainingRef.current = Math.max(0, (deadline - Date.now()) / 1000);
    }
    deadlineRef.current = null;
    setRunning(false);
  };

  const resume = () => {
    if (running || expiredRef.current) return;
    deadlineRef.current = Date.now() + pausedRemainingRef.current * 1000;
    setRunning(true);
  };

  const stop = () => {
    expiredRef.current = true;
    if (deadlineRef.current != null) {
      const left = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setRemaining(left);
    }
    deadlineRef.current = null;
    setRunning(false);
  };

  return { remaining, running, pause, resume, stop };
}

/** Format an integer number of seconds as `mm:ss`. */
export function formatMmSs(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = Math.floor(s / 60).toString().padStart(2, '0');
  const ss = (s % 60).toString().padStart(2, '0');
  return `${mm}:${ss}`;
}

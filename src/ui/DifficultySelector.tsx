import { useCallback, useId, useRef } from 'react';
import { ALL_LEVELS, type DifficultyLevel, type DifficultyMode } from '../session/difficulty';
import { DifficultyTrack } from './DifficultyTrack';
import './DifficultySelector.css';

/** A single radio option encoded as a stable key. "auto" is a sentinel. */
export type SelectorValue = 'auto' | DifficultyLevel;

export type DifficultySelectorProps = {
  mode: DifficultyMode;
  level: DifficultyLevel;
  onChange: (next: { mode: DifficultyMode; level: DifficultyLevel }) => void;
};

/**
 * Sprint 2 暫定 UI: lets the user pick "auto" (the +1/-1 rule) or pin to a
 * specific Lv1..5 from the entry screen. Sprint 13 will host the canonical
 * version inside the proper settings screen and Entry will only show a
 * read-only summary. The component shape is reusable for that move.
 *
 * a11y: arrow keys move between options inside the radiogroup, only the
 * currently checked option is in the tab order, and `aria-checked` plus a
 * check icon redundantly convey the selection without relying on color.
 */
export function DifficultySelector({ mode, level, onChange }: DifficultySelectorProps) {
  // The "value" is what's reflected in the UI state machine: either "auto"
  // (which keeps the level as a no-op) or one of the level numbers.
  const currentValue: SelectorValue = mode === 'auto' ? 'auto' : level;

  const groupId = useId();
  const liveRegionRef = useRef<HTMLSpanElement | null>(null);

  // The full ordered list of options (matches the mockup ordering).
  const options: SelectorValue[] = ['auto', ...ALL_LEVELS];

  const setValue = useCallback(
    (val: SelectorValue) => {
      if (val === 'auto') {
        // Switching to auto preserves the current "level" so the next session
        // starts where the auto rule expects (does not reset to Lv 2).
        onChange({ mode: 'auto', level });
        if (liveRegionRef.current) liveRegionRef.current.textContent = '難易度を自動調整に設定しました';
      } else {
        onChange({ mode: 'fixed', level: val });
        if (liveRegionRef.current) liveRegionRef.current.textContent = `難易度をレベル ${val} に固定しました`;
      }
    },
    [level, onChange],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const idx = options.indexOf(currentValue);
      if (idx < 0) return;
      let nextIdx = idx;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIdx = (idx + 1) % options.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIdx = (idx - 1 + options.length) % options.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = options.length - 1;
      } else {
        return;
      }
      e.preventDefault();
      const target = options[nextIdx];
      if (target !== undefined) {
        setValue(target);
        // Move focus to the freshly checked option so screen readers stay in sync.
        const next = e.currentTarget.querySelector<HTMLButtonElement>(
          `[data-value="${target}"]`,
        );
        next?.focus();
      }
    },
    [currentValue, options, setValue],
  );

  return (
    <div className="gq-difsel">
      <div className="gq-difsel__title" id={`${groupId}-title`}>
        難易度
      </div>
      <div
        className="gq-difsel__group"
        role="radiogroup"
        aria-labelledby={`${groupId}-title`}
        onKeyDown={handleKeyDown}
      >
        {options.map((opt) => {
          const checked = opt === currentValue;
          // For the "auto" sentinel we light all 5 dots; for a level we light up to it.
          const filled = opt === 'auto' ? 5 : opt;
          const visualLevel = opt === 'auto' ? 5 : opt;
          const label = opt === 'auto' ? '自動' : `Lv ${opt}`;
          const ariaLabel = opt === 'auto' ? '難易度を自動調整に設定' : `難易度をレベル ${opt} に固定`;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={ariaLabel}
              tabIndex={checked ? 0 : -1}
              data-value={opt}
              className={`gq-difsel__chip${checked ? ' is-checked' : ''}`}
              onClick={() => setValue(opt)}
            >
              <DifficultyTrack
                level={visualLevel}
                filled={filled}
                size="standard"
                tone="info"
                onTinted={checked}
              />
              <span className="gq-difsel__label">{label}</span>
              {checked ? (
                <span className="gq-difsel__check" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="gq-difsel__meta">
        <span>やさしい</span>
        <span>エキスパート</span>
      </div>
      <span ref={liveRegionRef} className="sr-only" aria-live="polite" />
    </div>
  );
}

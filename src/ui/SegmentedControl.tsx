import { useCallback, useId, type KeyboardEvent } from 'react';
import './SegmentedControl.css';

export type SegmentedOption<V extends string | number> = {
  value: V;
  label: string;
  /** Optional aria-label override. Falls back to `label`. */
  ariaLabel?: string;
};

export type SegmentedControlProps<V extends string | number> = {
  /** Options rendered horizontally, in order. 2〜5 推奨。 */
  options: ReadonlyArray<SegmentedOption<V>>;
  /** Currently selected value (must match one of `options[].value`). */
  value: V;
  /** Fires when the user selects a different value. */
  onChange: (next: V) => void;
  /** aria-label on the radiogroup (e.g. "セッション時間" / "カラーテーマ"). */
  ariaLabel: string;
  /** id of an external label element if the host wants to use
   *  aria-labelledby instead of aria-label. */
  ariaLabelledBy?: string;
};

/**
 * Sprint 13 SegmentedControl — components.md §9.3 SegmentedControl 仕様。
 *
 * 3〜5 個の排他的選択肢を横並びの Pill グループで提示する。ラジオの代替で
 * 設定画面の密度に向く。`role="radiogroup"` + 各セグメント `role="radio"`
 * + 矢印キー（← / →）で隣接セグメントに移動。
 */
export function SegmentedControl<V extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  ariaLabelledBy,
}: SegmentedControlProps<V>) {
  const groupId = useId();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const idx = options.findIndex((o) => o.value === value);
      if (idx < 0) return;
      let next = idx;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = (idx + 1) % options.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = (idx - 1 + options.length) % options.length;
      } else if (e.key === 'Home') {
        next = 0;
      } else if (e.key === 'End') {
        next = options.length - 1;
      } else {
        return;
      }
      e.preventDefault();
      const target = options[next];
      if (target) {
        onChange(target.value);
        // Move keyboard focus to the freshly-checked segment so SR keeps in sync.
        const root = e.currentTarget as HTMLDivElement;
        const btn = root.querySelector<HTMLButtonElement>(
          `[data-value="${String(target.value)}"]`,
        );
        btn?.focus();
      }
    },
    [options, value, onChange],
  );

  return (
    <div
      className="gq-seg"
      role="radiogroup"
      aria-label={ariaLabelledBy ? undefined : ariaLabel}
      aria-labelledby={ariaLabelledBy}
      onKeyDown={handleKeyDown}
    >
      {options.map((opt) => {
        const checked = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={opt.ariaLabel ?? opt.label}
            tabIndex={checked ? 0 : -1}
            data-value={String(opt.value)}
            className={`gq-seg__seg${checked ? ' is-checked' : ''}`}
            onClick={() => {
              if (!checked) onChange(opt.value);
            }}
            id={`${groupId}-${String(opt.value)}`}
          >
            <span className="gq-seg__label">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
